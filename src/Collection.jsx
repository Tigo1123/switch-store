import { useState } from "react";
import { PRODUCTS } from "./products";
import Logo from "./Logo";

function ProductCard({ product, onAdd }) {
  const [added, setAdded] = useState(false);

  function handleClick() {
    onAdd(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="product">
      <div className="product__image">
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>{" "}
      <Logo size={64} />
      <div className="product__info">
        <div>
          <span className="eyebrow">{product.category}</span>
          <h3 className="product__name">{product.name}</h3>
        </div>
        <span className="product__price">${product.price}</span>
      </div>
      <button className="product__btn" onClick={handleClick}>
        {added ? "Added ✓" : "Add to cart"}
      </button>
    </article>
  );
}

export default function Collection({ onAdd }) {
  return (
    <section className="collection" id="collection">
      <div className="collection__head">
        <span className="eyebrow">The Collection</span>
        <h2 className="philosophy__title">Signature pieces</h2>
        <span className="gold-line" />
      </div>

      <div className="collection__grid">
        {PRODUCTS.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
}
