import { useSettings } from "./SettingsContext";

export default function Price({ product }) {
  const { money, priceOf, fullPriceOf } = useSettings();

  return (
    <span className="product__price">
      {product.discount > 0 && (
        <del className="price__old">{money(fullPriceOf(product))}</del>
      )}
      {money(priceOf(product))}
    </span>
  );
}
