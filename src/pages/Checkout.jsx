import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import PriceBreakdown from '../components/PriceBreakdown.jsx';
import { inr } from '../lib/money.js';
import { COD_LIMIT } from '../lib/pricing.js';
import {
  cardBrand, digits, expiryValid, formatCard, formatExpiry, isValidPhone, isValidPin, isValidUpi, luhn,
} from '../lib/validators.js';
import { useStore } from '../state/StoreContext.jsx';

const UPI_APPS = ['Google Pay', 'PhonePe', 'Paytm'];
const POPULAR_BANKS = ['HDFC Bank', 'SBI', 'ICICI Bank', 'Axis Bank'];
const ALL_BANKS = [
  'Axis Bank', 'Bank of Baroda', 'Canara Bank', 'HDFC Bank', 'ICICI Bank', 'IDFC First Bank',
  'IndusInd Bank', 'Kotak Mahindra Bank', 'Punjab National Bank', 'State Bank of India', 'Union Bank of India', 'Yes Bank',
];
const SAVED_ADDRESS = {
  id: 'a1', label: 'Home', name: 'Diya', phone: '+91-7841523695',
  line: '14, Ocean View Apartments, Carter Road', city: 'Bandra West, Mumbai', pin: '400050',
};

export default function Checkout() {
  const { lines, totals, coupon, lastMethod, placeOrder } = useStore();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([SAVED_ADDRESS]);
  const [addressId, setAddressId] = useState(SAVED_ADDRESS.id);
  const [changing, setChanging] = useState(false);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ name: '', phone: '', pin: '', line: '', city: '' });
  const [draftTouched, setDraftTouched] = useState(false);

  const codAllowed = totals.payable < COD_LIMIT;
  const [method, setMethod] = useState(lastMethod === 'cod' && !codAllowed ? 'upi' : lastMethod);
  const [upiApp, setUpiApp] = useState('');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [bank, setBank] = useState('');

  const [processing, setProcessing] = useState(false);
  const [failure, setFailure] = useState('');
  const payingRef = useRef(false);
  const timerRef = useRef(null);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  // If the total crosses the COD limit while on this page, don't leave COD selected.
  useEffect(() => {
    if (method === 'cod' && !codAllowed) setMethod('upi');
  }, [method, codAllowed]);

  if (!lines.length && !processing) return <Navigate to="/bag" replace />;

  const address = addresses.find((a) => a.id === addressId);
  const brand = cardBrand(card.number);
  const draftErrors = {
    name: draft.name.trim().length < 2 ? 'Enter a name' : '',
    phone: isValidPhone(draft.phone) ? '' : 'Enter a valid 10-digit mobile number',
    pin: isValidPin(draft.pin) ? '' : 'Enter a valid 6-digit pincode',
    line: draft.line.trim().length < 5 ? 'Enter your address' : '',
    city: draft.city.trim().length < 2 ? 'Enter city' : '',
  };
  const draftValid = Object.values(draftErrors).every((e) => !e);

  const cardErrors = {
    number: card.number && !(luhn(card.number) && brand) ? 'Enter a valid Visa, Mastercard or RuPay number' : '',
    expiry: card.expiry && !expiryValid(card.expiry) ? 'Enter a valid future date (MM/YY)' : '',
    cvv: card.cvv && digits(card.cvv).length !== 3 ? 'CVV must be 3 digits' : '',
  };
  const upiIdError = upiId.trim() && !isValidUpi(upiId) ? 'Enter a valid UPI ID, like name@bank' : '';

  const methodValid = {
    upi: upiId.trim() ? isValidUpi(upiId) : !!upiApp,
    card: luhn(card.number) && !!brand && expiryValid(card.expiry) && digits(card.cvv).length === 3 && card.name.trim().length >= 2,
    netbanking: !!bank,
    cod: codAllowed,
  }[method];
  const canPay = !!address && methodValid && !processing;

  const saveAddress = (e) => {
    e.preventDefault();
    setDraftTouched(true);
    if (!draftValid) return;
    const a = { id: 'a' + Date.now(), label: 'New', ...draft, phone: digits(draft.phone), pin: digits(draft.pin) };
    setAddresses((list) => [...list, a]);
    setAddressId(a.id);
    setAdding(false);
    setChanging(false);
    setDraft({ name: '', phone: '', pin: '', line: '', city: '' });
    setDraftTouched(false);
  };

  const methodLabel = () => {
    if (method === 'upi') return upiId.trim() ? `UPI · ${upiId.trim()}` : `UPI · ${upiApp}`;
    if (method === 'card') return `${brand} card •••• ${digits(card.number).slice(-4)}`;
    if (method === 'netbanking') return `Net banking · ${bank}`;
    return 'Cash on Delivery';
  };

  const pay = () => {
    if (!canPay || payingRef.current) return; // blocks double taps
    payingRef.current = true;
    setProcessing(true);
    setFailure('');
    const label = methodLabel();
    timerRef.current = setTimeout(() => {
      if (method === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') {
        payingRef.current = false;
        setProcessing(false);
        setFailure('The bank declined this UPI payment. No money was deducted. Please try again or pick another method.');
        return;
      }
      const placedAt = new Date();
      const eta = new Date(placedAt.getTime() + 4 * 24 * 3600 * 1000);
      placeOrder(
        {
          id: 'KP' + Math.random().toString(36).slice(2, 8).toUpperCase() + String(placedAt.getTime()).slice(-4),
          amount: totals.payable,
          methodLabel: label,
          placedAt: placedAt.toISOString(),
          eta: eta.toISOString(),
          address: `${address.line}, ${address.city} ${address.pin}`,
          totals,
          couponCode: coupon?.code || null,
          items: lines.map((l) => ({ name: l.product.name, variant: l.variant, qty: l.qty, price: l.product.price, glyph: l.product.images, color: l.product.color })),
        },
        method
      );
      navigate('/success', { replace: true });
    }, 2200);
  };

  const payLabel = processing
   ? method === 'cod'
    ? 'Placing order…'
    : 'Processing…'
  : method === 'cod'
    ? 'Place order' // or 'Checkout' if you prefer that exact text
    : `Pay ${inr(totals.payable)}`;

  const setC = (k) => (e) => {
    let v = e.target.value;
    if (k === 'number') v = formatCard(v);
    if (k === 'expiry') v = formatExpiry(v);
    if (k === 'cvv') v = digits(v).slice(0, 3);
    setCard((c) => ({ ...c, [k]: v }));
  };
  const setD = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }));

  return (
    <>
      <Link to="/bag" className="link-btn">← Back to bag</Link>
      <h1 className="page-title">Checkout <span className="secure">🔒 Secure · mocked payment</span></h1>

      <div className="two-col checkout">
        <div>
          <section className="box" aria-labelledby="addr-h">
            <div className="box-head">
              <h2 id="addr-h" className="h3">Delivery address</h2>
              {!changing && <button className="link-btn" onClick={() => setChanging(true)}>Change</button>}
            </div>
            {!changing ? (
              <address className="address">
                <strong>{address.label} · {address.name}</strong><br />
                {address.line}<br />
                {address.city} {address.pin}<br />
                Mobile: {address.phone}
              </address>
            ) : (
              <>
                <ul className="addr-list">
                  {addresses.map((a) => (
                    <li key={a.id}>
                      <label className="radio-card">
                        <input type="radio" name="addr" checked={addressId === a.id} onChange={() => { setAddressId(a.id); setChanging(false); }} />
                        <span><strong>{a.label} · {a.name}</strong><br />{a.line}, {a.city} {a.pin}</span>
                      </label>
                    </li>
                  ))}
                </ul>
                {!adding ? (
                  <button className="btn btn-sm" onClick={() => setAdding(true)}>+ Add new address</button>
                ) : (
                  <form className="form-grid" onSubmit={saveAddress} noValidate>
                    {[['name', 'Full name'], ['phone', 'Mobile number'], ['pin', 'Pincode'], ['line', 'Address'], ['city', 'City / area']].map(([k, label]) => (
                      <label key={k} className={`field-stack ${k === 'line' ? 'span2' : ''}`}>
                        <span>{label}</span>
                        <input value={draft[k]} onChange={setD(k)} aria-invalid={draftTouched && !!draftErrors[k]} inputMode={k === 'phone' || k === 'pin' ? 'numeric' : undefined} />
                        {draftTouched && draftErrors[k] && <em className="form-error">{draftErrors[k]}</em>}
                      </label>
                    ))}
                    <div className="span2 btn-row">
                      <button className="btn btn-sm" type="submit">Save address</button>
                      <button className="link-btn" type="button" onClick={() => setAdding(false)}>Cancel</button>
                    </div>
                  </form>
                )}
              </>
            )}
          </section>

          <section className="box" aria-labelledby="pay-h">
            <h2 id="pay-h" className="h3">Payment method</h2>
            <div className="method-tabs" role="tablist" aria-label="Payment methods">
              {[['upi', 'UPI'], ['card', 'Card'], ['netbanking', 'Net banking'], ['cod', 'Cash on delivery']].map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={method === id}
                  className={`pill ${method === id ? 'on' : ''}`}
                  disabled={id === 'cod' && !codAllowed}
                  onClick={() => setMethod(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            {!codAllowed && <p className="muted small">Cash on delivery is available only for orders under {inr(COD_LIMIT)}.</p>}

            <div role="tabpanel" className="method-panel">
              {method === 'upi' && (
                <>
                  <div className="chips" role="group" aria-label="UPI apps">
                    {UPI_APPS.map((a) => (
                      <button key={a} className={`pill ${upiApp === a && !upiId.trim() ? 'on' : ''}`} aria-pressed={upiApp === a} onClick={() => { setUpiApp(a); setUpiId(''); }}>
                        {a}
                      </button>
                    ))}
                  </div>
                  <p className="or">or enter a UPI ID</p>
                  <label className="field-stack">
                    <span>UPI ID</span>
                    <input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@bank" autoComplete="off" aria-invalid={!!upiIdError} />
                    {upiIdError && <em className="form-error">{upiIdError}</em>}
                  </label>
                  
                </>
              )}

              {method === 'card' && (
                <div className="form-grid">
                  <label className="field-stack span2">
                    <span>Card number {brand && <b className="brand-tag">{brand}</b>}</span>
                    <input value={card.number} onChange={setC('number')} inputMode="numeric" autoComplete="off" placeholder="4111 1111 1111 1111" aria-invalid={!!cardErrors.number} />
                    {cardErrors.number && <em className="form-error">{cardErrors.number}</em>}
                  </label>
                  <label className="field-stack">
                    <span>Expiry</span>
                    <input value={card.expiry} onChange={setC('expiry')} inputMode="numeric" placeholder="MM/YY" aria-invalid={!!cardErrors.expiry} />
                    {cardErrors.expiry && <em className="form-error">{cardErrors.expiry}</em>}
                  </label>
                  <label className="field-stack">
                    <span>CVV</span>
                    <input value={card.cvv} onChange={setC('cvv')} inputMode="numeric" type="password" placeholder="•••" aria-invalid={!!cardErrors.cvv} />
                    {cardErrors.cvv && <em className="form-error">{cardErrors.cvv}</em>}
                  </label>
                  <label className="field-stack span2">
                    <span>Name on card</span>
                    <input value={card.name} onChange={setC('name')} autoComplete="off" />
                  </label>
                  
                </div>
              )}

              {method === 'netbanking' && (
                <>
                  <div className="chips" role="group" aria-label="Popular banks">
                    {POPULAR_BANKS.map((b) => (
                      <button key={b} className={`pill ${bank === b ? 'on' : ''}`} aria-pressed={bank === b} onClick={() => setBank(b)}>{b}</button>
                    ))}
                  </div>
                  <label className="field-stack">
                    <span>All banks</span>
                    <select value={bank} onChange={(e) => setBank(e.target.value)}>
                      <option value="">Select your bank</option>
                      {ALL_BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </label>
                </>
              )}

              {method === 'cod' && (
                <p>Pay {inr(totals.payable)} in cash or UPI when your order arrives. Keep exact change handy.</p>
              )}
            </div>
          </section>
        </div>

        <aside className="panel summary" aria-label="Order summary">
          <h2 className="h3">Order summary</h2>
          <ul className="mini-lines">
            {lines.map((l) => (
              <li key={l.key}>
                <span>{l.qty} × {l.product.name} <em>({l.variant})</em></span>
                <span>{inr(l.product.price * l.qty)}</span>
              </li>
            ))}
          </ul>
          <PriceBreakdown totals={totals} coupon={coupon} />
          <button className="btn btn-block desktop-only" disabled={!canPay} onClick={pay}>{payLabel}</button>
        </aside>
      </div>

      <div className="paybar mobile-only">
        <div>
          <p className="muted small">Amount payable</p>
          <strong>{inr(totals.payable)}</strong>
        </div>
        <button className="btn" disabled={!canPay} onClick={pay}>{payLabel}</button>
      </div>

      {processing && (
        <div className="overlay" role="alertdialog" aria-live="assertive" aria-label="Processing payment">
          <div className="overlay-card"><div className="spinner" aria-hidden="true" /><p>Processing your payment…</p><p className="muted small">Please don&apos;t close or refresh this page.</p></div>
        </div>
      )}

      {failure && (
        <div className="overlay" role="alertdialog" aria-label="Payment failed">
          <div className="overlay-card fail">
            <h2 className="h3">Payment failed</h2>
            <p>{failure}</p>
            <div className="btn-row">
              <button className="btn" onClick={pay}>Retry payment</button>
              <button className="link-btn" onClick={() => { setFailure(''); setUpiId(''); }}>Change method</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
