import { useEffect, useRef } from "react";
import Logo from "./Logo";
import { COUNTRIES } from "./config";
import { useSettings } from "./SettingsContext";

// يظهر مرة واحدة حتى يختار الزبون بلده. لا يُغلق إلا بالاختيار
export default function CountryPicker() {
  const { lang, setLang, setCountry, t } = useSettings();
  const boxRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    box.querySelector(".picker__country").focus({ preventScroll: true });

    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // زر Tab يبقى داخل النافذة
    function onKey(e) {
      if (e.key !== "Tab") return;
      const buttons = [...box.querySelectorAll("button")];
      const last = buttons.length - 1;
      const at = buttons.indexOf(document.activeElement);
      const next = e.shiftKey
        ? at <= 0
          ? last
          : at - 1
        : at === last
          ? 0
          : at + 1;
      e.preventDefault();
      buttons[next].focus();
    }
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = oldOverflow;
    };
  }, []);

  return (
    <div className="picker">
      <div
        className="picker__box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="picker-title"
        aria-describedby="picker-text"
        ref={boxRef}
      >
        <Logo size={64} />
        <h2 className="picker__title gold-text" id="picker-title">
          {t("picker.title")}
        </h2>
        <p className="picker__text" id="picker-text">
          {t("picker.text")}
        </p>

        <div className="picker__countries">
          {Object.entries(COUNTRIES).map(([code, c]) => (
            <button
              key={code}
              className="picker__country"
              onClick={() => setCountry(code)}
            >
              <span className="picker__flag" aria-hidden="true">
                {c.flag}
              </span>
              <strong>{t(`country.${code}`)}</strong>
              <span className="picker__currency">{c.label[lang]}</span>
            </button>
          ))}
        </div>

        <button
          className="switch-btn"
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
        >
          {lang === "ar" ? "English" : "عربي"}
        </button>
      </div>
    </div>
  );
}
