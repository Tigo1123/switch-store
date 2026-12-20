import Logo from "./Logo";
import { WHATSAPP_NUMBER, INSTAGRAM_URL } from "./config";
import { useSettings } from "./SettingsContext";

export default function Footer() {
  const { t } = useSettings();

  return (
    <footer className="footer" id="contact">
      <div className="footer__brand">
        <Logo size={56} />
        <span className="footer__name gold-text">Switch</span>
        <p className="footer__tag">{t("footer.tag")}</p>
      </div>

      <div className="footer__col">
        <span className="eyebrow">{t("footer.contact")}</span>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}`}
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
        <a href="#home">{t("nav.home")}</a>
        <a href="#about">{t("nav.about")}</a>
        <a href="#collection">{t("nav.collection")}</a>
      </div>

      <p className="footer__copy">
        © {new Date().getFullYear()} Switch. {t("footer.rights")}
      </p>
    </footer>
  );
}
