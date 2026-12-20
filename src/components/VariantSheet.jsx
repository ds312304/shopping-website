import { useEffect, useState } from 'react';
import ProductArt from './ProductArt.jsx';
import { inr } from '../lib/money.js';

export default function VariantSheet({ product, onClose, onConfirm }) {
  const [variant, setVariant] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`Choose ${product.variantLabel.toLowerCase()} for ${product.name}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-head">
          <ProductArt product={product} size="sm" />
          <div>
            <p className="brand">{product.brand}</p>
            <h2 className="sheet-title">{product.name}</h2>
            <p><strong>{inr(product.price)}</strong> <s>{inr(product.mrp)}</s></p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <fieldset className="variants">
          <legend>Pick a {product.variantLabel.toLowerCase()}</legend>
          <div className="variant-list" role="radiogroup">
            {product.variants.map((v, i) => (
              <button
                key={v}
                role="radio"
                aria-checked={variant === v}
                className={`pill ${variant === v ? 'on' : ''}`}
                onClick={() => setVariant(v)}
                autoFocus={i === 0}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>
        <button className="btn btn-block" disabled={!variant} onClick={() => onConfirm(variant)}>
          {variant ? `Add to bag · ${inr(product.price)}` : `Select a ${product.variantLabel.toLowerCase()}`}
        </button>
      </div>
    </div>
  );
}
