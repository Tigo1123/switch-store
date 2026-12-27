// أدوات مشتركة بين api/product.js و api/preview.js
// الملفات داخل مجلد يبدأ بـ _ ليست دوال، ولا تُفتح من الإنترنت
import { createHash } from "node:crypto";
import process from "node:process";

export const SITE = "https://switch-store-drab.vercel.app";

const supabaseUrl = (process.env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

export const PHOTO_BUCKET = `${supabaseUrl}/storage/v1/object/public/product-images/`;

// يرجع المنتج، أو null إذا كان غير موجود أو مخفياً. يرمي خطأ إذا تعطل Supabase
export async function getProduct(id) {
  if (!/^\d{1,9}$/.test(id)) return null;
  if (!supabaseUrl || !supabaseKey) {
    throw new Error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY");
  }

  const query = new URLSearchParams({
    select: "id,name_ar,name_en,description_ar,image",
    id: `eq.${id}`,
    active: "eq.true",
    limit: "1",
  });
  const response = await fetch(`${supabaseUrl}/rest/v1/products?${query}`, {
    headers: { apikey: supabaseKey },
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error(`Supabase answered ${response.status}`);
  const rows = await response.json();
  return rows[0] || null;
}

// بصمة الصورة في العنوان: إذا تغيرت الصورة يتغير العنوان، فيقرأها واتساب من جديد
export function previewPath(product) {
  const stamp = createHash("sha256")
    .update(String(product.image))
    .digest("hex")
    .slice(0, 8);
  return `/preview/${product.id}-${stamp}.jpg`;
}
