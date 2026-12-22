import { useEffect, useState } from "react";
import { useSettings } from "./SettingsContext";

export default function CartDrawer({
  open,
  items,
  total,
  customer,
  onCustomerChange,
  onClose,
  onChangeQty,
  onRemove,
  onCheckout,
  sent,
}) {
  const { lang, t, money, priceOf } = useSettings();
  const [showErrors, setShowErrors] = useState(false);

  const missing =
    !customer.name.trim() || !customer.city.trim() || !customer.address.trim();

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function setField(field, value) {
    onCustomerChange({ ...customer, [field]: value });
  }

  function handleOrder() {
    if (missing) {
      setShowErrors(true);
      return;
    }
    onCheckout();
  }

  function fieldClass(field) {
    return `field ${showErrors && !customer[field].trim() ? "error" : ""}`;
  }
  if (!open) return null;

  return (
    <>
      <div className="overlay open" onClick={onClose} />

      <aside className={`drawer ${open ? "open" : ""}`}>
        {" "}
        <div className="drawer__head">
          <h3 className="drawer__title">{t("cart.title")}</h3>
          <button onClick={onClose} aria-label={t("cart.close")}>
            ✕
          </button>
        </div>
        <div className="drawer__body">
          {items.length === 0 ? (
            <p className="drawer__empty">
              {sent ? t("cart.sent") : t("cart.empty")}
            </p>
          ) : (
            <>
              <ul className="drawer__list">
                {items.map((item) => (
                  <li key={item.key} className="cart-item">
                    <img
                      className="cart-item__swatch"
                      src={item.image}
                      alt={item.name[lang]}
                    />

                    <div className="cart-item__info">
                      <span className="cart-item__name">{item.name[lang]}</span>
                      <span className="cart-item__size">
                        {t("cart.size")}: {item.size}
                      </span>
                      <span className="cart-item__price">
                        {money(priceOf(item))}
                      </span>

                      <div className="qty">
                        <button onClick={() => onChangeQty(item.key, -1)}>
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button onClick={() => onChangeQty(item.key, 1)}>
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      className="cart-item__remove"
                      onClick={() => onRemove(item.key)}
                    >
                      {t("cart.remove")}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="form">
                <span className="eyebrow">{t("form.title")}</span>

                <input
                  className={fieldClass("name")}
                  type="text"
                  autoComplete="name"
                  placeholder={t("form.name")}
                  value={customer.name}
                  onChange={(e) => setField("name", e.target.value)}
                />
                <input
                  className={fieldClass("city")}
                  type="text"
                  autoComplete="address-level2"
                  placeholder={t("form.city")}
                  value={customer.city}
                  onChange={(e) => setField("city", e.target.value)}
                />
                <textarea
                  className={fieldClass("address")}
                  rows={2}
                  autoComplete="street-address"
                  placeholder={t("form.address")}
                  value={customer.address}
                  onChange={(e) => setField("address", e.target.value)}
                />

                {showErrors && missing && (
                  <span className="form__error">{t("form.required")}</span>
                )}
              </div>
            </>
          )}
        </div>
        <div className="drawer__foot">
          <div className="drawer__total">
            <span>{t("cart.total")}</span>
            <span className="gold-text">{money(total)}</span>
          </div>
          <button
            className="product__btn drawer__checkout"
            disabled={items.length === 0}
            onClick={handleOrder}
          >
            {t("cart.order")}
          </button>
        </div>
      </aside>
    </>
  );
}
