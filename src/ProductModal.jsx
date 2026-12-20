import { useEffect, useState } from "react";
import { SIZES } from "./products";
import { useSettings } from "./SettingsContext";

export default function ProductModal({ product, onAdd, onClose }) {
  const { lang, t } = useSettings();
  const [size, setSize] = useState("M");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  function handleAdd() {
    onAdd(product, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  return (
    <div className="modal" onClick={onClose}>
      <div
        className="modal__box"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="modal__close"
          onClick={onClose}
          aria-label={t("cart.close")}
        >
          ✕
        </button>

        <img
          className="modal__img"
          src={product.image}
          alt={product.name[lang]}
        />

        <div className="modal__info">
          <span className="eyebrow">{t(`cat.${product.category}`)}</span>
          <h3 className="modal__name">{product.name[lang]}</h3>
          <span className="product__price">${product.price}</span>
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

          <button className="product__btn" onClick={handleAdd}>
            {added ? t("btn.added") : t("btn.add")}
          </button>
        </div>
      </div>
    </div>
  );
}
