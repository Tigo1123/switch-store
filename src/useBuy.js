import { useState } from "react";
import { colorKey } from "./products";

// اختيار المقاس واللون وزر الإضافة، مشترك بين البطاقة وصفحة المنتج
export function useBuy(product, onAdd) {
  const [size, setSize] = useState(
    () => product.sizes.find((s) => product.stock[s] > 0) || "",
  );
  const [color, setColor] = useState(() =>
    product.colors.length ? colorKey(product.colors[0]) : "",
  );
  const [status, setStatus] = useState("");

  function add() {
    if (product.soldOut || !size) return;
    setStatus(onAdd(product, size, color) ? "added" : "max");
    setTimeout(() => setStatus(""), 1400);
  }

  const label = product.soldOut
    ? "badge.soldout"
    : status === "added"
      ? "btn.added"
      : status === "max"
        ? "btn.max"
        : "btn.add";

  return { size, setSize, color, setColor, add, label };
}
