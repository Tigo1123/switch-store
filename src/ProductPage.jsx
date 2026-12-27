import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Price from "./Price";
import ProductOptions from "./ProductOptions";
import { useProducts } from "./ProductsContext";
import { useSettings } from "./SettingsContext";
import { useBuy } from "./useBuy";

function ProductDetails({ product, onAdd }) {
  const { lang, t, catName } = useSettings();
  const buy = useBuy(product, onAdd);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = `${product.name[lang]} | ${t("brand")}`;
    return () => {
      document.title = "Switch | Timeless style. Endless confidence.";
    };
  }, [product, lang, t]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard not available */
    }
  }

  const badge = product.soldOut ? "soldout" : product.badge;

  return (
    <section className="pdp">
      {product.image ? (
        <img
          className={`pdp__img ${product.soldOut ? "is-soldout" : ""}`}
          src={product.image}
          alt={product.name[lang]}
        />
      ) : (
        <div className="pdp__img" />
      )}

      <div className="pdp__info">
        <Link to="/#collection" className="pdp__back">
          {t("product.back")}
        </Link>

        {badge && (
          <span className={`badge badge--${badge} badge--inline`}>
            {t(`badge.${badge}`)}
          </span>
        )}

        <span className="eyebrow">{catName(product.category)}</span>
        <h1 className="modal__name">{product.name[lang]}</h1>
        <Price product={product} />
        <span className="gold-line" />
        <p className="philosophy__desc">{product.description[lang]}</p>
        {product.quality[lang] && (
          <p className="philosophy__desc">
            <strong className="pdp__label">{t("product.quality")}:</strong>{" "}
            {product.quality[lang]}
          </p>
        )}

        <ProductOptions product={product} buy={buy} />

        {product.section !== "makeup" && (
          <Link to="/#info" className="size-link">
            {t("size.link")}
          </Link>
        )}

        <div className="pdp__actions">
          <button
            className="product__btn"
            onClick={buy.add}
            disabled={product.soldOut}
          >
            {t(buy.label)}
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

export default function ProductPage({ onAdd }) {
  const { id } = useParams();
  const { t } = useSettings();
  const { products, loading, error } = useProducts();
  const product = products.find((p) => String(p.id) === id);

  if (loading) {
    return (
      <section className="pdp pdp--empty">
        <p>{t("loading")}</p>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="pdp pdp--empty">
        <p>{t(error ? "error.load" : "product.notfound")}</p>
        <Link to="/#collection" className="pdp__back">
          {t("product.back")}
        </Link>
      </section>
    );
  }

  return <ProductDetails key={product.id} product={product} onAdd={onAdd} />;
}
