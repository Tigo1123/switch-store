import { useEffect } from "react";

export default function CartDrawer({
  open,
  items,
  total,
  onClose,
  onChangeQty,
  onRemove,
  onCheckout,
}) {
  // اضغط Esc لإغلاق اللوحة
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <>
      <div className={`overlay ${open ? "open" : ""}`} onClick={onClose} />

      <aside className={`drawer ${open ? "open" : ""}`} aria-hidden={!open}>
        <div className="drawer__head">
          <h3 className="drawer__title">Your Bag</h3>
          <button onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <p className="drawer__empty">Your bag is empty.</p>
        ) : (
          <ul className="drawer__list">
            {items.map((item) => (
              <li key={item.key} className="cart-item">
                <span className="cart-item__name">{item.name}</span>
                <span className="cart-item__size">Size: {item.size}</span>
                <span className="cart-item__price">${item.price}</span>{" "}
                <img
                  className="cart-item__swatch"
                  src={item.image}
                  alt={item.name}
                />
                <div className="cart-item__info">
                  <span className="cart-item__name">{item.name}</span>
                  <span className="cart-item__price">${item.price}</span>

                  <div className="qty">
                    <button onClick={() => onChangeQty(item.key, -1)}>−</button>
                    <button onClick={() => onChangeQty(item.key, 1)}>
                      +
                    </button>{" "}
                    <span>{item.qty}</span>
                  </div>
                </div>
                <button
                  className="cart-item__remove"
                  onClick={() => onRemove(item.key)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="drawer__foot">
          <div className="drawer__total">
            <span>Total</span>
            <span className="gold-text">${total}</span>
          </div>
          <button
            className="product__btn drawer__checkout"
            disabled={items.length === 0}
            onClick={onCheckout}
          >
            Order on WhatsApp
          </button>
        </div>
      </aside>
    </>
  );
}
