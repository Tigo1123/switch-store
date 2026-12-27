import { colorKey } from "./products";

const CART_KEY = "switch-cart-v5";
const OLD_CART_KEY = "switch-cart-v4";

export const lineKey = (id, size, color) => `${id}|${size}|${color}`;

// السلة تحفظ فقط: رقم المنتج، المقاس، اللون، الكمية. السعر لا يُحفظ أبداً
export function loadCart() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(CART_KEY) ?? localStorage.getItem(OLD_CART_KEY),
    );
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((i) => i && i.id != null && i.size && i.qty > 0)
      .map((i) => ({
        id: i.id,
        size: i.size,
        color: typeof i.color === "string" ? i.color : "",
        qty: Math.floor(i.qty),
      }));
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.removeItem(OLD_CART_KEY);
  } catch {
    /* storage not available */
  }
}

// يربط كل سطر في السلة بالمنتج الحالي، ويضبط الكمية حسب المخزون.
// المخزون لكل مقاس، فالألوان المختلفة لنفس المقاس تتقاسمه.
export function resolveCart(cart, products) {
  const left = {};

  const lines = cart.map((item) => {
    const product = products.find((p) => p.id === item.id) || null;
    const color =
      product?.colors.find((c) => colorKey(c) === item.color) || null;
    const colorOk = !product?.colors.length || Boolean(color);
    const stockKey = `${item.id}|${item.size}`;

    if (product && !(stockKey in left)) {
      left[stockKey] = product.soldOut ? 0 : product.stock[item.size] || 0;
    }

    const qty =
      product && colorOk ? Math.min(item.qty, left[stockKey]) : 0;
    if (qty > 0) left[stockKey] -= qty;

    return {
      ...item,
      key: lineKey(item.id, item.size, item.color),
      stockKey,
      product,
      color,
      qty,
      available: qty > 0,
    };
  });

  return lines.map((line) => ({
    ...line,
    canAddMore: line.available && left[line.stockKey] > 0,
  }));
}
