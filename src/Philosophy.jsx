import Logo from "./Logo";
import Arrow from "./Arrow";
import Reveal from "./Reveal";
import { useSettings } from "./SettingsContext";

export default function Philosophy() {
  const { t } = useSettings();

  return (
    <section className="about" id="about">
      <Reveal className="about__media">
        <img src="/images/tag.jpg" alt="Switch" />
        <span className="about__frame" aria-hidden="true" />
      </Reveal>

      <Reveal className="about__text" delay={150}>
        <span className="eyebrow">{t("phil.eyebrow")}</span>

        <h2 className="about__title">
          {t("phil.title1")}
          <em>{t("phil.title2")}</em>
        </h2>

        <span className="gold-line" />
        <p className="about__desc">{t("phil.desc")}</p>

        <a href="#collection" className="link-arrow">
          {t("phil.more")} <Arrow />
        </a>
      </Reveal>

      <div className="about__emblem" aria-hidden="true">
        <Logo size={260} />
      </div>
    </section>
  );
}
