import { DELIVERY, FREE_DELIVERY_MIN_ITEMS } from "./config";

export const OTHER_CITY = "other";

const CUSTOMER_KEY = "switch-customer";

export const emptyCustomer = (country) => ({
  name: "",
  address: "",
  country, // الدولة التي اختيرت المدينة منها
  cityId: "", // رقم مدينة من config.jsx، أو OTHER_CITY، أو فارغ
  otherCity: "",
});

const findCity = (country, id) => DELIVERY[country].find((c) => c.id === id);
const text = (value) => (typeof value === "string" ? value : "");

// البيانات القديمة كانت تحفظ المدينة كنص حر: { name, city, address }
function fromOldCity(country, oldCity) {
  const typed = oldCity.trim();
  if (!typed) return {};
  const matches = (c) =>
    Object.values(c.name).some((n) => n.toLowerCase() === typed.toLowerCase());

  const known = DELIVERY[country].find(matches);
  if (known) return { cityId: known.id };
  // مدينة معروفة لكنها في الدولة الأخرى
  if (Object.values(DELIVERY).flat().some(matches)) return {};
  return { cityId: OTHER_CITY, otherCity: typed };
}

export function loadCustomer(country) {
  const empty = emptyCustomer(country);
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOMER_KEY));
    if (!saved || typeof saved !== "object") return empty;

    const customer = {
      ...empty,
      name: text(saved.name),
      address: text(saved.address),
    };
    if (!("cityId" in saved)) {
      return { ...customer, ...fromOldCity(country, text(saved.city)) };
    }
    if (saved.country !== country) return customer;
    if (saved.cityId === OTHER_CITY) {
      customer.cityId = OTHER_CITY;
      customer.otherCity = text(saved.otherCity);
    } else if (findCity(country, saved.cityId)) {
      customer.cityId = saved.cityId;
    }
    return customer;
  } catch {
    return empty;
  }
}

export function saveCustomer(customer) {
  try {
    localStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
  } catch {
    /* storage not available */
  }
}

// status: "free" مجاني | "fee" رسوم معروفة | "confirm" يُحدد عبر واتساب | "choose" لم تُختر مدينة
export function getDelivery(customer, pieces) {
  const city = findCity(customer.country, customer.cityId);
  let status = "confirm";
  if (pieces >= FREE_DELIVERY_MIN_ITEMS) status = "free";
  else if (!customer.cityId) status = "choose";
  else if (city && city.fee != null) status = "fee";

  return {
    status,
    fee: status === "fee" ? city.fee : 0,
    feeKnown: status === "free" || status === "fee",
    cityName: city ? city.name : null,
    time: city ? city.time : null,
    oneMoreForFree: pieces === FREE_DELIVERY_MIN_ITEMS - 1,
  };
}
