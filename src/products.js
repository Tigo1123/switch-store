export const SIZES = ["M", "L", "XL", "XXL"];

export const PRODUCTS = [
  {
    id: 1,
    badge: "new", // شارة "جديد"

    category: "Sweatshirts",
    price: { SD: 60000, EG: 1800 }, // منتج 1: سويتشيرت
    image: "/images/black-quarter-zip.jpg",
    name: { en: "Quarter-Zip Sweatshirt", ar: "سويتشيرت بسحّاب نصفي" },
    description: {
      en: "Soft black sweatshirt with a quarter-zip collar and ribbed cuffs. Easy everyday layering.",
      ar: "سويتشيرت أسود ناعم بياقة بسحّاب نصفي وأساور مضلّعة. مناسب للارتداء اليومي.",
    },
  },
  {
    id: 2,
    category: "Outerwear",
    price: { SD: 120000, EG: 3500 }, // منتج 2: جاكيت عنابي
    image: "/images/burgundy-leather-jacket.jpg",
    name: { en: "Burgundy Leather Jacket", ar: "جاكيت جلد عنابي" },
    description: {
      en: "Bomber-style jacket in deep burgundy with a front zip, side pockets and elastic cuffs.",
      ar: "جاكيت بومبر بلون عنابي غامق، بسحّاب أمامي وجيوب جانبية وأساور مطاطية.",
    },
  },
  {
    id: 3,
    category: "Outerwear",
    badge: "new", // شارة "جديد"

    price: { SD: 120000, EG: 3500 }, // منتج 3: جاكيت أسود
    image: "/images/black-leather-jacket.jpg",
    name: { en: "Black Leather Jacket", ar: "جاكيت جلد أسود" },
    description: {
      en: "Classic black bomber-style jacket with a collar, front zip and elastic cuffs.",
      ar: "جاكيت بومبر أسود كلاسيكي بياقة وسحّاب أمامي وأساور مطاطية.",
    },
  },
  {
    id: 4,
    category: "Outerwear",
    soldOut: true, // شارة "نفد المخزون"

    price: { SD: 120000, EG: 3500 }, // منتج 4: جاكيت بني
    image: "/images/tan-leather-jacket.jpg",
    name: { en: "Tan Leather Jacket", ar: "جاكيت جلد بني فاتح" },
    description: {
      en: "Warm tan bomber-style jacket with a collar, front zip and elastic cuffs.",
      ar: "جاكيت بومبر بلون بني دافئ بياقة وسحّاب أمامي وأساور مطاطية.",
    },
  },
  {
    id: 5,
    category: "Hoodies",
    soldOut: true, // شارة "نفد المخزون"

    price: { SD: 70000, EG: 2000 }, // منتج 5: هودي
    image: "/images/beige-zip-hoodie.jpg",
    name: { en: "Zip Hoodie", ar: "هودي بسحّاب" },
    description: {
      en: "Beige zip-up hoodie with drawstrings, front pockets and ribbed cuffs.",
      ar: "هودي بيج بسحّاب وغطاء رأس وجيوب أمامية وأساور مضلّعة.",
    },
  },
  {
    id: 6,
    category: "Outerwear",
    badge: "new", // شارة "جديد"

    price: { SD: 95000, EG: 2700 }, // منتج 6: جاكيت رياضي
    image: "/images/cream-track-jacket.jpg",
    name: { en: "Track Jacket", ar: "جاكيت رياضي" },
    description: {
      en: "Cream track jacket with a black collar and patterned side panels.",
      ar: "جاكيت رياضي كريمي بياقة سوداء وأشرطة جانبية منقوشة.",
    },
  },
];
