import { inr } from '../lib/money.js';

export default function PriceBreakdown({ totals, coupon }) {
  const t = totals;
  return (
    <div className="breakdown">
      <dl>
        <div className="row"><dt>Total MRP</dt><dd>{inr(t.totalMrp)}</dd></div>
        <div className="row good"><dt>Discount on MRP</dt><dd>− {inr(t.productDiscount)}</dd></div>
        {t.couponDiscount > 0 && (
          <div className="row good"><dt>Coupon ({coupon?.code})</dt><dd>− {inr(t.couponDiscount)}</dd></div>
        )}
        <div className="row">
          <dt>Delivery</dt>
          <dd>{t.delivery === 0 ? <span className="free">FREE</span> : inr(t.delivery)}</dd>
        </div>
        <div className="row total"><dt>Amount payable</dt><dd>{inr(t.payable)}</dd></div>
      </dl>
      {t.savings > 0 && <p className="saving-banner">You&apos;re saving {inr(t.savings)} on this order</p>}
    </div>
  );
}
