import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { PRODUCT_MAP } from '../data/products.js';
import { COUPONS } from '../data/coupons.js';
import { computeTotals } from '../lib/pricing.js';

const KEY = 'kp-state-v1';
const MAX_QTY = 10;
const initial = { bag: [], wishlist: [], coupon: null, order: null, lastMethod: 'upi' };

export const keyOf = (id, variant) => `${id}__${variant}`;

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...initial, ...JSON.parse(raw) } : initial;
  } catch {
    return initial;
  }
}

function reducer(s, a) {
  switch (a.type) {
    case 'ADD': {
      const k = keyOf(a.id, a.variant);
      const existing = s.bag.find((i) => keyOf(i.id, i.variant) === k);
      if (existing) {
        return { ...s, bag: s.bag.map((i) => (i === existing ? { ...i, qty: Math.min(MAX_QTY, i.qty + 1) } : i)) };
      }
      return { ...s, bag: [...s.bag, { id: a.id, variant: a.variant, qty: 1 }] };
    }
    case 'QTY':
      return {
        ...s,
        bag: s.bag.map((i) => (keyOf(i.id, i.variant) === a.key ? { ...i, qty: Math.max(1, Math.min(MAX_QTY, a.qty)) } : i)),
      };
    case 'VARIANT': {
      const item = s.bag.find((i) => keyOf(i.id, i.variant) === a.key);
      if (!item || item.variant === a.variant) return s;
      const targetKey = keyOf(item.id, a.variant);
      const target = s.bag.find((i) => keyOf(i.id, i.variant) === targetKey);
      if (target) {
        // merge into the existing line
        return {
          ...s,
          bag: s.bag
            .filter((i) => i !== item)
            .map((i) => (i === target ? { ...i, qty: Math.min(MAX_QTY, i.qty + item.qty) } : i)),
        };
      }
      return { ...s, bag: s.bag.map((i) => (i === item ? { ...i, variant: a.variant } : i)) };
    }
    case 'REMOVE':
      return { ...s, bag: s.bag.filter((i) => keyOf(i.id, i.variant) !== a.key) };
    case 'RESTORE': {
      if (s.bag.some((i) => keyOf(i.id, i.variant) === keyOf(a.item.id, a.item.variant))) return s;
      const bag = [...s.bag];
      bag.splice(Math.min(a.idx, bag.length), 0, a.item);
      return { ...s, bag };
    }
    case 'WISH':
      return {
        ...s,
        wishlist: s.wishlist.includes(a.id) ? s.wishlist.filter((x) => x !== a.id) : [...s.wishlist, a.id],
      };
    case 'WISH_ADD':
      return s.wishlist.includes(a.id) ? s : { ...s, wishlist: [...s.wishlist, a.id] };
    case 'COUPON':
      return { ...s, coupon: a.code };
    case 'CLEAR_BAG':
      return { ...s, bag: [], coupon: null };
    case 'ORDER':
      return { ...s, bag: [], order: a.order, lastMethod: a.method };
    default:
      return s;
  }
}

const StoreCtx = createContext(null);
export const useStore = () => useContext(StoreCtx);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
  }, [state]);

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const pushToast = useCallback((msg, action) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, msg, action }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);

  const lines = useMemo(
    () =>
      state.bag
        .map((i) => ({ ...i, key: keyOf(i.id, i.variant), product: PRODUCT_MAP[i.id] }))
        .filter((l) => l.product),
    [state.bag]
  );
  const coupon = useMemo(() => COUPONS.find((c) => c.code === state.coupon) || null, [state.coupon]);
  const totals = useMemo(() => computeTotals(lines, coupon), [lines, coupon]);

  // Keep the coupon honest: drop it if the bag no longer qualifies.
  useEffect(() => {
    if (!coupon) return;
    if (!lines.length) {
      dispatch({ type: 'COUPON', code: null });
    } else if (!totals.couponValid) {
      dispatch({ type: 'COUPON', code: null });
      pushToast(`${coupon.code} removed — ${totals.couponReason.toLowerCase()}`);
    }
  }, [coupon, lines.length, totals.couponValid, totals.couponReason, pushToast]);

  const api = useMemo(
    () => ({
      addToBag: (id, variant) => dispatch({ type: 'ADD', id, variant }),
      setQty: (key, qty) => dispatch({ type: 'QTY', key, qty }),
      changeVariant: (key, variant) => dispatch({ type: 'VARIANT', key, variant }),
      remove: (key) => {
        const idx = state.bag.findIndex((i) => keyOf(i.id, i.variant) === key);
        const item = state.bag[idx];
        if (!item) return;
        dispatch({ type: 'REMOVE', key });
        pushToast(`${PRODUCT_MAP[item.id].name} removed`, {
          label: 'Undo',
          run: () => dispatch({ type: 'RESTORE', item, idx }),
        });
      },
      moveToWishlist: (key) => {
        const item = state.bag.find((i) => keyOf(i.id, i.variant) === key);
        if (!item) return;
        dispatch({ type: 'WISH_ADD', id: item.id });
        dispatch({ type: 'REMOVE', key });
        pushToast('Moved to wishlist');
      },
      toggleWish: (id) => dispatch({ type: 'WISH', id }),
      applyCoupon: (code) => dispatch({ type: 'COUPON', code }),
      removeCoupon: () => dispatch({ type: 'COUPON', code: null }),
      clearBag: () => dispatch({ type: 'CLEAR_BAG' }),
      placeOrder: (order, method) => dispatch({ type: 'ORDER', order, method }),
      pushToast,
      dismissToast,
    }),
    [state.bag, pushToast, dismissToast]
  );

  const value = { ...api, ...state, lines, coupon, totals, toasts, bagCount: totals.count };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
