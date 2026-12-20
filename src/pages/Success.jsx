import { Link, Navigate } from 'react-router-dom';
import { inr, fmtDate, fmtDateTime } from '../lib/money.js';
import { useStore } from '../state/StoreContext.jsx';

export default function Success() {
  const { order, clearBag } = useStore();
 
  if (!order) return <Navigate to="/" replace />;

  const downloadReceipt = () => {
    const lines = [
      'KAALI PEELI — ORDER RECEIPT',
      `Order ID: ${order.id}`,
      `Placed: ${fmtDateTime(order.placedAt)}`,
      `Payment: ${order.methodLabel}`,
      '',
      ...order.items.map((i) => `${i.qty} x ${i.name} (${i.variant}) — ${inr(i.price * i.qty)}`),
      '',
      `Total MRP: ${inr(order.totals.totalMrp)}`,
      `Discount: -${inr(order.totals.productDiscount)}`,
      order.totals.couponDiscount ? `Coupon ${order.couponCode}: -${inr(order.totals.couponDiscount)}` : null,
      `Delivery: ${order.totals.delivery ? inr(order.totals.delivery) : 'FREE'}`,
      `Amount paid: ${inr(order.amount)}`,
      `Deliver to: ${order.address}`,
    ].filter((x) => x !== null);
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const done = () => {
    clearBag();
  };

  return (
    <div className="success">
      <div className="stamp" aria-hidden="true">
        <svg viewBox="0 0 52 52" width="72" height="72">
          <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="4" className="stamp-ring" />
          <path d="M14 27 l8 8 l16 -18" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stamp-tick" />
        </svg>
      </div>
      <h1 className="page-title">Order placed!</h1>
      <p className="muted">Thank you. Your order is confirmed and on its way.</p>

      <dl className="receipt">
        <div><dt>Order ID</dt><dd>{order.id}</dd></div>
        <div><dt>Amount paid</dt><dd>{inr(order.amount)}</dd></div>
        <div><dt>Payment method</dt><dd>{order.methodLabel}</dd></div>
        <div><dt>Placed on</dt><dd>{fmtDateTime(order.placedAt)}</dd></div>
        <div><dt>Estimated delivery</dt><dd>{fmtDate(order.eta)}</dd></div>
        <div><dt>Delivering to</dt><dd>{order.address}</dd></div>
      </dl>

      <section className="box">
        <h2 className="h3">Items</h2>
        <ul className="mini-lines">
          {order.items.map((i) => (
            <li key={i.name + i.variant}>
              <span>{i.qty} × {i.name} <em>({i.variant})</em></span>
              <span>{inr(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="btn-row center">
        <Link to="/" className="btn">Continue shopping</Link>
        <button className="btn btn-ghost" onClick={downloadReceipt}>Download receipt</button>
      </div>
      
    </div>
  );
}
