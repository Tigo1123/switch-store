import { useState } from "react";
import Logo from "./Logo";

const LINKS = ["Home", "Collection", "About", "Shop", "Journal", "Contact"];

export default function Navbar({ cartCount, onCartClick }) {
  const [active, setActive] = useState("Home");
  // امسح هذا السطر: const [cartCount] = useState(0);

  return (
    <header className="navbar">
      <a href="#home" className="navbar__logo">
        <Logo size={44} />
        <span className="gold-text">Switch</span>
      </a>

      <ul className="navbar__links">
        {LINKS.map((link) => (
          <li key={link}>
            <a
              href={`#${link.toLowerCase()}`}
              className={`navbar__link ${active === link ? "active" : ""}`}
              onClick={() => setActive(link)}
            >
              {link}
            </a>
          </li>
        ))}
      </ul>

      <div className="navbar__icons">
        <button aria-label="Search">
          <svg viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
        </button>
        <button aria-label="Account">
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
          </svg>
        </button>
        <button aria-label="Cart" onClick={onCartClick}>
          {" "}
          <svg viewBox="0 0 24 24">
            <path d="M5 8h14l-1 13H6z" />
            <path d="M9 8V6a3 3 0 016 0v2" />
          </svg>
          <span className="cart-count">({cartCount})</span>
        </button>
      </div>
    </header>
  );
}
