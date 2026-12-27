import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Arrow from "./Arrow";
import { useProducts } from "./ProductsContext";
import { useSettings } from "./SettingsContext";

const SLIDES = [
  { id: 1, productId: 3, glow: ["25%", "35%"] },
  { id: 2, productId: 2, glow: ["72%", "40%"] },
  { id: 3, productId: 5, glow: ["50%", "70%"] },
];

export default function Hero() {
  const { lang, t } = useSettings();
  const { products } = useProducts();
  const [current, setCurrent] = useState(0);

  const slide = SLIDES[current];
  const product =
    products.find((p) => p.id === slide.productId) ||
    products[current % Math.max(products.length, 1)];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [current]);

  return (
    <section className="hero" id="home">
      <div
        className="hero__glow"
        style={{ left: slide.glow[0], top: slide.glow[1] }}
      />

      <div className="hero__grid" key={current}>
        <div className="hero__text">
          <span className="eyebrow">{t(`hero.${slide.id}.kicker`)}</span>
          <h1 className="hero__title gold-text">
            {t(`hero.${slide.id}.title`)}
          </h1>

          <p className="hero__tagline">
            {t(`hero.${slide.id}.line1`)}
            <strong>{t(`hero.${slide.id}.line2`)}</strong>
          </p>

          <span className="gold-line" />

          <a href="#collection" className="hero__cta">
            {t(`hero.${slide.id}.cta`)} <Arrow />
          </a>
        </div>

        {product?.image && (
          <Link
            to={`/product/${product.id}`}
            className="hero__poster"
            aria-label={product.name[lang]}
          >
            <img src={product.image} alt={product.name[lang]} />
          </Link>
        )}
      </div>

      <div className="hero__dots">
        {SLIDES.map((s, i) => (
          <button
            key={s.id}
            className={`hero__dot ${current === i ? "active" : ""}`}
            onClick={() => setCurrent(i)}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        ))}
      </div>
    </section>
  );
}
