import { useState, useEffect } from "react";
import { WHATSAPP_NUMBER } from "./config";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Philosophy from "./Philosophy";
import Collection from "./Collection";
import CartDrawer from "./CartDrawer";
import Footer from "./Footer";

export default function App() {
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("switch-cart-v2"));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("switch-cart-v2", JSON.stringify(cart));
  }, [cart]);
  const [cartOpen, setCartOpen] = useState(false);

  function addToCart(product, size) {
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

  function checkout() {
    if (cart.length === 0) return;

    const lines = cart.map(
      (i) => `• ${i.name} (${i.size}) x${i.qty} = $${i.price * i.qty}`,
    );

    const message =
      "Hello Switch, I would like to order:\n\n" +
      lines.join("\n") +
      `\n\nTotal: $${total}`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  }

  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <>
      <Navbar cartCount={count} onCartClick={() => setCartOpen(true)} />
      <Hero />
      <Philosophy />
      <Collection onAdd={addToCart} />
      <Footer />

      <CartDrawer
        open={cartOpen}
        items={cart}
        total={total}
        onClose={() => setCartOpen(false)}
        onChangeQty={changeQty}
        onRemove={removeItem}
        onCheckout={checkout}
      />
    </>
  );
}
