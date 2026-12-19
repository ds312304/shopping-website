import { Link } from 'react-router-dom';
import { useStore } from '../state/StoreContext.jsx';

const TICKER = 'FREE DELIVERY ABOVE ₹999 ✦ MADE IN MUMBAI ✦ KAALI PEELI ✦ COD UNDER ₹5,000 ✦ ';

export default function Header() {
  const { bagCount, wishlist } = useStore();
  return (
    <header className="site-header">
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          <span>{TICKER.repeat(4)}</span>
          <span>{TICKER.repeat(4)}</span>
        </div>
      </div>
      <div className="wrap header-row">
        <Link to="/" className="logo" aria-label="Kaali Peeli home">
          <span className="logo-k">KAALI</span>
          <span className="logo-dot" aria-hidden="true" />
          <span className="logo-p">PEELI</span>
        </Link>
        <nav className="header-actions" aria-label="Primary">
          <span className="chip-static" title="Wishlist">♥ {wishlist.length}</span>
          <Link to="/bag" className="bag-btn" aria-label={`Bag, ${bagCount} items`}>
            <span aria-hidden="true">BAG</span>
            <span className="bag-count" aria-live="polite">{bagCount}</span>
          </Link>
        </nav>
      </div>
      <div className="checker" aria-hidden="true" />
    </header>
  );
}
