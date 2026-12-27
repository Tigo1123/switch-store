import { COUNTRIES } from "./config";
import { createContext, useContext, useEffect, useState } from "react";
import { TEXT } from "./translations";

const SettingsContext = createContext(null);

function load(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* storage not available */
  }
}

export function SettingsProvider({ children }) {
  const [lang, setLang] = useState(() => load("switch-lang", "ar"));
  const [country, setCountryState] = useState(() =>
    load("switch-country", "SD"),
  );
  // "switch-country" يُحفظ حتى بدون اختيار، لذلك نحفظ الاختيار الحقيقي وحده
  const [countryChosen, setCountryChosen] = useState(
    () => load("switch-country-chosen", "") === "yes",
  );

  function setCountry(next) {
    setCountryState(next);
    setCountryChosen(true);
    save("switch-country-chosen", "yes");
  }

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    save("switch-lang", lang);
  }, [lang]);

  useEffect(() => {
    save("switch-country", country);
  }, [country]);

  const t = (key) => TEXT[lang][key] ?? key;
  const money = (amount, inCountry = country) =>
    `${new Intl.NumberFormat("en-US").format(amount)} ${COUNTRIES[inCountry].label[lang]}`;

  const fullPriceOf = (product) => product.price[country];
  const priceOf = (product) =>
    product.discount > 0
      ? Math.round((product.price[country] * (100 - product.discount)) / 100)
      : product.price[country];

  // إذا لم توجد ترجمة للفئة نعرض اسمها كما هو
  const catName = (category) => TEXT[lang][`cat.${category}`] ?? category;
  // الرمزان الخفيان يمنعان انعكاس مقاس مثل 2-3 داخل نص عربي (وفي رسالة واتساب)
  const sizeName = (size) =>
    size === "ONE" ? t("size.one") : `\u2066${size}\u2069`;

  return (
    <SettingsContext.Provider
      value={{
        lang,
        setLang,
        country,
        setCountry,
        countryChosen,
        t,
        money,
        priceOf,
        fullPriceOf,
        catName,
        sizeName,
      }}
    >
      {" "}
      {children}
    </SettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings() {
  return useContext(SettingsContext);
}
