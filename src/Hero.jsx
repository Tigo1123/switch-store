import { useState } from "react";
import Logo from "./Logo";
import Arrow from "./Arrow";

const SLIDES = [
  { line1: "Timeless style.", line2: "Endless confidence." },
  { line1: "Minimal in design.", line2: "Maximal in impact." },
  { line1: "Crafted with care.", line2: "Worn with pride." },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const slide = SLIDES[current];

  return (
    <section className="hero" id="home">
      <div className="hero__dots">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            className={`hero__dot ${current === i ? "active" : ""}`}
            onClick={() => setCurrent(i)}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        ))}
      </div>

      <div className="hero__content">
        <Logo size={190} />
        <h1 className="hero__title gold-text">Switch</h1>

        <p className="hero__tagline">
          {slide.line1}
          <strong>{slide.line2}</strong>
        </p>

        <span className="gold-line" />

        <a href="#collection" className="hero__cta">
          Discover Collection <Arrow />
        </a>
      </div>
    </section>
  );
}
