import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PRODUCTS, SIZES } from "./products";
import { useSettings } from "./SettingsContext";

export default function ProductPage({ onAdd }) {
  const { id } = useParams();
  const { lang, t, money, priceOf } = useSettings();
  const product = PRODUCTS.find((p) => String(p.id) === id);

  const [size, setSize] = useState("M");
  const [added, setAdded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (product) document.title = `${product.name[lang]} | ${t("brand")}`;
    return () => {
      document.title = "Switch | Timeless style. Endless confidence.";
    };
  }, [product, lang]);

  function handleAdd() {
    if (product.soldOut) return;
    onAdd(product, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard not available */
    }
  }

  if (!product) {
    return (
      <section className="pdp pdp--empty">
        <p>{t("product.notfound")}</p>
        <Link to="/#collection" className="pdp__back">
          {t("product.back")}
        </Link>
      </section>
    );
  }

  const badge = product.soldOut ? "soldout" : product.badge;

  return (
    <section className="pdp">
      <img
        className={`pdp__img ${product.soldOut ? "is-soldout" : ""}`}
        src={product.image}
        alt={product.name[lang]}
      />

      <div className="pdp__info">
        <Link to="/#collection" className="pdp__back">
          {t("product.back")}
        </Link>

        {badge && (
          <span className={`badge badge--${badge} badge--inline`}>
            {t(`badge.${badge}`)}
          </span>
        )}

        <span className="eyebrow">{t(`cat.${product.category}`)}</span>
        <h1 className="modal__name">{product.name[lang]}</h1>
        <span className="product__price">{money(priceOf(product))}</span>
        <span className="gold-line" />
        <p className="philosophy__desc">{product.description[lang]}</p>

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

        <Link to="/#info" className="size-link">
          {t("size.link")}
        </Link>

        <div className="pdp__actions">
          <button
            className="product__btn"
            onClick={handleAdd}
            disabled={product.soldOut}
          >
            {product.soldOut
              ? t("badge.soldout")
              : added
                ? t("btn.added")
                : t("btn.add")}
          </button>

          <button
            className="product__btn product__btn--ghost"
            onClick={copyLink}
          >
            {copied ? t("product.copied") : t("product.copy")}
          </button>
        </div>
      </div>
    </section>
  );
}
