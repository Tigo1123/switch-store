import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import { useSettings } from "./SettingsContext";
import { COUNTRIES } from "./config";

const LINKS = [
  { id: "home", key: "nav.home" },
  { id: "about", key: "nav.about" },
  { id: "collection", key: "nav.collection" },
  { id: "info", key: "nav.info" },
  { id: "contact", key: "nav.contact" },
];

export default function Navbar({ cartCount, onCartClick }) {
  const { lang, setLang, country, setCountry, t } = useSettings();
  const [active, setActive] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const c = COUNTRIES[country];

  return (
    <header className="navbar">
      <Link to="/#home" className="navbar__logo">
        <Logo size={44} />
        <span className="gold-text">{t("brand")}</span>{" "}
      </Link>

      <ul className={`navbar__links ${menuOpen ? "open" : ""}`}>
        {LINKS.map((link) => (
          <li key={link.id}>
            <Link
              to={`/#${link.id}`}
              className={`navbar__link ${active === link.id ? "active" : ""}`}
              onClick={() => {
                setActive(link.id);
                setMenuOpen(false);
              }}
            >
              {t(link.key)}
            </Link>
          </li>
        ))}
      </ul>

      <div className="navbar__icons">
        <button
          className="switch-btn"
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
        >
          {lang === "ar" ? "EN" : "عربي"}
        </button>

        <button
          className="switch-btn"
          onClick={() => setCountry(country === "SD" ? "EG" : "SD")}
        >
          {c.flag} {c.currency}
        </button>

        <button aria-label="Cart" onClick={onCartClick}>
          <svg viewBox="0 0 24 24">
            <path d="M5 8h14l-1 13H6z" />
            <path d="M9 8V6a3 3 0 016 0v2" />
          </svg>
          <span className="cart-count">({cartCount})</span>
        </button>

        <button
          className={`navbar__burger ${menuOpen ? "open" : ""}`}
          aria-label={t("nav.menu")}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
