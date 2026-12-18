import { useState, useEffect } from "react";
import { WHATSAPP_NUMBER } from "./config";
import Navbar from "./Navbar";
import Hero from "./Hero";
import Philosophy from "./Philosophy";
import Collection from "./Collection";
import CartDrawer from "./CartDrawer";

export default function App() {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("switch-cart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("switch-cart", JSON.stringify(cart));
  }, [cart]);
  const [cartOpen, setCartOpen] = useState(false);

  function addToCart(product) {
    setCart((prev) => {
      const exists = prev.find((i) => i.id === product.id);
      if (exists) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i,
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }

  function changeQty(id, delta) {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  }

  function removeItem(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }
  function checkout() {
    if (cart.length === 0) return;

    const lines = cart.map(
      (i) => `• ${i.name} x${i.qty} = $${i.price * i.qty}`,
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
