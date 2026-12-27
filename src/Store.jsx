import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import CartDrawer from "./CartDrawer";
import CountryPicker from "./CountryPicker";
import Footer from "./Footer";
import Home from "./Home";
import Navbar from "./Navbar";
import ProductPage from "./ProductPage";
import ScrollToHash from "./ScrollToHash";
import { lineKey, loadCart, resolveCart, saveCart } from "./cart";
import { COUNTRIES } from "./config";
import {
  emptyCustomer,
  getDelivery,
  loadCustomer,
  saveCustomer,
} from "./delivery";
import { useProducts } from "./ProductsContext";
import { useSettings } from "./SettingsContext";

export default function Store() {
  const { lang, country, countryChosen, t, money, priceOf, sizeName } =
    useSettings();
  const { products, loading, error } = useProducts();
  const [cart, setCart] = useState(loadCart);

  const [customer, setCustomer] = useState(() => loadCustomer(country));
  // تغيّرت الدولة: المدينة القديمة لا تتبعها، فنمسحها ونترك الاسم والعنوان
  if (customer.country !== country) {
    setCustomer({
      ...emptyCustomer(country),
      name: customer.name,
      address: customer.address,
    });
  }

  const [cartOpen, setCartOpen] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveCustomer(customer);
  }, [customer]);

  const ready = !loading && !error;
  const lines = resolveCart(cart, products);
  const orderLines = lines.filter((l) => l.available);
  const count = (ready ? orderLines : cart).reduce((sum, i) => sum + i.qty, 0);
  const subtotal = orderLines.reduce(
    (sum, l) => sum + priceOf(l.product) * l.qty,
    0,
  );
  const delivery = getDelivery(customer, count);
  const total = subtotal + delivery.fee;

  function setQty(key, qty) {
    setCart((prev) =>
      prev
        .map((i) => (lineKey(i.id, i.size, i.color) === key ? { ...i, qty } : i))
        .filter((i) => i.qty > 0),
    );
  }

  function removeItem(key) {
    setCart((prev) =>
      prev.filter((i) => lineKey(i.id, i.size, i.color) !== key),
    );
  }

  // يرجع false إذا وصلت الكمية إلى حد المخزون
  function addToCart(product, size, color) {
    const inCart = orderLines
      .filter((l) => l.id === product.id && l.size === size)
      .reduce((sum, l) => sum + l.qty, 0);
    if (product.soldOut || inCart >= (product.stock[size] || 0)) return false;

    setSent(false);
    const key = lineKey(product.id, size, color);
    const line = lines.find((l) => l.key === key);
    if (line) setQty(key, line.qty + 1);
    else setCart((prev) => [...prev, { id: product.id, size, color, qty: 1 }]);
    return true;
  }

  function checkout() {
    if (!ready || orderLines.length === 0) return;

    const items = orderLines.map((l) => {
      const options = [sizeName(l.size)];
      if (l.color) options.push(l.color[lang] || l.color.en || l.color.ar);
      return `• ${l.product.name[lang]} (${options.join(" - ")}) x${l.qty} = ${money(priceOf(l.product) * l.qty)}`;
    });

    const deliveryText =
      delivery.status === "fee"
        ? money(delivery.fee)
        : t(`delivery.${delivery.status}`);
    const notIncluded = delivery.feeKnown ? "" : ` (${t("cart.notIncluded")})`;

    const summary = [
      `${t("cart.subtotal")}: ${money(subtotal)}`,
      `${t("cart.delivery")}: ${deliveryText}`,
      delivery.time && `${t("cart.deliveryTime")}: ${delivery.time[lang]}`,
      `${t("order.total")}: ${money(total)}${notIncluded}`,
    ].filter(Boolean);

    const city = delivery.cityName?.[lang] ?? customer.otherCity.trim();
    const details = [
      `${t("order.name")}: ${customer.name.trim()}`,
      `${t("order.country")}: ${t(`country.${country}`)}`,
      `${t("order.city")}: ${city}`,
      `${t("order.address")}: ${customer.address.trim()}`,
    ];

    const message =
      t("order.hello") +
      "\n\n" +
      items.join("\n") +
      "\n\n" +
      summary.join("\n") +
      "\n\n" +
      details.join("\n");

    const url = `https://wa.me/${COUNTRIES[country].whatsapp}?text=${encodeURIComponent(message)}`;

    // إذا منع المتصفح النافذة الجديدة: نفتح واتساب هنا ونترك السلة كما هي
    if (!window.open(url, "_blank")) {
      window.location.assign(url);
      return;
    }

    setCart([]);
    setCustomer(emptyCustomer(country));
    setSent(true);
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
        lines={lines}
        loading={loading}
        error={error}
        subtotal={subtotal}
        delivery={delivery}
        total={total}
        customer={customer}
        onCustomerChange={setCustomer}
        onClose={() => setCartOpen(false)}
        onSetQty={setQty}
        onRemove={removeItem}
        onCheckout={checkout}
        sent={sent}
      />

      {!countryChosen && <CountryPicker />}
    </>
  );
}
