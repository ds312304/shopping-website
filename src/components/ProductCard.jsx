import ProductArt from './ProductArt.jsx';
import { discountPct } from '../data/products.js';
import { inr } from '../lib/money.js';

export function ProductSkeleton() {
  return (
    <div className="card skeleton" aria-hidden="true">
      <div className="sk-art" />
      <div className="sk-line w60" />
      <div className="sk-line w90" />
      <div className="sk-line w40" />
    </div>
  );
}

export default function ProductCard({ product, wished, onWish, onAdd }) {
  return (
    <article className="card">
      <div className="card-media">
        <ProductArt product={product} />
        {product.tag && <span className="sticker">{product.tag}</span>}
        <button
          className={`wish ${wished ? 'on' : ''}`}
          onClick={onWish}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        >
          {wished ? '♥' : '♡'}
        </button>
      </div>
      <div className="card-body">
        <p className="brand">{product.brand}</p>
        <h3 className="card-title">{product.name}</h3>
        <p className="price-row">
          <strong>{inr(product.price)}</strong>
          <s>{inr(product.mrp)}</s>
          <span className="off">{discountPct(product)}% OFF</span>
        </p>
        <button className="btn btn-block" onClick={onAdd}>Add to bag</button>
      </div>
    </article>
  );
}
