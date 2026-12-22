import { useState } from "react";
import { Link } from "react-router-dom";
import { PRODUCTS, SIZES } from "./products";
import Reveal from "./Reveal";
import { useSettings } from "./SettingsContext";

function ProductCard({ product, onAdd }) {
  const { lang, t, money, priceOf } = useSettings();
  const [added, setAdded] = useState(false);
  const [size, setSize] = useState("M");

  const badge = product.soldOut ? "soldout" : product.badge;

  function handleClick() {
    if (product.soldOut) return;
    onAdd(product, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <article className={`product ${product.soldOut ? "soldout" : ""}`}>
      <Link
        className="product__image"
        to={`/product/${product.id}`}
        aria-label={product.name[lang]}
      >
        {badge && (
          <span className={`badge badge--${badge}`}>{t(`badge.${badge}`)}</span>
        )}
        <img src={product.image} alt={product.name[lang]} loading="lazy" />
      </Link>

      <div className="product__info">
        <div>
          <span className="eyebrow">{t(`cat.${product.category}`)}</span>
          <h3 className="product__name">{product.name[lang]}</h3>
        </div>
        <span className="product__price">{money(priceOf(product))}</span>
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

      <button
        className="product__btn"
        onClick={handleClick}
        disabled={product.soldOut}
      >
        {product.soldOut
          ? t("badge.soldout")
          : added
            ? t("btn.added")
            : t("btn.add")}
      </button>
    </article>
  );
}

const CATEGORIES = ["All", ...new Set(PRODUCTS.map((p) => p.category))];

export default function Collection({ onAdd }) {
  const { t } = useSettings();
  const [category, setCategory] = useState("All");

  const visible =
    category === "All"
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === category);

  return (
    <section className="collection" id="collection">
      <Reveal className="collection__head">
        <span className="eyebrow">{t("col.eyebrow")}</span>
        <h2 className="philosophy__title">{t("col.title")}</h2>
        <span className="gold-line" />
        <p className="col__sub">{t("col.sub")}</p>
      </Reveal>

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
        {visible.map((p, i) => (
          <Reveal key={p.id} delay={(i % 4) * 90}>
            <ProductCard product={p} onAdd={onAdd} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
