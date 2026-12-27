export const SIZES = ["M", "L", "XL", "XXL"];

// الأقسام الأربعة، بنفس القيم المسموحة في قاعدة البيانات
export const SECTIONS = ["men", "women", "kids", "makeup"];

// الفئات المقترحة لكل قسم. اسم كل فئة موجود في translations.js باسم cat.X
export const CATEGORIES = {
  men: [
    "Sweatshirts",
    "Hoodies",
    "Outerwear",
    "Shirts",
    "TShirts",
    "Pants",
    "Shoes",
    "Accessories",
  ],
  women: [
    "Dresses",
    "Abayas",
    "Tops",
    "Skirts",
    "Pants",
    "Sweatshirts",
    "Hoodies",
    "Outerwear",
    "Shoes",
    "Bags",
    "Accessories",
  ],
  kids: [
    "Sets",
    "TShirts",
    "Pants",
    "Dresses",
    "Sweatshirts",
    "Hoodies",
    "Outerwear",
    "Shoes",
    "Accessories",
  ],
  makeup: ["Face", "Eyes", "Lips", "Skincare", "Perfume", "Tools"],
};

const SIZE_ORDER = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "2XL",
  "XXXL",
  "3XL",
  "4XL",
  "5XL",
];

// قاعدة البيانات لا تحفظ ترتيب المقاسات، فنرتبها هنا: حروف ثم أرقام ثم الباقي
export function sortSizes(sizes) {
  const rank = (size) => {
    const known = SIZE_ORDER.indexOf(size);
    if (known >= 0) return known;
    const number = parseFloat(size);
    return Number.isNaN(number) ? 10000 : 100 + number;
  };
  return [...sizes].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

// كل الكميات صفر (أو لا توجد مقاسات)
export function isStockEmpty(stock) {
  return Object.values(stock || {}).every((n) => !(Number(n) > 0));
}

// الاسم الثابت للون، نحفظه في السلة
export const colorKey = (color) => color.en || color.ar;

// يحوّل صفاً من قاعدة البيانات إلى الشكل الذي تستعمله مكونات الموقع
export function fromRow(row) {
  const stock = {};
  for (const size of Object.keys(row.stock || {})) {
    stock[size] = Math.max(0, Math.floor(Number(row.stock[size]) || 0));
  }
  return {
    id: row.id,
    name: { ar: row.name_ar, en: row.name_en },
    description: { ar: row.description_ar, en: row.description_en },
    quality: { ar: row.quality_ar, en: row.quality_en },
    category: row.category,
    section: row.section,
    price: { SD: Number(row.price_sd), EG: Number(row.price_eg) },
    discount: Number(row.discount_percent) || 0,
    image: row.image,
    colors: row.colors || [],
    stock,
    sizes: sortSizes(Object.keys(stock)),
    badge: row.is_new ? "new" : undefined,
    soldOut: Boolean(row.sold_out) || isStockEmpty(stock),
  };
}
