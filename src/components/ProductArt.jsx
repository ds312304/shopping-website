export default function ProductArt({ product, size = 'lg' }) {
  return (
    <div className={`art art-${size}`} style={{ background: product.color }} aria-hidden="true">
      <img
        src={product.image}
        alt={product.name}
        className="art-img"
      />
      
    </div>
  );
}
