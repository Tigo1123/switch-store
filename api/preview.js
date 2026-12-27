// صورة المعاينة /preview/<id>-<بصمة>.jpg: صورة المنتج كاملة + شعار سويتش
import { Buffer } from "node:buffer";
import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import sharp from "sharp";
import { getProduct, PHOTO_BUCKET } from "./_share/product.js";

const WIDTH = 1200;
const HEIGHT = 630;
const PHOTO_SIDE = 600; // النصف الأيسر للصورة، والأيمن للشعار
const MAX_PHOTO_BYTES = 6 * 1024 * 1024;
const MAX_PREVIEW_BYTES = 290 * 1024;

const root = process.cwd();
const IMAGES = path.join(root, "public", "images");

// الصور من مكانين فقط: public/images أو مخزن product-images
async function loadPhoto(image) {
  const local = /^\/images\/([\w-]+\.(?:jpe?g|png|webp))$/i.exec(image || "");
  if (local) return readFile(path.join(IMAGES, local[1]));

  // new URL يحل ../ قبل المقارنة، فلا يمكن الخروج من المخزن
  const url = new URL(image);
  if (!url.href.startsWith(PHOTO_BUCKET) || /%2f|%5c/i.test(url.pathname)) {
    throw new Error("The photo is not from an allowed place");
  }
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`Photo answered ${response.status}`);
  if (Number(response.headers.get("content-length")) > MAX_PHOTO_BYTES) {
    throw new Error("The photo is too large");
  }
  return Buffer.from(await response.arrayBuffer());
}

async function drawPreview(image) {
  const photo = await sharp(await loadPhoto(image))
    .rotate() // يحترم اتجاه صور الهاتف
    .resize(PHOTO_SIDE, HEIGHT, { fit: "contain", background: "#0a0a0a" })
    .flatten({ background: "#0a0a0a" })
    .toBuffer();
  const brand = path.join(root, "api", "_share", "brand.png");

  const canvas = await sharp({
    create: { width: WIDTH, height: HEIGHT, channels: 3, background: "#0a0a0a" },
  })
    .composite([
      { input: photo, left: 0, top: 0 },
      { input: brand, left: PHOTO_SIDE, top: 0 },
    ])
    .png()
    .toBuffer();

  for (const quality of [84, 74, 60, 45]) {
    const jpeg = await sharp(canvas).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (jpeg.length <= MAX_PREVIEW_BYTES) return jpeg;
  }
  throw new Error("The preview is too large");
}

export default async function handler(req, res) {
  let jpeg;
  let cache = "public, max-age=300, s-maxage=300";

  try {
    const [, id] = /^(\d{1,9})-[0-9a-f]{8}\.jpg$/.exec(req.query.file) || [];
    const product = id ? await getProduct(id) : null;
    if (product) jpeg = await drawPreview(product.image);
  } catch (err) {
    console.error("Preview image failed:", err);
    cache = "no-store";
  }

  // منتج غير موجود أو خطأ: صورة الصفحة الرئيسية
  jpeg ??= await readFile(path.join(IMAGES, "og-image.jpg"));

  res.statusCode = 200;
  res.setHeader("Content-Type", "image/jpeg");
  res.setHeader("Content-Length", jpeg.length);
  res.setHeader("Cache-Control", cache);
  res.end(jpeg);
}
