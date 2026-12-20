import { useEffect, useMemo, useState } from 'react';
import ProductCard, { ProductSkeleton } from '../components/ProductCard.jsx';
import VariantSheet from '../components/VariantSheet.jsx';
import { CATEGORIES, discountPct } from '../data/products.js';
import { fetchProducts } from '../lib/api.js';
import { useStore } from '../state/StoreContext.jsx';

const PRICE_BANDS = [
  { id: 'all', label: 'Any price', test: () => true },
  { id: 'u500', label: 'Under ₹500', test: (p) => p.price < 500 },
  { id: 'mid', label: '₹500 – ₹1,000', test: (p) => p.price >= 500 && p.price <= 1000 },
  { id: 'hi', label: 'Above ₹1,000', test: (p) => p.price > 1000 },
];

const SORTS = [
  { id: 'relevance', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
  { id: 'discount', label: 'Biggest discount' },
];

export default function Listing() {
  const { wishlist, toggleWish, addToBag, pushToast } = useStore();
  const [products, setProducts] = useState(null);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [band, setBand] = useState('all');
  const [sort, setSort] = useState('relevance');
  const [picking, setPicking] = useState(null);

  useEffect(() => {
    let live = true;
    fetchProducts().then((d) => live && setProducts(d));
    return () => { live = false; };
  }, []);

  const shown = useMemo(() => {
    if (!products) return [];
    const test = PRICE_BANDS.find((b) => b.id === band).test;
    const term = q.trim().toLowerCase();
    const r = products.filter(
      (p) =>
        (cat === 'All' || p.category === cat) &&
        test(p) &&
        (!term || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(term))
    );
    if (sort === 'price-asc') r.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') r.sort((a, b) => b.price - a.price);
    if (sort === 'discount') r.sort((a, b) => discountPct(b) - discountPct(a));
    return r;
  }, [products, q, cat, band, sort]);

  const reset = () => { setQ(''); setCat('All'); setBand('all'); setSort('relevance'); };

  return (
    <>
      <section className="hero">
        <p className="hero-kicker">Kaali Peeli Co. · Winter drop</p>
        <h1>MUMBAI,<br />BUT MAKE IT <mark>MERCH.</mark></h1>
        <p className="hero-sub">Tees, totes and desk gear inspired by the city&apos;s black-and-yellow taxis.</p>
      </section>

      <section className="toolbar" aria-label="Search and filters">
        <label className="field grow">
          <span className="sr-only">Search products</span>
          <input type="search" placeholder="Search tees, mugs, totes…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className="field">
          <span className="sr-only">Sort by</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
        <label className="field">
          <span className="sr-only">Price</span>
          <select value={band} onChange={(e) => setBand(e.target.value)}>
            {PRICE_BANDS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </label>
      </section>

      <div className="chips" role="group" aria-label="Category">
        {['All', ...CATEGORIES].map((c) => (
          <button key={c} className={`pill ${cat === c ? 'on' : ''}`} aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>

      {!products ? (
        <div className="grid" aria-busy="true" aria-label="Loading products">
          {Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}
        </div>
      ) : shown.length === 0 ? (
        <div className="empty">
          <div className="empty-glyph" aria-hidden="true">🔍</div>
          <h2>Nothing in this lane</h2>
          <p>No products match your search and filters.</p>
          <button className="btn" onClick={reset}>Clear filters</button>
        </div>
      ) : (
        <>
          <p className="count">{shown.length} product{shown.length === 1 ? '' : 's'}</p>
          <div className="grid">
            {shown.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                wished={wishlist.includes(p.id)}
                onWish={() => toggleWish(p.id)}
                onAdd={() => setPicking(p)}
              />
            ))}
          </div>
        </>
      )}

      {picking && (
        <VariantSheet
          product={picking}
          onClose={() => setPicking(null)}
          onConfirm={(variant) => {
            addToBag(picking.id, variant);
            pushToast(`${picking.name} (${variant}) added to bag`);
            setPicking(null);
          }}
        />
      )}
    </>
  );
}
