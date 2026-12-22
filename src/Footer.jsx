import { Link } from "react-router-dom";
import Logo from "./Logo";
import SocialIcon from "./SocialIcon";
import { COUNTRIES, SOCIAL } from "./config";
import { useSettings } from "./SettingsContext";

const SOCIAL_LINKS = ["instagram", "tiktok", "facebook"];

export default function Footer() {
  const { t, country } = useSettings();

  return (
    <footer className="footer" id="contact">
      <div className="footer__brand">
        <Logo size={56} />
        <span className="footer__name gold-text">{t("brand")}</span>
        <p className="footer__tag">{t("footer.tag")}</p>
      </div>

      <div className="footer__col">
        <span className="eyebrow">{t("footer.contact")}</span>

        <div className="social">
          <a
            className="social__btn"
            href={`https://wa.me/${COUNTRIES[country].whatsapp}`}
            target="_blank"
            rel="noreferrer"
            aria-label={t("footer.whatsapp")}
            title={t("footer.whatsapp")}
          >
            <SocialIcon name="whatsapp" />
          </a>

          {SOCIAL_LINKS.filter((name) => SOCIAL[name]).map((name) => (
            <a
              key={name}
              className="social__btn"
              href={SOCIAL[name]}
              target="_blank"
              rel="noreferrer"
              aria-label={t(`footer.${name}`)}
              title={t(`footer.${name}`)}
            >
              <SocialIcon name={name} />
            </a>
          ))}
        </div>

        <span className="footer__hours">{t("footer.hours")}</span>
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
