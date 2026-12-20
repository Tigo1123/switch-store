import { useState } from "react";
import { PRODUCTS, SIZES } from "./products";
import ProductModal from "./ProductModal";
import { useSettings } from "./SettingsContext";

function ProductCard({ product, onAdd, onOpen }) {
  const { lang, t } = useSettings();
  const [added, setAdded] = useState(false);
  const [size, setSize] = useState("M");

  function handleClick() {
    onAdd(product, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className="product">
      <button
        className="product__image"
        onClick={() => onOpen(product)}
        aria-label={product.name[lang]}
      >
        <img src={product.image} alt={product.name[lang]} loading="lazy" />
      </button>

      <div className="product__info">
        <div>
          <span className="eyebrow">{t(`cat.${product.category}`)}</span>
          <h3 className="product__name">{product.name[lang]}</h3>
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
        {added ? t("btn.added") : t("btn.add")}
      </button>
    </article>
  );
}

const CATEGORIES = ["All", ...new Set(PRODUCTS.map((p) => p.category))];

export default function Collection({ onAdd }) {
  const { t } = useSettings();
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);

  const visible =
    category === "All"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === category);

  return (
    <section className="collection" id="collection">
      <div className="collection__head">
        <span className="eyebrow">{t("col.eyebrow")}</span>
        <h2 className="philosophy__title">{t("col.title")}</h2>
        <span className="gold-line" />
      </div>

      <div className="filters">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`filter ${category === c ? "active" : ""}`}
            onClick={() => setCategory(c)}
          >
            {c === "All" ? t("col.all") : t(`cat.${c}`)}
          </button>
        ))}
      </div>

      <div className="collection__grid">
        {visible.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onAdd={onAdd}
            onOpen={setSelected}
          />
        ))}
      </div>

      {selected && (
        <ProductModal
          product={selected}
          onAdd={onAdd}
          onClose={() => setSelected(null)}
        />
      )}
    </section>
  );
}
