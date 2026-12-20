import Logo from "./Logo";
import Arrow from "./Arrow";
import { useSettings } from "./SettingsContext";

export default function Philosophy() {
  const { t } = useSettings();

  return (
    <section className="philosophy" id="about">
      <div className="philosophy__image philosophy__image--left">
        <Logo size={110} />
      </div>

      <div className="philosophy__text">
        <span className="eyebrow">{t("phil.eyebrow")}</span>

        <h2 className="philosophy__title">
          {t("phil.title1")}
          <br />
          {t("phil.title2")}
        </h2>

        <span className="gold-line" />

        <p className="philosophy__desc">{t("phil.desc")}</p>

        <a href="#collection" className="link-arrow">
          {t("phil.more")} <Arrow />
        </a>
      </div>

      <img className="philosophy__image" src="/images/tag.jpg" alt="Switch" />
    </section>
  );
}
