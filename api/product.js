// يخدم /product/:id: نفس صفحة React، لكن بعنوان وصورة المنتج داخل HTML.
// واتساب وفيسبوك لا يشغّلان JavaScript، فيقرآن هذه الوسوم فقط.
import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { getProduct, previewPath, SITE } from "./_share/product.js";

const PAGE = path.join(process.cwd(), "dist", "index.html");

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escapeHtml = (text) => text.replace(/[&<>"']/g, (c) => ESCAPES[c]);

function clean(text, max) {
  const chars = [...String(text ?? "").replace(/\s+/g, " ").trim()];
  return chars.length > max
    ? `${chars.slice(0, max - 1).join("").trim()}…`
    : chars.join("");
}

function productTags(product) {
  const name = clean(product.name_ar || product.name_en, 100);
  const title = `${name} | سويتش`;
  const description =
    clean(product.description_ar, 200) || "اطلب مباشرة عبر واتساب.";
  const image = SITE + previewPath(product);

  const meta = [
    ["name", "description", description],
    ["property", "og:type", "website"],
    ["property", "og:site_name", "Switch"],
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["property", "og:url", `${SITE}/product/${product.id}`],
    ["property", "og:image", image],
    ["property", "og:image:type", "image/jpeg"],
    ["property", "og:image:width", "1200"],
    ["property", "og:image:height", "630"],
    ["property", "og:image:alt", title],
    ["name", "twitter:card", "summary_large_image"],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
    ["name", "twitter:image", image],
    ["name", "twitter:image:alt", title],
  ].map(
    ([kind, key, value]) =>
      `<meta ${kind}="${key}" content="${escapeHtml(value)}" />`,
  );
  return [`<title>${escapeHtml(title)}</title>`, ...meta].join("\n    ");
}

export function withProductTags(html, product) {
  const page = html.replace(
    /\s*<meta\s+(?:name|property)="(?:description|og:[^"]*|twitter:[^"]*)"[^>]*>/g,
    "",
  );
  // دالة وليس نصاً: حتى لا يُفهم $ في اسم المنتج كرمز خاص
  return page.replace(/<title>[^<]*<\/title>/, () => productTags(product));
}

export default async function handler(req, res) {
  let html = await readFile(PAGE, "utf8");
  let cache = "public, max-age=0, s-maxage=300";

  try {
    const product = await getProduct(String(req.query.id ?? ""));
    if (product) html = withProductTags(html, product);
  } catch (err) {
    // الصفحة أهم من المعاينة: نرسلها كما هي، ولا نحفظها
    console.error("Product preview failed:", err);
    cache = "no-store";
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", cache);
  res.end(html);
}
