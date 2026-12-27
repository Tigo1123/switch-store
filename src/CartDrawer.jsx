import { useEffect, useRef, useState } from "react";
import { DELIVERY } from "./config";
import { OTHER_CITY } from "./delivery";
import { useSettings } from "./SettingsContext";

export default function CartDrawer({
  open,
  lines,
  loading,
  error,
  subtotal,
  delivery,
  total,
  customer,
  onCustomerChange,
  onClose,
  onSetQty,
  onRemove,
  onCheckout,
  sent,
}) {
  const { lang, t, money, priceOf, sizeName } = useSettings();
  const [showErrors, setShowErrors] = useState(false);
  const formRef = useRef(null);

  const ready = !loading && !error;
  const hasUnavailable = ready && lines.some((l) => !l.available);

  const isOther = customer.cityId === OTHER_CITY;
  const required = [
    "name",
    "cityId",
    ...(isOther ? ["otherCity"] : []),
    "address",
  ];
  const firstMissing = required.find((field) => !customer[field].trim());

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
    if (firstMissing) {
      setShowErrors(true);
      // الحقل الناقص قد يكون خارج الشاشة، فننتقل إليه
      formRef.current?.querySelector(`[name="${firstMissing}"]`)?.focus();
      return;
    }
    setShowErrors(false);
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
          {lines.length === 0 ? (
            <p className="drawer__empty">
              {sent ? t("cart.sent") : t("cart.empty")}
            </p>
          ) : !ready ? (
            <p className="drawer__empty">
              {t(loading ? "loading" : "error.load")}
            </p>
          ) : (
            <>
              <ul className="drawer__list">
                {lines.map((line) => (
                  <li
                    key={line.key}
                    className={`cart-item ${line.available ? "" : "unavailable"}`}
                  >
                    {line.product?.image ? (
                      <img
                        className="cart-item__swatch"
                        src={line.product.image}
                        alt={line.product.name[lang]}
                      />
                    ) : (
                      <span className="cart-item__swatch" />
                    )}

                    <div className="cart-item__info">
                      <span className="cart-item__name">
                        {line.product
                          ? line.product.name[lang]
                          : t("cart.unknown")}
                      </span>
                      <span className="cart-item__size">
                        {t("cart.size")}: {sizeName(line.size)}
                      </span>
                      {line.color && (
                        <span className="cart-item__size">
                          {t("cart.color")}: {line.color[lang] || line.color.en}
                        </span>
                      )}

                      {line.available ? (
                        <>
                          <span className="cart-item__price">
                            {money(priceOf(line.product))}
                          </span>
                          <div className="qty">
                            <button
                              onClick={() => onSetQty(line.key, line.qty - 1)}
                              aria-label={t("cart.less")}
                            >
                              −
                            </button>
                            <span>{line.qty}</span>
                            <button
                              onClick={() => onSetQty(line.key, line.qty + 1)}
                              disabled={!line.canAddMore}
                              aria-label={t("cart.more")}
                            >
                              +
                            </button>
                          </div>
                          {!line.canAddMore && (
                            <span className="cart-item__size">
                              {t("cart.max")}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="form__error">
                          {t("cart.unavailable")}
                        </span>
                      )}
                    </div>

                    <button
                      className="cart-item__remove"
                      onClick={() => onRemove(line.key)}
                    >
                      {t("cart.remove")}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="form" ref={formRef}>
                <span className="eyebrow">{t("form.title")}</span>

                <input
                  className={fieldClass("name")}
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={t("form.name")}
                  value={customer.name}
                  onChange={(e) => setField("name", e.target.value)}
                />
                <select
                  className={fieldClass("cityId")}
                  name="cityId"
                  aria-label={t("form.city")}
                  value={customer.cityId}
                  onChange={(e) => setField("cityId", e.target.value)}
                >
                  <option value="" disabled>
                    {t("form.chooseCity")}
                  </option>
                  {DELIVERY[customer.country].map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name[lang]}
                    </option>
                  ))}
                  <option value={OTHER_CITY}>{t("form.otherCity")}</option>
                </select>
                {isOther && (
                  <input
                    className={fieldClass("otherCity")}
                    name="otherCity"
                    type="text"
                    autoComplete="address-level2"
                    placeholder={t("form.cityName")}
                    aria-label={t("form.cityName")}
                    value={customer.otherCity}
                    onChange={(e) => setField("otherCity", e.target.value)}
                  />
                )}
                <textarea
                  className={fieldClass("address")}
                  name="address"
                  rows={2}
                  autoComplete="street-address"
                  placeholder={t("form.address")}
                  value={customer.address}
                  onChange={(e) => setField("address", e.target.value)}
                />

                {showErrors && firstMissing && (
                  <span className="form__error">{t("form.required")}</span>
                )}
              </div>

              <dl className="summary">
                <div>
                  <dt>{t("cart.subtotal")}</dt>
                  <dd>{money(subtotal)}</dd>
                </div>
                <div>
                  <dt>{t("cart.delivery")}</dt>
                  <dd>
                    {delivery.status === "fee"
                      ? money(delivery.fee)
                      : t(`delivery.${delivery.status}`)}
                  </dd>
                </div>
                {delivery.time && (
                  <div>
                    <dt>{t("cart.deliveryTime")}</dt>
                    <dd>{delivery.time[lang]}</dd>
                  </div>
                )}
              </dl>
              {delivery.oneMoreForFree && (
                <p className="summary__hint">{t("cart.freeHint")}</p>
              )}
            </>
          )}
        </div>
        <div className="drawer__foot">
          {hasUnavailable && (
            <p className="form__error drawer__note">
              {t("cart.removeUnavailable")}
            </p>
          )}
          <div className="drawer__total">
            <span>{t("cart.total")}</span>
            <span className="gold-text">{money(total)}</span>
          </div>
          {ready && lines.length > 0 && (
            <div className="drawer__info">
              {!delivery.feeKnown && (
                <p className="drawer__excluded">{t("cart.notIncluded")}</p>
              )}
              <p>{t(`pay.short.${customer.country}`)}</p>
            </div>
          )}
          <button
            className="product__btn drawer__checkout"
            disabled={lines.length === 0 || !ready || hasUnavailable}
            onClick={handleOrder}
          >
            {t("cart.order")}
          </button>
        </div>
      </aside>
    </>
  );
}
