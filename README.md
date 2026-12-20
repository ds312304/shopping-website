# Kaali Peeli

A five-screen shopping flow (listing → bag → coupons → checkout → success) for a fictional Mumbai taxi-themed merch store. Built for the Quickeee engineering assignment.

## Live demo

https://shopping-website-zeta-one.vercel.app

## Screenshots

| Listing | Bag |
| --- | --- |
| ![Listing](docs/screenshots/Product-listing.png) | ![Bag](docs/screenshots/Bag.png) |

| Coupons | Checkout |
| --- | --- |
| ![Coupons](docs/screenshots/Coupons.png) | ![Checkout](docs/screenshots/Checkout-and-Payment.png) |

## Stack

- React 18 + Vite
- react-router-dom (HashRouter, so it deploys on any static host with no rewrites)
- State: `useReducer` + Context, persisted to `localStorage` (bag survives refresh)
- No backend: products and coupons are local JSON modules; `src/lib/api.js` fakes latency
- Payments are fully mocked. Card details are never stored.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # pricing + validator tests
npm run build
```

## Structure

```
src/
  data/       products.js, coupons.js
  lib/        pricing.js (totals + coupon rules), validators.js, money.js, api.js
  state/      StoreContext.jsx (bag, wishlist, coupon, order, toasts)
  components/ Header, Footer, ProductCard, VariantSheet, PriceBreakdown, Toasts
  pages/      Listing, Bag, Coupons, Checkout, Success
```

All money math lives in `lib/pricing.js` and is shared by every screen, so totals can't drift.

## Rules implemented

- Delivery: free at ₹1,000 and above (i.e. above ₹999), otherwise ₹49
- Coupons are evaluated against the bag value after product discounts, before delivery
- One coupon at a time; it is auto-removed (with a toast) if the bag stops qualifying
- COD only when the payable amount is under ₹5,000
- Test UPI failure: enter `fail@upi`. Test card: `4111 1111 1111 1111`

## Deploy

Push to GitHub, import the repo in Vercel or Netlify. Build command `npm run build`, output `dist`.
