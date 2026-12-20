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

export function SettingsProvider({ children }) {
  const [lang, setLang] = useState(() => load("switch-lang", "ar"));
  const [country, setCountry] = useState(() => load("switch-country", "SD"));

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("switch-lang", lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem("switch-country", country);
  }, [country]);

  const t = (key) => TEXT[lang][key] ?? key;
  const money = (amount) =>
    `${new Intl.NumberFormat("en-US").format(amount)} ${COUNTRIES[country].label[lang]}`;

  const priceOf = (product) => product.price[country];

  return (
    <SettingsContext.Provider
      value={{ lang, setLang, country, setCountry, t, money, priceOf }}
    >
      {" "}
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
