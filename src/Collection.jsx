import { useState } from "react";
import { Link } from "react-router-dom";
import Price from "./Price";
import ProductOptions from "./ProductOptions";
import { SECTIONS } from "./products";
import { useProducts } from "./ProductsContext";
import Reveal from "./Reveal";
import { useSettings } from "./SettingsContext";
import { useBuy } from "./useBuy";

const SECTION_KEY = "switch-section";

function loadSection() {
  try {
    const saved = sessionStorage.getItem(SECTION_KEY);
    return SECTIONS.includes(saved) ? saved : SECTIONS[0];
  } catch {
    return SECTIONS[0];
  }
}

function ProductCard({ product, onAdd }) {
  const { lang, t, catName } = useSettings();
  const buy = useBuy(product, onAdd);
  const badge = product.soldOut ? "soldout" : product.badge;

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
        {product.image && (
          <img src={product.image} alt={product.name[lang]} loading="lazy" />
        )}
      </Link>

      <div className="product__info">
        <div>
          <span className="eyebrow">{catName(product.category)}</span>
          <h3 className="product__name">{product.name[lang]}</h3>
        </div>
        <Price product={product} />
      </div>

      <ProductOptions product={product} buy={buy} />

      <button
        className="product__btn"
        onClick={buy.add}
        disabled={product.soldOut}
      >
        {t(buy.label)}
      </button>
    </article>
  );
}

export default function Collection({ onAdd }) {
  const { t, catName } = useSettings();
  const { products, loading, error } = useProducts();
  const [section, setSection] = useState(loadSection);
  const [category, setCategory] = useState("All");

  function chooseSection(next) {
    setSection(next);
    setCategory("All");
    try {
      sessionStorage.setItem(SECTION_KEY, next);
    } catch {
      /* storage not available */
    }
  }

  const inSection = products.filter((p) => p.section === section);
  const categories = ["All", ...new Set(inSection.map((p) => p.category))];
  const visible =
    category === "All"
      ? inSection
      : inSection.filter((p) => p.category === category);

  return (
    <section className="collection" id="collection">
      <Reveal className="collection__head">
        <span className="eyebrow">{t("col.eyebrow")}</span>
        <h2 className="philosophy__title">{t("col.title")}</h2>
        <span className="gold-line" />
        <p className="col__sub">{t("col.sub")}</p>
      </Reveal>

      <div className="departments">
        {SECTIONS.map((s) => (
          <button
            key={s}
            className={`department ${section === s ? "active" : ""}`}
            onClick={() => chooseSection(s)}
            aria-pressed={section === s}
          >
            {t(`sec.${s}`)}
          </button>
        ))}
      </div>

      {inSection.length > 0 && (
        <div className="filters">
          {categories.map((c) => (
            <button
              key={c}
              className={`filter ${category === c ? "active" : ""}`}
              onClick={() => setCategory(c)}
            >
              {c === "All" ? t("col.all") : catName(c)}
            </button>
          ))}
        </div>
      )}

      {loading && <p className="col__status">{t("loading")}</p>}
      {error && <p className="col__status">{t("error.load")}</p>}
      {!loading && !error && inSection.length === 0 && (
        <div className="col__soon">
          <p className="philosophy__title gold-text">{t("soon.title")}</p>
          <p className="col__sub">{t("soon.text")}</p>
        </div>
      )}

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
