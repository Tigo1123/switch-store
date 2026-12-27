import { supabase } from "./supabase";

const BUCKET = "product-images";
const BUCKET_PATH = `/storage/v1/object/public/${BUCKET}/`;
const MAX_SIDE = 1400;
const MAX_BYTES = 5 * 1024 * 1024;

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

// خطأ رسالته مفتاح في translations.js
export class AdminError extends Error {}

export function errorText(err, t) {
  console.error(err);
  if (err instanceof AdminError) return t(err.message);
  // انتهت صلاحية الدخول
  if (err?.code === "PGRST301" || err?.code === "PGRST303") {
    return t("admin.err.session");
  }
  // PGRST116: لم يرجع أي صف. 42501: قاعدة البيانات رفضت الكتابة
  if (err?.code === "PGRST116" || err?.code === "42501") {
    return `${t("admin.err.denied")} (${err.message})`;
  }
  return `${t("admin.err.generic")} (${err?.message || "?"})`;
}

export async function listProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("id");
  if (error) throw error;
  return data;
}

// select().single() بعد كل كتابة: إذا مُنعت الكتابة يظهر خطأ بدل نجاح كاذب
export async function saveProduct(id, values) {
  const table = supabase.from("products");
  const query = id ? table.update(values).eq("id", id) : table.insert(values);
  const { data, error } = await query.select().single();
  if (error) throw error;
  return data;
}

export async function deleteProduct(id) {
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
}

// يصغّر الصورة حتى 1400 بكسل ويحوّلها إلى JPEG
export async function resizePhoto(file) {
  if (!PHOTO_TYPES.includes(file.type)) {
    throw new AdminError("admin.err.photoType");
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new AdminError("admin.err.photoRead");
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.86),
  );
  if (!blob) throw new AdminError("admin.err.photoRead");
  if (blob.size > MAX_BYTES) throw new AdminError("admin.err.photoSize");
  return blob;
}

export async function uploadPhoto(blob) {
  const random = Math.random().toString(36).slice(2, 10);
  const path = `${Date.now()}-${random}.jpg`;
  const bucket = supabase.storage.from(BUCKET);
  const { error } = await bucket.upload(path, blob, {
    contentType: "image/jpeg",
    cacheControl: "31536000",
  });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}

// تنظيف فقط: يحذف صور المخزن (وليس /images/ القديمة)، وفشله لا يوقف العمل
export async function removePhoto(url) {
  const start = (url || "").indexOf(BUCKET_PATH);
  if (start < 0) return;
  try {
    const path = decodeURIComponent(url.slice(start + BUCKET_PATH.length));
    const { error } = await supabase.storage.from(BUCKET).remove([path]);
    if (error) throw error;
  } catch (err) {
    console.error("Could not delete the photo:", err);
  }
}
