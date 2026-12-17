import { Language } from "@/lib/translations";

export interface PickupPoint {
  id: string;
  name: string;
  nameEn?: string;
  nameRu?: string;
  regionId: string;
  regionName: string;
  district: string;
  districtEn?: string;
  districtRu?: string;
  address: string;
  addressEn?: string;
  addressRu?: string;
  lat: number;
  lng: number;
  workingHours: string;
  workingHoursEn?: string;
  workingHoursRu?: string;
  phone: string;
  services: string[];
  sellerTypes: "pickup" | "home" | "both";
  rating: number;
  is247?: boolean;
}

export interface TrackedOrder {
  orderId: string;
  trackingNumber: string;
  status: "preparing" | "shipped" | "out_for_delivery" | "delivered";
  statusStep: number; // 0, 1, 2, 3
  originCity: string;
  destinationCity: string;
  destinationAddress: string;
  customerName: string;
  estimatedDelivery: string;
  estimatedDeliveryEn?: string;
  estimatedDeliveryRu?: string;
  courierName: string;
  courierPhone: string;
  items: string[];
  totalCostUZS: number;
  lastUpdated: string;
  currentLat: number;
  currentLng: number;
}

export const UZBEKISTAN_BOUNDS: [[number, number], [number, number]] = [
  [37.0, 55.9],
  [45.6, 73.2]
];

export const UZBEKISTAN_MAP_CENTER = {
  lat: 41.311081,
  lng: 69.240562,
  zoom: 6.5
};

export const regionTranslations: Record<string, { en: string; ru: string }> = {
  "Toshkent shahri": { en: "Tashkent City", ru: "г. Ташкент" },
  "Toshkent viloyati": { en: "Tashkent Region", ru: "Ташкентская область" },
  "Andijon": { en: "Andijan", ru: "Андижан" },
  "Namangan": { en: "Namangan", ru: "Наманган" },
  "Farg'ona": { en: "Fergana", ru: "Фергана" },
  "Samarqand": { en: "Samarkand", ru: "Самарканд" },
  "Buxoro": { en: "Bukhara", ru: "Бухара" },
  "Navoiy": { en: "Navoiy", ru: "Навои" },
  "Qashqadaryo": { en: "Kashkadarya", ru: "Кашкадарья" },
  "Surxondaryo": { en: "Surkhandarya", ru: "Сурхандарья" },
  "Jizzax": { en: "Jizzakh", ru: "Джизак" },
  "Sirdaryo": { en: "Syrdarya", ru: "Сырдарья" },
  "Xorazm": { en: "Khorezm", ru: "Хорезм" },
  "Qoraqalpog'iston Respublikasi": { en: "Republic of Karakalpakstan", ru: "Республика Каракалпакстан" }
};

export function getLocalizedRegionName(name: string, lang: Language): string {
  if (lang === "uz") return name;
  const found = regionTranslations[name];
  if (found && found[lang]) return found[lang];
  return name;
}

export const pickupPoints: PickupPoint[] = [
  // Toshkent shahri
  {
    id: "tashkent-yunusobod",
    name: "PC Builder Central Hub (Yunusobod)",
    nameEn: "PC Builder Central Hub (Yunusabad)",
    nameRu: "Центральный хаб PC Builder (Юнусабад)",
    regionId: "tashkent-city",
    regionName: "Toshkent shahri",
    district: "Yunusobod tumani",
    districtEn: "Yunusabad District",
    districtRu: "Юнусабадский район",
    address: "Amir Temur shoh ko'chasi, 108-uy (Mega Planet qarshisida)",
    addressEn: "Amir Temur Ave, 108 (Opposite Mega Planet)",
    addressRu: "проспект Амира Темура, 108 (напротив Mega Planet)",
    lat: 41.3644,
    lng: 69.2882,
    workingHours: "09:00 - 21:00 (Dam olish kunlarisiz)",
    workingHoursEn: "09:00 - 21:00 (7 days a week)",
    workingHoursRu: "09:00 - 21:00 (Без выходных)",
    phone: "+998 71 200 77 88",
    services: ["BTS Express", "Fargo Courier", "Yandex Go Delivery", "PC Builder Direct", "UzPochta"],
    sellerTypes: "both",
    rating: 4.9,
    is247: true
  },
  {
    id: "tashkent-chilonzor",
    name: "PC Builder West Hub (Chilonzor)",
    nameEn: "PC Builder West Hub (Chilanzar)",
    nameRu: "Западный хаб PC Builder (Чиланзар)",
    regionId: "tashkent-city",
    regionName: "Toshkent shahri",
    district: "Chilonzor tumani",
    districtEn: "Chilanzar District",
    districtRu: "Чиланзарский район",
    address: "Bunyodkor shoh ko'chasi, 15/2-uy (Chilonzor metro bekati)",
    addressEn: "Bunyodkor Ave, 15/2 (Chilanzar Metro Station)",
    addressRu: "проспект Бунёдкор, 15/2 (станция метро Чиланзар)",
    lat: 41.2783,
    lng: 69.2045,
    workingHours: "09:00 - 20:00",
    workingHoursEn: "09:00 - 20:00",
    workingHoursRu: "09:00 - 20:00",
    phone: "+998 71 200 77 89",
    services: ["BTS Express", "Yandex Go Delivery", "PC Builder Direct"],
    sellerTypes: "both",
    rating: 4.8
  },
  {
    id: "tashkent-mirzo-ulugbek",
    name: "Tech Express Pickup (Mirzo Ulug'bek)",
    nameEn: "Tech Express Pickup (Mirzo Ulugbek)",
    nameRu: "Tech Express Пункт (Мирзо Улугбек)",
    regionId: "tashkent-city",
    regionName: "Toshkent shahri",
    district: "Mirzo Ulug'bek tumani",
    districtEn: "Mirzo Ulugbek District",
    districtRu: "Мирзо-Улугбекский район",
    address: "Buyuk Ipak Yoli ko'chasi, 42-uy (Buyuk Ipak Yoli metro)",
    addressEn: "Buyuk Ipak Yoli St, 42 (Buyuk Ipak Yoli Metro)",
    addressRu: "ул. Буюк Ипак Йули, 42 (метро Буюк Ипак Йули)",
    lat: 41.3265,
    lng: 69.3289,
    workingHours: "09:00 - 20:00",
    workingHoursEn: "09:00 - 20:00",
    workingHoursRu: "09:00 - 20:00",
    phone: "+998 71 200 77 90",
    services: ["BTS Express", "Fargo Courier", "UzPochta"],
    sellerTypes: "pickup",
    rating: 4.7
  },
  {
    id: "tashkent-sergeli",
    name: "PC Logistics South (Sergeli)",
    nameEn: "PC Logistics South (Sergeli)",
    nameRu: "Южный Логистический Центр (Сергели)",
    regionId: "tashkent-city",
    regionName: "Toshkent shahri",
    district: "Sergeli tumani",
    districtEn: "Sergeli District",
    districtRu: "Сергелийский район",
    address: "Yangisergeli ko'chasi, 8-uy",
    addressEn: "Yangisergeli St, 8",
    addressRu: "ул. Янгисергели, 8",
    lat: 41.2268,
    lng: 69.2195,
    workingHours: "08:30 - 19:30",
    workingHoursEn: "08:30 - 19:30",
    workingHoursRu: "08:30 - 19:30",
    phone: "+998 71 200 77 91",
    services: ["BTS Express", "PC Builder Direct"],
    sellerTypes: "home",
    rating: 4.6
  },

  // Toshkent viloyati
  {
    id: "chirchiq-center",
    name: "Chirchiq Tech Point",
    nameEn: "Chirchiq Tech Point",
    nameRu: "Чирчик Тех Пункт",
    regionId: "tashkent-region",
    regionName: "Toshkent viloyati",
    district: "Chirchiq shahri",
    districtEn: "Chirchiq City",
    districtRu: "город Чирчик",
    address: "Alisher Navoiy ko'chasi, 54-uy",
    addressEn: "Alisher Navoiy St, 54",
    addressRu: "ул. Алишера Навои, 54",
    lat: 41.4689,
    lng: 69.5822,
    workingHours: "09:00 - 19:00",
    workingHoursEn: "09:00 - 19:00",
    workingHoursRu: "09:00 - 19:00",
    phone: "+998 70 715 44 22",
    services: ["BTS Express", "Fargo Courier"],
    sellerTypes: "both",
    rating: 4.7
  },

  // Samarqand
  {
    id: "samarkand-center",
    name: "Samarqand Central Logistics Hub",
    nameEn: "Samarkand Central Logistics Hub",
    nameRu: "Самаркандский Центральный Хаб",
    regionId: "samarkand",
    regionName: "Samarqand",
    district: "Samarqand shahri",
    districtEn: "Samarkand City",
    districtRu: "город Самарканд",
    address: "Registon ko'chasi, 45-uy (Registon maydoni yaqinida)",
    addressEn: "Registan St, 45 (Near Registan Square)",
    addressRu: "ул. Регистан, 45 (около площади Регистан)",
    lat: 39.6542,
    lng: 66.9597,
    workingHours: "09:00 - 20:00",
    workingHoursEn: "09:00 - 20:00",
    workingHoursRu: "09:00 - 20:00",
    phone: "+998 66 233 11 22",
    services: ["BTS Express", "Fargo Courier", "UzPochta", "PC Builder Direct"],
    sellerTypes: "both",
    rating: 4.9,
    is247: true
  },

  // Andijon
  {
    id: "andijan-center",
    name: "Andijon Tech Hub",
    nameEn: "Andijan Tech Hub",
    nameRu: "Андижан Тех Хаб",
    regionId: "andijan",
    regionName: "Andijon",
    district: "Andijon shahri",
    districtEn: "Andijan City",
    districtRu: "город Андижан",
    address: "Bobur shoh ko'chasi, 67-uy (Bobur maydoni yaqinida)",
    addressEn: "Babur Ave, 67 (Near Babur Square)",
    addressRu: "проспект Бабура, 67 (около площади Бабура)",
    lat: 40.7821,
    lng: 72.3442,
    workingHours: "09:00 - 20:00",
    workingHoursEn: "09:00 - 20:00",
    workingHoursRu: "09:00 - 20:00",
    phone: "+998 74 225 33 44",
    services: ["BTS Express", "Fargo Courier", "UzPochta", "PC Builder Direct"],
    sellerTypes: "both",
    rating: 4.8
  },

  // Namangan
  {
    id: "namangan-center",
    name: "Namangan Central Pickup Point",
    nameEn: "Namangan Central Pickup Point",
    nameRu: "Наманган Центральный Пункт Выдачи",
    regionId: "namangan",
    regionName: "Namangan",
    district: "Namangan shahri",
    districtEn: "Namangan City",
    districtRu: "город Наманган",
    address: "Uychi ko'chasi, 102-uy (Zahiriddin Bobur bog'i ro'parasi)",
    addressEn: "Uychi St, 102 (Opposite Babur Park)",
    addressRu: "ул. Уйчи, 102 (напротив парка Бабура)",
    lat: 41.0011,
    lng: 71.6683,
    workingHours: "09:00 - 19:30",
    workingHoursEn: "09:00 - 19:30",
    workingHoursRu: "09:00 - 19:30",
    phone: "+998 69 227 12 34",
    services: ["BTS Express", "Fargo Courier", "UzPochta", "PC Builder Direct"],
    sellerTypes: "both",
    rating: 4.8
  },

  // Farg'ona
  {
    id: "fergana-center",
    name: "Farg'ona Valley PC Center",
    nameEn: "Fergana Valley PC Center",
    nameRu: "Ферганский Компьютерный Центр",
    regionId: "fergana",
    regionName: "Farg'ona",
    district: "Farg'ona shahri",
    districtEn: "Fergana City",
    districtRu: "город Фергана",
    address: "Al-Farg'oniy ko'chasi, 31-uy",
    addressEn: "Al-Farghani St, 31",
    addressRu: "ул. Аль-Фергани, 31",
    lat: 40.3842,
    lng: 71.7843,
    workingHours: "09:00 - 20:00",
    workingHoursEn: "09:00 - 20:00",
    workingHoursRu: "09:00 - 20:00",
    phone: "+998 73 244 55 66",
    services: ["BTS Express", "Fargo Courier", "UzPochta", "PC Builder Direct"],
    sellerTypes: "both",
    rating: 4.9
  },

  // Buxoro
  {
    id: "bukhara-center",
    name: "Buxoro Tech & Express Hub",
    nameEn: "Bukhara Tech & Express Hub",
    nameRu: "Бухарский Техно Хаб",
    regionId: "bukhara",
    regionName: "Buxoro",
    district: "Buxoro shahri",
    districtEn: "Bukhara City",
    districtRu: "город Бухара",
    address: "M. Iqbol ko'chasi, 12-uy (Lab-i Hauz yaqinida)",
    addressEn: "M. Iqbal St, 12 (Near Lyabi-Khauz)",
    addressRu: "ул. М. Икбола, 12 (около Ляби-Хауз)",
    lat: 39.7747,
    lng: 64.4286,
    workingHours: "09:00 - 20:00",
    workingHoursEn: "09:00 - 20:00",
    workingHoursRu: "09:00 - 20:00",
    phone: "+998 65 223 99 88",
    services: ["BTS Express", "Fargo Courier", "UzPochta", "PC Builder Direct"],
    sellerTypes: "both",
    rating: 4.9,
    is247: true
  },

  // Navoiy
  {
    id: "navoiy-center",
    name: "Navoiy Central Pickup Point",
    nameEn: "Navoiy Central Pickup Point",
    nameRu: "Навои Центральный Пункт Выдачи",
    regionId: "navoiy",
    regionName: "Navoiy",
    district: "Navoiy shahri",
    districtEn: "Navoiy City",
    districtRu: "город Навои",
    address: "G'alaba shoh ko'chasi, 74-uy",
    addressEn: "Galaba Ave, 74",
    addressRu: "проспект Галаба, 74",
    lat: 40.0844,
    lng: 65.3792,
    workingHours: "09:00 - 19:30",
    workingHoursEn: "09:00 - 19:30",
    workingHoursRu: "09:00 - 19:30",
    phone: "+998 79 223 45 67",
    services: ["BTS Express", "Fargo Courier", "UzPochta"],
    sellerTypes: "both",
    rating: 4.7
  },

  // Qashqadaryo
  {
    id: "qarshi-center",
    name: "Qarshi Logistics Hub",
    nameEn: "Karshi Logistics Hub",
    nameRu: "Каршинский Логистический Хаб",
    regionId: "kashkadarya",
    regionName: "Qashqadaryo",
    district: "Qarshi shahri",
    districtEn: "Karshi City",
    districtRu: "город Карши",
    address: "Mustaqillik shoh ko'chasi, 38-uy",
    addressEn: "Mustaqillik Ave, 38",
    addressRu: "проспект Мустакиллик, 38",
    lat: 38.8606,
    lng: 65.7892,
    workingHours: "09:00 - 19:00",
    workingHoursEn: "09:00 - 19:00",
    workingHoursRu: "09:00 - 19:00",
    phone: "+998 75 221 34 56",
    services: ["BTS Express", "Fargo Courier", "UzPochta", "PC Builder Direct"],
    sellerTypes: "both",
    rating: 4.8
  },

  // Surxondaryo
  {
    id: "termiz-center",
    name: "Termiz South Gate Hub",
    nameEn: "Termez South Gate Hub",
    nameRu: "Термезский Хаб Южные Ворота",
    regionId: "surkhandarya",
    regionName: "Surxondaryo",
    district: "Termiz shahri",
    districtEn: "Termez City",
    districtRu: "город Термез",
    address: "At-Termiziy ko'chasi, 55-uy",
    addressEn: "At-Termizi St, 55",
    addressRu: "ул. Ат-Термизи, 55",
    lat: 37.2242,
    lng: 67.2783,
    workingHours: "09:00 - 19:00",
    workingHoursEn: "09:00 - 19:00",
    workingHoursRu: "09:00 - 19:00",
    phone: "+998 76 223 88 99",
    services: ["BTS Express", "Fargo Courier", "UzPochta"],
    sellerTypes: "both",
    rating: 4.7
  },

  // Jizzax
  {
    id: "jizzakh-center",
    name: "Jizzax Tech Pickup Point",
    nameEn: "Jizzakh Tech Pickup Point",
    nameRu: "Джизакский Пункт Выдачи",
    regionId: "jizzakh",
    regionName: "Jizzax",
    district: "Jizzax shahri",
    districtEn: "Jizzakh City",
    districtRu: "город Джизак",
    address: "Sharaf Rashidov shoh ko'chasi, 19-uy",
    addressEn: "Sharaf Rashidov Ave, 19",
    addressRu: "проспект Шарафа Рашидова, 19",
    lat: 40.1158,
    lng: 67.8422,
    workingHours: "09:00 - 19:00",
    workingHoursEn: "09:00 - 19:00",
    workingHoursRu: "09:00 - 19:00",
    phone: "+998 72 226 44 33",
    services: ["BTS Express", "Fargo Courier", "UzPochta"],
    sellerTypes: "both",
    rating: 4.7
  },

  // Sirdaryo
  {
    id: "guliston-center",
    name: "Guliston Express Point",
    nameEn: "Gulistan Express Point",
    nameRu: "Гулистанский Экспресс Пункт",
    regionId: "syrdarya",
    regionName: "Sirdaryo",
    district: "Guliston shahri",
    districtEn: "Gulistan City",
    districtRu: "город Гулистан",
    address: "Toshkent yo'li ko'chasi, 60-uy",
    addressEn: "Toshkent Yoli St, 60",
    addressRu: "ул. Ташкент йули, 60",
    lat: 40.4897,
    lng: 68.7842,
    workingHours: "09:00 - 18:30",
    workingHoursEn: "09:00 - 18:30",
    workingHoursRu: "09:00 - 18:30",
    phone: "+998 67 225 11 22",
    services: ["BTS Express", "UzPochta"],
    sellerTypes: "both",
    rating: 4.6
  },

  // Xorazm
  {
    id: "urgench-center",
    name: "Urganch Central Logistics",
    nameEn: "Urgench Central Logistics",
    nameRu: "Ургенчский Центральный Хаб",
    regionId: "khorezm",
    regionName: "Xorazm",
    district: "Urganch shahri",
    districtEn: "Urgench City",
    districtRu: "город Ургенч",
    address: "Al-Xorazmiy ko'chasi, 44-uy",
    addressEn: "Al-Khwarizmi St, 44",
    addressRu: "ул. Аль-Хорезми, 44",
    lat: 41.5569,
    lng: 60.6314,
    workingHours: "09:00 - 19:30",
    workingHoursEn: "09:00 - 19:30",
    workingHoursRu: "09:00 - 19:30",
    phone: "+998 62 224 88 77",
    services: ["BTS Express", "Fargo Courier", "UzPochta", "PC Builder Direct"],
    sellerTypes: "both",
    rating: 4.8
  },

  // Qoraqalpog'iston Respublikasi
  {
    id: "nukus-center",
    name: "Nukus Central Pickup Hub",
    nameEn: "Nukus Central Pickup Hub",
    nameRu: "Нукусский Центральный Пункт Выдачи",
    regionId: "karakalpakstan",
    regionName: "Qoraqalpog'iston Respublikasi",
    district: "Nukus shahri",
    districtEn: "Nukus City",
    districtRu: "город Нукус",
    address: "A. Dosnazarov ko'chasi, 92-uy (Savitsky muzeyi yaqinida)",
    addressEn: "A. Dosnazarov St, 92 (Near Savitsky Museum)",
    addressRu: "ул. А. Досназарова, 92 (около музея Савицкого)",
    lat: 42.4611,
    lng: 59.6167,
    workingHours: "09:00 - 19:00",
    workingHoursEn: "09:00 - 19:00",
    workingHoursRu: "09:00 - 19:00",
    phone: "+998 61 222 33 44",
    services: ["BTS Express", "Fargo Courier", "UzPochta", "PC Builder Direct"],
    sellerTypes: "both",
    rating: 4.8
  }
];

export function getLocalizedPickupPoint(pt: PickupPoint, lang: Language): PickupPoint {
  return {
    ...pt,
    name: lang === "en" && pt.nameEn ? pt.nameEn : lang === "ru" && pt.nameRu ? pt.nameRu : pt.name,
    regionName: getLocalizedRegionName(pt.regionName, lang),
    district: lang === "en" && pt.districtEn ? pt.districtEn : lang === "ru" && pt.districtRu ? pt.districtRu : pt.district,
    address: lang === "en" && pt.addressEn ? pt.addressEn : lang === "ru" && pt.addressRu ? pt.addressRu : pt.address,
    workingHours: lang === "en" && pt.workingHoursEn ? pt.workingHoursEn : lang === "ru" && pt.workingHoursRu ? pt.workingHoursRu : pt.workingHours
  };
}

export const sampleTrackedOrders: TrackedOrder[] = [
  {
    orderId: "ORD-99381",
    trackingNumber: "UZ-89324-PC",
    status: "out_for_delivery",
    statusStep: 2,
    originCity: "Toshkent shahri",
    destinationCity: "Toshkent shahri",
    destinationAddress: "Yunusobod tumani, 11-kvartal, 14-uy",
    customerName: "Sardor Olimov",
    estimatedDelivery: "Bugun 16:30 - 18:00",
    estimatedDeliveryEn: "Today 16:30 - 18:00",
    estimatedDeliveryRu: "Сегодня 16:30 - 18:00",
    courierName: "Javohir Tursunov",
    courierPhone: "+998 90 123 45 67",
    items: ["NVIDIA RTX 4070 Super 12GB", "Kingston Fury 32GB DDR5"],
    totalCostUZS: 8550000,
    lastUpdated: "Bugun, 11:30",
    currentLat: 41.3501,
    currentLng: 69.2789
  },
  {
    orderId: "ORD-99382",
    trackingNumber: "UZ-44120-PC",
    status: "shipped",
    statusStep: 1,
    originCity: "Toshkent shahri",
    destinationCity: "Samarqand shahri",
    destinationAddress: "Registon ko'chasi, 12-uy",
    customerName: "Jamshid Rahimov",
    estimatedDelivery: "Ertaga 14:00gacha",
    estimatedDeliveryEn: "Tomorrow by 14:00",
    estimatedDeliveryRu: "Завтра до 14:00",
    courierName: "BTS Express Truck #402",
    courierPhone: "+998 66 233 11 22",
    items: ["Intel Core i7-14700K", "MSI MAG Z790 WiFi"],
    totalCostUZS: 7800000,
    lastUpdated: "Bugun, 09:15",
    currentLat: 40.2100,
    currentLng: 67.9500
  },
  {
    orderId: "ORD-99383",
    trackingNumber: "UZ-77192-PC",
    status: "preparing",
    statusStep: 0,
    originCity: "Toshkent shahri",
    destinationCity: "Nukus shahri",
    destinationAddress: "A. Dosnazarov ko'chasi, 15-uy",
    customerName: "Azizbek Qodirov",
    estimatedDelivery: "2-3 kun ichida",
    estimatedDeliveryEn: "Within 2-3 days",
    estimatedDeliveryRu: "В течение 2-3 дней",
    courierName: "PC Builder Ombor Guruhi",
    courierPhone: "+998 71 200 77 88",
    items: ["Custom Gaming PC (Ryzen 5 7600X, RTX 4060)"],
    totalCostUZS: 12900000,
    lastUpdated: "Bugun, 10:45",
    currentLat: 41.3644,
    currentLng: 69.2882
  },
  {
    orderId: "ORD-99384",
    trackingNumber: "UZ-11029-PC",
    status: "delivered",
    statusStep: 3,
    originCity: "Toshkent shahri",
    destinationCity: "Farg'ona shahri",
    destinationAddress: "Al-Farg'oniy ko'chasi, 10-uy",
    customerName: "Madina Alimova",
    estimatedDelivery: "Topshirildi (Kecha)",
    estimatedDeliveryEn: "Delivered (Yesterday)",
    estimatedDeliveryRu: "Доставлено (Вчера)",
    courierName: "Fargo Courier",
    courierPhone: "+998 73 244 55 66",
    items: ["ASUS ROG Strix Laptop G16"],
    totalCostUZS: 14200000,
    lastUpdated: "Kecha, 17:20",
    currentLat: 40.3842,
    currentLng: 71.7843
  }
];

export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function findNearestPickupPoint(
  lat: number,
  lng: number,
  points: PickupPoint[] = pickupPoints
): { point: PickupPoint; distanceKm: number } {
  let minDistance = Infinity;
  let nearestPoint = points[0];

  for (const point of points) {
    const dist = calculateHaversineDistance(lat, lng, point.lat, point.lng);
    if (dist < minDistance) {
      minDistance = dist;
      nearestPoint = point;
    }
  }

  return { point: nearestPoint, distanceKm: minDistance };
}

export function calculateDeliveryCostAndDays(
  regionId: string,
  isHomeDelivery: boolean = false,
  lang: Language = "uz"
): { costUZS: number; estimatedDays: string } {
  const baseCost = isHomeDelivery ? 15000 : 0;
  
  let daysUz = "1-3 kun";
  let daysEn = "1-3 days";
  let daysRu = "1-3 дня";

  let cost = 45000;

  switch (regionId) {
    case "tashkent-city":
      cost = baseCost;
      daysUz = "Bugun (3-5 soat ichida)";
      daysEn = "Today (within 3-5 hours)";
      daysRu = "Сегодня (в течение 3-5 часов)";
      break;
    case "tashkent-region":
      cost = 35000 + baseCost;
      daysUz = "1 kun";
      daysEn = "1 day";
      daysRu = "1 день";
      break;
    case "andijan":
    case "namangan":
    case "fergana":
    case "samarkand":
    case "jizzakh":
    case "syrdarya":
      cost = 45000 + baseCost;
      daysUz = "1-2 kun";
      daysEn = "1-2 days";
      daysRu = "1-2 дня";
      break;
    case "bukhara":
    case "navoiy":
    case "kashkadarya":
      cost = 50000 + baseCost;
      daysUz = "2-3 kun";
      daysEn = "2-3 days";
      daysRu = "2-3 дня";
      break;
    case "surkhandarya":
    case "khorezm":
      cost = 55000 + baseCost;
      daysUz = "2-3 kun";
      daysEn = "2-3 days";
      daysRu = "2-3 дня";
      break;
    case "karakalpakstan":
      cost = 60000 + baseCost;
      daysUz = "3-4 kun";
      daysEn = "3-4 days";
      daysRu = "3-4 дня";
      break;
  }

  const selectedDays = lang === "en" ? daysEn : lang === "ru" ? daysRu : daysUz;
  return { costUZS: cost, estimatedDays: selectedDays };
}
