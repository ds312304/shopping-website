import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { COUPONS } from '../data/coupons.js';
import { evaluateCoupon } from '../lib/pricing.js';
import { inr, fmtDate } from '../lib/money.js';
import { useStore } from '../state/StoreContext.jsx';

export default function Coupons() {
  const { totals, coupon: applied, applyCoupon, pushToast } = useStore();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const { available, unavailable, bestCode } = useMemo(() => {
    const evaluated = COUPONS.map((c) => ({ c, r: evaluateCoupon(c, totals.subtotal) }));
    const available = evaluated.filter((e) => e.r.ok).sort((a, b) => b.r.discount - a.r.discount);
    const unavailable = evaluated.filter((e) => !e.r.ok);
    return { available, unavailable, bestCode: available[0]?.c.code };
  }, [totals.subtotal]);

  const apply = (c) => {
    applyCoupon(c.code);
    pushToast(`${c.code} applied`);
    navigate('/bag');
  };

  const submit = (e) => {
    e.preventDefault();
    const entered = code.trim().toUpperCase();
    if (!entered) return setError('Enter a coupon code.');
    const c = COUPONS.find((x) => x.code === entered);
    if (!c) return setError(`"${entered}" isn't a valid coupon code.`);
    const r = evaluateCoupon(c, totals.subtotal);
    if (!r.ok) return setError(`${entered}: ${r.reason}.`);
    setError('');
    apply(c);
  };

  const copy = async (c) => {
    try {
      await navigator.clipboard.writeText(c.code);
      pushToast(`Copied ${c.code}`);
    } catch {
      pushToast(`Code: ${c.code}`);
    }
  };

  const renderCard = (c, r) => (
    <li key={c.code} className={`coupon ${r.ok ? '' : 'locked'}`}>
      <div className="coupon-top">
        <div>
          {r.ok && c.code === bestCode && <span className="best">BEST OFFER</span>}
          <h3 className="coupon-title">{c.title}</h3>
          <p className="muted">{c.description}</p>
        </div>
        <button className="code-tag" onClick={() => copy(c)} aria-label={`Copy code ${c.code}`}>{c.code}</button>
      </div>
      <p className="meta">
        Min. order {inr(c.minOrder)} · Expires {fmtDate(c.expiry + 'T00:00:00')}
        {r.ok && <> · <strong>Saves {inr(r.discount)}</strong></>}
      </p>
      {!r.ok && <p className="reason">{r.reason}</p>}
      <details>
        <summary>Terms</summary>
        <ul>{c.terms.map((t) => <li key={t}>{t}</li>)}</ul>
      </details>
      {r.ok && (
        <button className="btn btn-sm" onClick={() => apply(c)} disabled={applied?.code === c.code}>
          {applied?.code === c.code ? 'Applied' : 'Apply'}
        </button>
      )}
    </li>
  );

  return (
    <>
      <Link to="/bag" className="link-btn">← Back to bag</Link>
      <h1 className="page-title">Coupons</h1>
      <form className="code-form" onSubmit={submit} noValidate>
        <label className="field grow">
          <span className="sr-only">Coupon code</span>
          <input
            value={code}
            onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }}
            placeholder="Enter coupon code"
            aria-invalid={!!error}
            aria-describedby="coupon-error"
          />
        </label>
        <button className="btn" type="submit">Apply</button>
      </form>
      <p id="coupon-error" className="form-error" role="alert">{error}</p>

      <h2 className="h2">Available ({available.length})</h2>
      {available.length ? (
        <ul className="coupon-list">{available.map(({ c, r }) => renderCard(c, r))}</ul>
      ) : (
        <p className="muted">No coupons unlocked yet for this bag.</p>
      )}

      <h2 className="h2">Unavailable ({unavailable.length})</h2>
      <ul className="coupon-list">{unavailable.map(({ c, r }) => renderCard(c, r))}</ul>
    </>
  );
}
