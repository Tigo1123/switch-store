import { useEffect, useState } from "react";
import AdminForm from "./AdminForm";
import {
  deleteProduct,
  errorText,
  listProducts,
  removePhoto,
  saveProduct,
} from "./adminApi";
import { isStockEmpty, SECTIONS, sortSizes } from "./products";
import { useSettings } from "./SettingsContext";

// يجعل البحث العربي متسامحاً مع الهمزات والتاء المربوطة
function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

export default function AdminProducts() {
  const { lang, t, money, catName, sizeName } = useSettings();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [section, setSection] = useState("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [editing, setEditing] = useState(null); // null | "new" | صف المنتج

  useEffect(() => {
    let cancelled = false;
    listProducts()
      .then((rows) => !cancelled && setProducts(rows))
      .catch((err) => !cancelled && setError(errorText(err, t)));
    return () => {
      cancelled = true;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const usedElsewhere = (row) =>
    products.some((p) => p.id !== row.id && p.image === row.image);

  async function run(row, action) {
    setBusyId(row.id);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (err) {
      setError(errorText(err, t));
    } finally {
      setBusyId(null);
    }
  }

  function toggle(row, field) {
    run(row, async () => {
      const saved = await saveProduct(row.id, { [field]: !row[field] });
      setProducts((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
    });
  }

  function remove(row) {
    const name = lang === "ar" ? row.name_ar : row.name_en;
    if (!window.confirm(`${t("admin.confirmDelete")}\n\n${name}`)) return;
    run(row, async () => {
      await deleteProduct(row.id);
      setProducts((prev) => prev.filter((p) => p.id !== row.id));
      setNotice(t("admin.deleted"));
      if (!usedElsewhere(row)) await removePhoto(row.image);
    });
  }

  function handleSaved(saved) {
    const old = editing;
    setProducts((prev) =>
      prev.some((p) => p.id === saved.id)
        ? prev.map((p) => (p.id === saved.id ? saved : p))
        : [...prev, saved],
    );
    if (old !== "new" && old.image !== saved.image && !usedElsewhere(old)) {
      removePhoto(old.image);
    }
    setEditing(null);
    setError("");
    setNotice(t("admin.saved"));
    window.scrollTo(0, 0);
  }

  function open(target) {
    setNotice("");
    setError("");
    setEditing(target);
    window.scrollTo(0, 0);
  }

  if (editing) {
    return (
      <AdminForm
        row={editing === "new" ? null : editing}
        defaultSection={section === "all" ? "men" : section}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />
    );
  }

  const query = normalize(search);
  const visible = (products || []).filter(
    (p) =>
      (section === "all" || p.section === section) &&
      (!query ||
        normalize(`${p.name_ar} ${p.name_en}`).includes(query) ||
        String(p.id) === query),
  );

  return (
    <>
      <div className="admin-head">
        <h1 className="admin-title">
          {t("admin.products")} {products && `(${visible.length})`}
        </h1>
        <button
          className="product__btn"
          onClick={() => open("new")}
          disabled={!products}
        >
          + {t("admin.add")}
        </button>
      </div>

      <div className="admin-tools">
        <input
          className="field"
          type="search"
          placeholder={t("admin.search")}
          aria-label={t("admin.search")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="field"
          aria-label={t("admin.section")}
          value={section}
          onChange={(e) => setSection(e.target.value)}
        >
          <option value="all">{t("admin.allSections")}</option>
          {SECTIONS.map((s) => (
            <option key={s} value={s}>
              {t(`sec.${s}`)}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="admin-notice" role="status">
          {notice}
        </p>
      )}
      {!products && !error && <p className="col__status">{t("loading")}</p>}
      {products && visible.length === 0 && (
        <p className="col__status">{t("empty.products")}</p>
      )}

      <ul className="admin-list">
        {visible.map((p) => {
          const busy = busyId !== null;
          const stock = p.stock || {};
          return (
            <li key={p.id} className="admin-item">
              {p.image ? (
                <img
                  className="admin-item__img"
                  src={p.image}
                  alt=""
                  loading="lazy"
                />
              ) : (
                <span className="admin-item__img" />
              )}

              <div className="admin-item__info">
                <strong className="admin-item__name">
                  {lang === "ar" ? p.name_ar : p.name_en}
                </strong>
                <span className="admin-muted">
                  {t(`sec.${p.section}`)} · {catName(p.category)}
                </span>
                <span className="admin-item__price">
                  {money(p.price_sd, "SD")} · {money(p.price_eg, "EG")}
                  {p.discount_percent > 0 && (
                    <bdi> · -{p.discount_percent}%</bdi>
                  )}
                </span>
                <span className="admin-stock">
                  {sortSizes(Object.keys(stock)).map((s) => (
                    <span key={s} className={stock[s] > 0 ? "" : "zero"}>
                      {sizeName(s)}: {stock[s]}
                    </span>
                  ))}
                </span>
                <span className="admin-tags">
                  {!p.active && <em>{t("admin.hidden")}</em>}
                  {p.sold_out && <em>{t("badge.soldout")}</em>}
                  {!p.sold_out && isStockEmpty(stock) && (
                    <em>{t("admin.noStock")}</em>
                  )}
                  {p.is_new && <em className="gold">{t("badge.new")}</em>}
                </span>
              </div>

              <div className="admin-item__actions">
                <button disabled={busy} onClick={() => open(p)}>
                  {t("admin.edit")}
                </button>
                <button disabled={busy} onClick={() => toggle(p, "sold_out")}>
                  {t(p.sold_out ? "admin.markAvailable" : "admin.markSoldOut")}
                </button>
                <button disabled={busy} onClick={() => toggle(p, "active")}>
                  {t(p.active ? "admin.hide" : "admin.show")}
                </button>
                <button
                  className="danger"
                  disabled={busy}
                  onClick={() => remove(p)}
                >
                  {t("admin.delete")}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
