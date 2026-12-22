import { COUNTRIES, INSTAGRAM_URL } from "./config";

import { Link } from "react-router-dom";
import Logo from "./Logo";
import { useSettings } from "./SettingsContext";

export default function Footer() {
  const { t, country } = useSettings();
  return (
    <footer className="footer" id="contact">
      <div className="footer__brand">
        <Logo size={56} />
        <span className="footer__name gold-text">{t("brand")}</span>{" "}
        <p className="footer__tag">{t("footer.tag")}</p>
      </div>

      <div className="footer__col">
        <span className="footer__hours">{t("footer.hours")}</span>
        <span className="eyebrow">{t("footer.contact")}</span>
        <a
          href={`https://wa.me/${COUNTRIES[country].whatsapp}`}
          target="_blank"
          rel="noreferrer"
        >
          {t("footer.whatsapp")}
        </a>
        <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
          {t("footer.instagram")}
        </a>
      </div>

      <div className="footer__col">
        <span className="eyebrow">{t("footer.explore")}</span>
        <Link to="/#home">{t("nav.home")}</Link>
        <Link to="/#about">{t("nav.about")}</Link>
        <Link to="/#collection">{t("nav.collection")}</Link>
      </div>

      <p className="footer__copy">
        © {new Date().getFullYear()} Switch. {t("footer.rights")}
      </p>
    </footer>
  );
}
