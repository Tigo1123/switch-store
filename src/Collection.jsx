import { useState } from "react";
import { PRODUCTS } from "./products";

const SIZES = ["M", "L", "XL", "XXL"];
function ProductCard({ product, onAdd }) {
  const [added, setAdded] = useState(false);
  const [size, setSize] = useState("M");

  function handleClick() {
    onAdd(product, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="product">
      <div className="product__image">
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>

      <div className="product__info">
        <div>
          <span className="eyebrow">{product.category}</span>
          <h3 className="product__name">{product.name}</h3>
        </div>
        <span className="product__price">${product.price}</span>
      </div>

      <div className="sizes">
        {SIZES.map((s) => (
          <button
            key={s}
            className={`size ${size === s ? "active" : ""}`}
            onClick={() => setSize(s)}
          >
            {s}
          </button>
        ))}
      </div>

      <button className="product__btn" onClick={handleClick}>
        {added ? "Added ✓" : "Add to cart"}
      </button>
    </article>
  );
}
const CATEGORIES = ["All", ...new Set(PRODUCTS.map((p) => p.category))];

export default function Collection({ onAdd }) {
  const [category, setCategory] = useState("All");

  const visible =
    category === "All"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === category);

  return (
    <section className="collection" id="collection">
      <div className="collection__head">
        <span className="eyebrow">The Collection</span>
        <h2 className="philosophy__title">Signature pieces</h2>
        <span className="gold-line" />
      </div>

      <div className="filters">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`filter ${category === c ? "active" : ""}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="collection__grid">
        {visible.map((p) => (
          <ProductCard key={p.id} product={p} onAdd={onAdd} />
        ))}
      </div>
    </section>
  );
}
