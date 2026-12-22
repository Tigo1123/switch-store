// الرقم بصيغة دولية، من غير + ولا مسافات
// مثال سوداني: 249912345678

export const INSTAGRAM_URL = "https://instagram.com/your_account";

export const COUNTRIES = {
  SD: {
    flag: "🇸🇩",
    currency: "SDG",
    label: { en: "SDG", ar: "ج.س" },
    whatsapp: "249XXXXXXXXX", // رقمك الحقيقي، من غير + ولا مسافات
  },
  EG: {
    flag: "🇪🇬",
    currency: "EGP",
    label: { en: "EGP", ar: "ج.م" },
    whatsapp: "201554288900", // رقم مصر
  },
};

export const FREE_DELIVERY_MIN_ITEMS = 2;

export const DELIVERY = {
  SD: [
    {
      id: "dongola",
      name: { en: "Dongola", ar: "دنقلا" },
      time: { en: "3 days", ar: "3 أيام" },
      by: "company",
      fee: null,
    },
    {
      id: "khartoum",
      name: { en: "Khartoum", ar: "الخرطوم" },
      time: { en: "4 days", ar: "4 أيام" },
      by: "company",
      fee: null,
    },
    {
      id: "portsudan",
      name: { en: "Port Sudan", ar: "بورتسودان" },
      time: { en: "4 days", ar: "4 أيام" },
      by: "company",
      fee: null,
    },
    {
      id: "atbara",
      name: { en: "Atbara", ar: "عطبرة" },
      time: { en: "4 days", ar: "4 أيام" },
      by: "company",
      fee: null,
    },
  ],
  EG: [
    {
      id: "cairo",
      name: { en: "Cairo", ar: "القاهرة" },
      time: { en: "24 hours", ar: "24 ساعة" },
      by: "own",
      fee: 120,
    },
    {
      id: "giza",
      name: { en: "Giza", ar: "الجيزة" },
      time: { en: "24 hours", ar: "24 ساعة" },
      by: "own",
      fee: 120,
    },
    {
      id: "alexandria",
      name: { en: "Alexandria", ar: "الإسكندرية" },
      time: { en: "2 days", ar: "يومان" },
      by: "company",
      fee: null,
    },
  ],
};
