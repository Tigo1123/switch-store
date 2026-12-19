import { useState, useEffect } from "react";
import Logo from "./Logo";
import Arrow from "./Arrow";

const SLIDES = [
  {
    kicker: "Make your switch",
    title: "Switch",
    line1: "Timeless style.",
    line2: "Endless confidence.",
    cta: "Discover Collection",
    glow: ["30%", "30%"],
  },
  {
    kicker: "New arrivals",
    title: "Leather",
    line1: "Bold jackets.",
    line2: "Made to turn heads.",
    cta: "Shop Jackets",
    glow: ["72%", "35%"],
  },
  {
    kicker: "Everyday essentials",
    title: "Comfort",
    line1: "Hoodies & sweatshirts.",
    line2: "Soft. Light. Lasting.",
    cta: "Shop Essentials",
    glow: ["50%", "75%"],
  },
];

export default function Hero() {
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
        <Logo size={150} />

        <div className="hero__slide" key={current}>
          <span className="eyebrow">{slide.kicker}</span>
          <h1 className="hero__title gold-text">{slide.title}</h1>

          <p className="hero__tagline">
            {slide.line1}
            <strong>{slide.line2}</strong>
          </p>

          <span className="gold-line" />

          <a href="#collection" className="hero__cta">
            {slide.cta} <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
//  { line1: "Timeless style.", line2: "Endless confidence." },
//   { line1: "Minimal in design.", line2: "Maximal in impact." },
//   { line1: "Crafted with care.", line2: "Worn with pride." },
