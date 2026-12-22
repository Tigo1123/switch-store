import { useState } from "react";
import { useSettings } from "./SettingsContext";
import { DELIVERY } from "./config";

// أرقام مؤقتة: قس قطعك الحقيقية وعدّلها
const SIZE_TABLE = [
  { size: "M", chest: 56, length: 68, sleeve: 62 },
  { size: "L", chest: 58, length: 70, sleeve: 63 },
  { size: "XL", chest: 60, length: 72, sleeve: 64 },
  { size: "XXL", chest: 62, length: 74, sleeve: 65 },
];

const TABS = ["size", "delivery", "payment", "returns"];

export default function Info() {
  const { t, lang, country, money } = useSettings();
  const [tab, setTab] = useState("size");

  return (
    <section className="info" id="info">
      <div className="collection__head">
        <span className="eyebrow">{t("info.eyebrow")}</span>
        <h2 className="philosophy__title">{t("info.title")}</h2>
        <span className="gold-line" />
      </div>

      <div className="filters">
        {TABS.map((id) => (
          <button
            key={id}
            className={`filter ${tab === id ? "active" : ""}`}
            onClick={() => setTab(id)}
          >
            {t(`info.tab.${id}`)}
          </button>
        ))}
      </div>

      <div className="info__panel">
        {tab === "size" && (
          <>
            <p className="philosophy__desc">{t("size.intro")}</p>
            <div className="table-wrap">
              <table className="size-table">
                <thead>
                  <tr>
                    <th>{t("size.col.size")}</th>
                    <th>{t("size.col.chest")}</th>
                    <th>{t("size.col.length")}</th>
                    <th>{t("size.col.sleeve")}</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_TABLE.map((row) => (
                    <tr key={row.size}>
                      <td>{row.size}</td>
                      <td>{row.chest}</td>
                      <td>{row.length}</td>
                      <td>{row.sleeve}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === "delivery" && (
          <>
            <h3 className="info__sub">
              {t("delivery.to")} {t(`country.${country}`)}
            </h3>
            <p className="philosophy__desc">
              {t(country === "SD" ? "delivery.sd.note" : "delivery.eg.note")}
            </p>

            <div className="table-wrap">
              <table className="size-table">
                <thead>
                  <tr>
                    <th>{t("delivery.col.city")}</th>
                    <th>{t("delivery.col.time")}</th>
                    <th>{t("delivery.col.by")}</th>
                    <th>{t("delivery.col.cost")}</th>
                  </tr>
                </thead>
                <tbody>
                  {DELIVERY[country].map((c) => (
                    <tr key={c.id}>
                      <td>{c.name[lang]}</td>
                      <td>{c.time[lang]}</td>
                      <td>{t(`delivery.${c.by}`)}</td>
                      <td>{c.fee ? money(c.fee) : t("delivery.tbc")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="philosophy__desc">{t("delivery.freeNote")}</p>
          </>
        )}

        {tab === "payment" && (
          <p className="philosophy__desc">{t(`pay.${country}`)}</p>
        )}

        {tab === "returns" && (
          <>
            <h3 className="info__sub">{t("returns.title")}</h3>
            <p className="philosophy__desc">{t("returns.text")}</p>
          </>
        )}
      </div>
    </section>
  );
}
