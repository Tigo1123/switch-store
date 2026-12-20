import { useState, useEffect } from "react";
import Logo from "./Logo";
import Arrow from "./Arrow";
import { useSettings } from "./SettingsContext";

const SLIDES = [
  { id: 1, glow: ["30%", "30%"] },
  { id: 2, glow: ["72%", "35%"] },
  { id: 3, glow: ["50%", "75%"] },
];

export default function Hero() {
  const { t } = useSettings();
  const [current, setCurrent] = useState(0);
  const slide = SLIDES[current];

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

      <div className="hero__content">
        <Logo size={150} />

        <div className="hero__slide" key={current}>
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
      </div>
    </section>
  );
}
