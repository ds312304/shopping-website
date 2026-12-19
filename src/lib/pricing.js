import { inr, fmtDate } from './money.js';

export const FREE_DELIVERY_MIN = 1000; // "free above ₹999" => ₹1,000+ with whole-rupee prices
export const DELIVERY_FEE = 49;
export const COD_LIMIT = 5000;

export function evaluateCoupon(coupon, subtotal, now = new Date()) {
  const expiresAt = new Date(coupon.expiry + 'T23:59:59');
  if (expiresAt < now) return { ok: false, reason: `Expired on ${fmtDate(expiresAt)}` };
  if (subtotal < coupon.minOrder) {
    return { ok: false, reason: `Add ${inr(coupon.minOrder - subtotal)} more to unlock` };
  }
  let discount =
    coupon.type === 'flat'
      ? coupon.value
      : Math.min(Math.round((subtotal * coupon.value) / 100), coupon.cap ?? Infinity);
  discount = Math.min(discount, subtotal);
  return { ok: true, discount };
}

// lines: [{ product, qty }]
export function computeTotals(lines, coupon, now = new Date()) {
  const totalMrp = lines.reduce((s, l) => s + l.product.mrp * l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.product.price * l.qty, 0);
  const productDiscount = totalMrp - subtotal;

  let couponDiscount = 0;
  let couponValid = true;
  let couponReason = '';
  if (coupon) {
    const r = evaluateCoupon(coupon, subtotal, now);
    couponValid = r.ok;
    couponReason = r.reason || '';
    couponDiscount = r.ok ? r.discount : 0;
  }

  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  const payable = subtotal - couponDiscount + delivery;
  const freeDeliveryGap = subtotal > 0 && subtotal < FREE_DELIVERY_MIN ? FREE_DELIVERY_MIN - subtotal : 0;
  const count = lines.reduce((s, l) => s + l.qty, 0);

  return {
    count, totalMrp, subtotal, productDiscount, couponDiscount, couponValid, couponReason,
    delivery, payable, freeDeliveryGap, savings: productDiscount + couponDiscount,
  };
}
