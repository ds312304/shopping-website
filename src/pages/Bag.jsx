import { Link } from 'react-router-dom';
import ProductArt from '../components/ProductArt.jsx';
import PriceBreakdown from '../components/PriceBreakdown.jsx';
import { inr } from '../lib/money.js';
import { FREE_DELIVERY_MIN } from '../lib/pricing.js';
import { useStore } from '../state/StoreContext.jsx';

export default function Bag() {
  const { lines, totals, coupon, removeCoupon, setQty, changeVariant, remove, moveToWishlist } = useStore();

  if (!lines.length) {
    return (
      <div className="empty">
        <div className="empty-glyph" aria-hidden="true">🛍️</div>
        <h1 className="h2">Your bag is empty</h1>
        <p>The taxi is waiting, but there&apos;s nothing in the back seat.</p>
        <Link to="/" className="btn">Back to shopping</Link>
      </div>
    );
  }

  const progress = Math.min(100, Math.round((totals.subtotal / FREE_DELIVERY_MIN) * 100));

  return (
    <>
      <h1 className="page-title">Your bag <span>({totals.count} item{totals.count === 1 ? '' : 's'})</span></h1>
      <div className="two-col">
        <section aria-label="Items in bag">
          <div className="ship-meter">
            {totals.freeDeliveryGap > 0 ? (
              <p>Add <strong>{inr(totals.freeDeliveryGap)}</strong> more for free delivery</p>
            ) : (
              <p><strong>Free delivery unlocked</strong> 🎉</p>
            )}
            <div className="bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free delivery">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <ul className="line-list">
            {lines.map((l) => (
              <li key={l.key} className="line">
                <ProductArt product={l.product} size="sm" />
                <div className="line-main">
                  <p className="brand">{l.product.brand}</p>
                  <h2 className="line-title">{l.product.name}</h2>
                  <label className="inline-field">
                    <span>{l.product.variantLabel}</span>
                    <select value={l.variant} onChange={(e) => changeVariant(l.key, e.target.value)}>
                      {l.product.variants.map((v) => <option key={v} value={v}>{v}</option>)}
                    </select>
                  </label>
                  <p className="price-row">
                    <strong>{inr(l.product.price * l.qty)}</strong>
                    <s>{inr(l.product.mrp * l.qty)}</s>
                  </p>
                  <div className="line-actions">
                    <div className="stepper" role="group" aria-label={`Quantity for ${l.product.name}`}>
                      <button onClick={() => setQty(l.key, l.qty - 1)} disabled={l.qty <= 1} aria-label="Decrease quantity">−</button>
                      <output aria-live="polite">{l.qty}</output>
                      <button onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= 10} aria-label="Increase quantity">+</button>
                    </div>
                    <button className="link-btn" onClick={() => moveToWishlist(l.key)}>Move to wishlist</button>
                    <button className="link-btn danger" onClick={() => remove(l.key)}>Remove</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <aside className="panel" aria-label="Price details">
          <div className="coupon-box">
            {coupon ? (
              <>
                <div>
                  <p className="brand">Coupon applied</p>
                  <p className="coupon-code">{coupon.code}</p>
                  <p className="muted">You save {inr(totals.couponDiscount)}</p>
                </div>
                <button className="link-btn danger" onClick={removeCoupon}>Remove</button>
              </>
            ) : (
              <>
                <div>
                  <p className="coupon-code">Have a coupon?</p>
                  <p className="muted">Find the best deal for this bag</p>
                </div>
                <Link to="/coupons" className="btn btn-sm">Apply</Link>
              </>
            )}
          </div>
          {coupon && <Link to="/coupons" className="link-btn">See other coupons</Link>}
          <PriceBreakdown totals={totals} coupon={coupon} />
          <Link to="/checkout" className="btn btn-block">Checkout · {inr(totals.payable)}</Link>
        </aside>
      </div>
    </>
  );
}
