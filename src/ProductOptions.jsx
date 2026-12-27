import { colorKey } from "./products";
import { useSettings } from "./SettingsContext";

export default function ProductOptions({ product, buy }) {
  const { lang, t, sizeName } = useSettings();

  return (
    <>
      {product.colors.length > 0 && (
        <div className="colors" role="group" aria-label={t("cart.color")}>
          {product.colors.map((c) => {
            const key = colorKey(c);
            const name = c[lang] || key;
            return (
              <button
                key={key}
                className={`color ${buy.color === key ? "active" : ""}`}
                onClick={() => buy.setColor(key)}
                aria-pressed={buy.color === key}
              >
                <span className="color__dot" style={{ background: c.hex }} />
                {name}
              </button>
            );
          })}
        </div>
      )}

      {product.sizes.length > 0 && (
        <div className="sizes" role="group" aria-label={t("cart.size")}>
          {product.sizes.map((s) => (
            <button
              key={s}
              className={`size ${buy.size === s ? "active" : ""}`}
              onClick={() => buy.setSize(s)}
              disabled={product.stock[s] <= 0}
              aria-pressed={buy.size === s}
            >
              {sizeName(s)}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
