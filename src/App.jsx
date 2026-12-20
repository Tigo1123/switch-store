import { useState, useEffect } from "react";
import Navbar from "./Navbar";
import { Routes, Route } from "react-router-dom";
import Home from "./Home";
import ProductPage from "./ProductPage";
import ScrollToHash from "./ScrollToHash";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import { useSettings } from "./SettingsContext";
import { COUNTRIES } from "./config";

const CART_KEY = "switch-cart-v4";
const CUSTOMER_KEY = "switch-customer";
const EMPTY_CUSTOMER = { name: "", city: "", address: "" };

export default function App() {
  const { lang, country, t, money, priceOf } = useSettings();
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [customer, setCustomer] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY));
      return { ...EMPTY_CUSTOMER, ...(saved || {}) };
    } catch {
      return EMPTY_CUSTOMER;
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
  }, [customer]);

  function addToCart(product, size) {
    if (product.soldOut) return;
    setSent(false);
    const key = `${product.id}-${size}`;
    setCart((prev) => {
      const exists = prev.find((i) => i.key === key);
      if (exists) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, size, key, qty: 1 }];
    });
  }

  function changeQty(key, delta) {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  }

  function removeItem(key) {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }

  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const total = cart.reduce((sum, i) => sum + priceOf(i) * i.qty, 0);

  function checkout() {
    if (cart.length === 0) return;

    const lines = cart.map(
      (i) =>
        `• ${i.name[lang]} (${i.size}) x${i.qty} = ${money(priceOf(i) * i.qty)}`,
    );

    const details = [
      `${t("order.name")}: ${customer.name.trim()}`,
      `${t("order.country")}: ${t(`country.${country}`)}`,
      `${t("order.city")}: ${customer.city.trim()}`,
      `${t("order.address")}: ${customer.address.trim()}`,
    ];

    const message =
      t("order.hello") +
      "\n\n" +
      lines.join("\n") +
      `\n\n${t("order.total")}: ${money(total)}` +
      "\n\n" +
      details.join("\n");

    const url = `https://wa.me/${COUNTRIES[country].whatsapp}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");

    setCart([]);
    setCustomer(EMPTY_CUSTOMER);
    setCartOpen(false);
  }
  return (
    <>
      <Navbar cartCount={count} onCartClick={() => setCartOpen(true)} />
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<Home onAdd={addToCart} />} />
        <Route
          path="/product/:id"
          element={<ProductPage onAdd={addToCart} />}
        />
        <Route path="*" element={<Home onAdd={addToCart} />} />
      </Routes>
      <Footer />

      <CartDrawer
        open={cartOpen}
        items={cart}
        total={total}
        customer={customer}
        onCustomerChange={setCustomer}
        onClose={() => setCartOpen(false)}
        onChangeQty={changeQty}
        onRemove={removeItem}
        onCheckout={checkout}
      />
      <p className="drawer__empty">{sent ? t("cart.sent") : t("cart.empty")}</p>
    </>
  );
}
