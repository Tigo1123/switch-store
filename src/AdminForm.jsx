import { useEffect, useRef, useState } from "react";
import {
  errorText,
  PHOTO_TYPES,
  removePhoto,
  resizePhoto,
  saveProduct,
  uploadPhoto,
} from "./adminApi";
import { CATEGORIES, SECTIONS, SIZES, sortSizes } from "./products";
import { useSettings } from "./SettingsContext";

const TEXT_FIELDS = [
  ["name", "input"],
  ["description", "textarea"],
  ["quality", "input"],
];
const SWITCHES = ["active", "sold_out", "is_new"];

const range = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => String(from + i));

function presetSizes(preset, section) {
  if (preset === "clothes") return ["S", ...SIZES];
  if (preset === "shoes") {
    return section === "women" ? range(36, 41) : range(40, 45);
  }
  if (preset === "kids") return ["2-3", "4-5", "6-7", "8-9", "10-11", "12-13"];
  return ["ONE"];
}

// يقبل الأرقام العربية ٠-٩ أيضاً. الحقل الفارغ أو السالب يرجع NaN
function toNumber(text) {
  const clean = String(text)
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace("٫", ".")
    .replace(/[,٬\s]/g, "");
  return /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : NaN;
}

function startValues(row, defaultSection) {
  const section = row?.section ?? defaultSection;
  const values = {
    section,
    category: row?.category ?? CATEGORIES[section][0],
    price_sd: String(row?.price_sd ?? ""),
    price_eg: String(row?.price_eg ?? ""),
    discount_percent: String(row?.discount_percent ?? 0),
    active: row?.active ?? true,
    sold_out: row?.sold_out ?? false,
    is_new: row?.is_new ?? !row,
  };
  for (const [name] of TEXT_FIELDS) {
    values[`${name}_ar`] = row?.[`${name}_ar`] ?? "";
    values[`${name}_en`] = row?.[`${name}_en`] ?? "";
  }
  return values;
}

export default function AdminForm({ row, defaultSection, onSaved, onCancel }) {
  const { t, catName, sizeName } = useSettings();
  const nextId = useRef(1000);
  const savingNow = useRef(false); // يمنع الحفظ مرتين عند النقر المزدوج
  const [values, setValues] = useState(() => startValues(row, defaultSection));
  const [sizes, setSizes] = useState(() =>
    sortSizes(Object.keys(row?.stock || {})).map((size, i) => ({
      id: i,
      size,
      qty: String(row.stock[size]),
    })),
  );
  const [colors, setColors] = useState(() =>
    (row?.colors || []).map((c, i) => ({
      id: i,
      ar: c.ar || "",
      en: c.en || "",
      hex: c.hex || "#000000",
    })),
  );
  const [photo, setPhoto] = useState(null); // { blob, url } لصورة جديدة
  const [photoBusy, setPhotoBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  const set = (field, value) =>
    setValues((prev) => ({ ...prev, [field]: value }));
  const updateRow = (setter, id, change) =>
    setter((prev) => prev.map((r) => (r.id === id ? { ...r, ...change } : r)));
  const removeRow = (setter, id) =>
    setter((prev) => prev.filter((r) => r.id !== id));

  function changeSection(section) {
    setValues((prev) => ({
      ...prev,
      section,
      category: CATEGORIES[section].includes(prev.category)
        ? prev.category
        : CATEGORIES[section][0],
    }));
  }

  function applyPreset(preset) {
    const wanted = presetSizes(preset, values.section);
    const losing = sizes.some(
      (s) => !wanted.includes(s.size) && toNumber(s.qty) > 0,
    );
    if (losing && !window.confirm(t("admin.confirmPreset"))) return;
    setSizes(
      wanted.map((size) => ({
        id: nextId.current++,
        size,
        qty: sizes.find((s) => s.size === size)?.qty ?? "0",
      })),
    );
  }

  async function choosePhoto(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setPhotoBusy(true);
    setError("");
    try {
      const blob = await resizePhoto(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch (err) {
      setError(errorText(err, t));
    } finally {
      setPhotoBusy(false);
    }
  }

  // يرجع { payload } أو { problem: مفتاح رسالة }
  function validate() {
    const payload = {
      section: values.section,
      category: values.category,
      active: values.active,
      sold_out: values.sold_out,
      is_new: values.is_new,
    };
    for (const [name] of TEXT_FIELDS) {
      payload[`${name}_ar`] = values[`${name}_ar`].trim();
      payload[`${name}_en`] = values[`${name}_en`].trim();
    }
    if (!payload.name_ar || !payload.name_en) return { problem: "admin.v.name" };

    payload.price_sd = toNumber(values.price_sd);
    payload.price_eg = toNumber(values.price_eg);
    if (!(payload.price_sd > 0) || !(payload.price_eg > 0)) {
      return { problem: "admin.v.price" };
    }

    const discount = toNumber(values.discount_percent || "0");
    if (!Number.isInteger(discount) || discount < 0 || discount > 90) {
      return { problem: "admin.v.discount" };
    }
    payload.discount_percent = discount;

    const stock = {};
    for (const s of sizes) {
      const size = s.size.trim().toUpperCase();
      const qty = toNumber(s.qty);
      if (!size || size in stock) return { problem: "admin.v.size" };
      if (!Number.isInteger(qty) || qty < 0) return { problem: "admin.v.qty" };
      stock[size] = qty;
    }
    if (sizes.length === 0) return { problem: "admin.v.noSizes" };
    payload.stock = stock;

    payload.colors = colors.map((c) => ({
      ar: c.ar.trim(),
      en: c.en.trim(),
      hex: c.hex,
    }));
    const names = payload.colors.map((c) => c.en.toLowerCase());
    if (
      payload.colors.some((c) => !c.ar || !c.en) ||
      new Set(names).size !== names.length
    ) {
      return { problem: "admin.v.color" };
    }

    if (!photo && !row?.image) return { problem: "admin.v.photo" };
    return { payload };
  }

  async function submit(e) {
    e.preventDefault();
    if (savingNow.current) return;
    const { payload, problem } = validate();
    if (problem) {
      setError(t(problem));
      return;
    }

    savingNow.current = true;
    setSaving(true);
    setError("");
    let uploaded = "";
    try {
      if (photo) uploaded = await uploadPhoto(photo.blob);
      const saved = await saveProduct(row?.id, {
        ...payload,
        image: uploaded || row.image,
      });
      onSaved(saved);
    } catch (err) {
      setError(errorText(err, t));
      setSaving(false);
      savingNow.current = false;
      // رفضت القاعدة الحفظ (الخطأ له رمز)، فلا نترك صورة بلا صاحب.
      // إذا انقطع الإنترنت فقط، ربما حُفظ المنتج فعلاً، فلا نحذف صورته.
      if (uploaded && err.code) removePhoto(uploaded);
    }
  }

  const categories = CATEGORIES[values.section].includes(values.category)
    ? CATEGORIES[values.section]
    : [values.category, ...CATEGORIES[values.section]];
  const image = photo?.url || row?.image;

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <div className="admin-head">
        <h1 className="admin-title">
          {t(row ? "admin.editTitle" : "admin.addTitle")}
        </h1>
      </div>

      <fieldset className="admin-group">
        <legend>{t("admin.photo")}</legend>
        <div className="admin-photo">
          {image ? <img src={image} alt="" /> : <span />}
          <label className="admin-small admin-photo__btn">
            {t(photoBusy ? "admin.wait" : "admin.choosePhoto")}
            <input
              type="file"
              accept={PHOTO_TYPES.join(",")}
              onChange={choosePhoto}
              disabled={photoBusy || saving}
            />
          </label>
        </div>
        <p className="admin-muted">{t("admin.photoHint")}</p>
      </fieldset>

      <fieldset className="admin-group">
        <legend>{t("admin.texts")}</legend>
        <div className="admin-grid">
          {TEXT_FIELDS.flatMap(([name, Tag]) =>
            ["ar", "en"].map((l) => (
              <label key={`${name}_${l}`} className="admin-field">
                <span>{t(`admin.${name}_${l}`)}</span>
                <Tag
                  className="field"
                  dir={l === "ar" ? "rtl" : "ltr"}
                  rows={Tag === "textarea" ? 3 : undefined}
                  value={values[`${name}_${l}`]}
                  onChange={(e) => set(`${name}_${l}`, e.target.value)}
                />
              </label>
            )),
          )}
        </div>
      </fieldset>

      <fieldset className="admin-group">
        <legend>{t("admin.sectionPrice")}</legend>
        <div className="admin-grid">
          <label className="admin-field">
            <span>{t("admin.section")}</span>
            <select
              className="field"
              value={values.section}
              onChange={(e) => changeSection(e.target.value)}
            >
              {SECTIONS.map((s) => (
                <option key={s} value={s}>
                  {t(`sec.${s}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-field">
            <span>{t("admin.category")}</span>
            <select
              className="field"
              value={values.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {catName(c)}
                </option>
              ))}
            </select>
          </label>
          {["price_sd", "price_eg", "discount_percent"].map((name) => (
            <label key={name} className="admin-field">
              <span>{t(`admin.${name}`)}</span>
              <input
                className="field"
                inputMode="decimal"
                dir="ltr"
                value={values[name]}
                onChange={(e) => set(name, e.target.value)}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="admin-group">
        <legend>{t("admin.sizes")}</legend>
        <div className="admin-row">
          {["clothes", "shoes", "kids", "one"].map((preset) => (
            <button
              key={preset}
              type="button"
              className="admin-small"
              onClick={() => applyPreset(preset)}
            >
              {t(`admin.preset.${preset}`)}
            </button>
          ))}
        </div>
        {sizes.map((s) => (
          <div key={s.id} className="admin-row admin-row--fields">
            <input
              className="field"
              dir="ltr"
              placeholder={t("cart.size")}
              aria-label={t("cart.size")}
              title={sizeName(s.size)}
              value={s.size}
              onChange={(e) =>
                updateRow(setSizes, s.id, { size: e.target.value })
              }
            />
            <input
              className="field"
              dir="ltr"
              inputMode="numeric"
              placeholder={t("admin.qty")}
              aria-label={`${t("admin.qty")} ${s.size}`}
              value={s.qty}
              onChange={(e) =>
                updateRow(setSizes, s.id, { qty: e.target.value })
              }
            />
            <button
              type="button"
              className="admin-x"
              aria-label={`${t("cart.remove")} ${s.size}`}
              onClick={() => removeRow(setSizes, s.id)}
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          className="admin-small"
          onClick={() =>
            setSizes([...sizes, { id: nextId.current++, size: "", qty: "0" }])
          }
        >
          + {t("admin.addSize")}
        </button>
      </fieldset>

      <fieldset className="admin-group">
        <legend>{t("admin.colors")}</legend>
        {colors.map((c) => (
          <div key={c.id} className="admin-row admin-row--fields">
            <input
              type="color"
              className="admin-color"
              aria-label={t("cart.color")}
              value={c.hex}
              onChange={(e) =>
                updateRow(setColors, c.id, { hex: e.target.value })
              }
            />
            {["ar", "en"].map((l) => (
              <input
                key={l}
                className="field"
                dir={l === "ar" ? "rtl" : "ltr"}
                placeholder={t(`admin.color_${l}`)}
                aria-label={t(`admin.color_${l}`)}
                value={c[l]}
                onChange={(e) =>
                  updateRow(setColors, c.id, { [l]: e.target.value })
                }
              />
            ))}
            <button
              type="button"
              className="admin-x"
              aria-label={`${t("cart.remove")} ${c.en}`}
              onClick={() => removeRow(setColors, c.id)}
            >
              ✕
            </button>
          </div>
        ))}
        <button
          type="button"
          className="admin-small"
          onClick={() =>
            setColors([
              ...colors,
              { id: nextId.current++, ar: "", en: "", hex: "#000000" },
            ])
          }
        >
          + {t("admin.addColor")}
        </button>
      </fieldset>

      <fieldset className="admin-group">
        <legend>{t("admin.status")}</legend>
        {SWITCHES.map((name) => (
          <label key={name} className="admin-switch">
            <input
              type="checkbox"
              role="switch"
              checked={values[name]}
              onChange={(e) => set(name, e.target.checked)}
            />
            <span>{t(`admin.${name}`)}</span>
          </label>
        ))}
      </fieldset>

      <div className="admin-save">
        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}
        <div className="admin-row">
          <button className="product__btn" disabled={saving || photoBusy}>
            {t(saving ? "admin.wait" : "admin.save")}
          </button>
          <button
            type="button"
            className="product__btn product__btn--ghost"
            onClick={onCancel}
            disabled={saving}
          >
            {t("admin.cancel")}
          </button>
        </div>
      </div>
    </form>
  );
}
