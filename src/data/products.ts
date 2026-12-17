export type ComponentCategory = "cpu" | "gpu" | "ram" | "ssd" | "motherboard" | "psu" | "case";
export type Category = ComponentCategory | "prebuilt" | "laptop";

export interface Store {
  name: string;
  price: number;
  delivery: boolean;
  deliveryTime?: string;
  deliveryPrice?: number;
  regions?: string[];
  link?: string;
  inStock?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  brand: string;
  image: string;
  price: number;
  stores: Store[];
  delivery: boolean;
  specs: Record<string, string>;
  rating: number;
  gamingFps?: Record<string, number>;
  buildComponents?: string[];
  description?: string;
}

export interface GameRequirement {
  game: string;
  image: string;
  minimum: string[];
  recommended: string[];
  ultra: string[];
  minimumCost: number;
  recommendedCost: number;
  ultraCost: number;
}

export const categories: { key: ComponentCategory; labelKey: string; icon: string }[] = [
  { key: "cpu", labelKey: "cat.cpu", icon: "⚡" },
  { key: "gpu", labelKey: "cat.gpu", icon: "🎮" },
  { key: "ram", labelKey: "cat.ram", icon: "🧠" },
  { key: "ssd", labelKey: "cat.ssd", icon: "💾" },
  { key: "motherboard", labelKey: "cat.motherboard", icon: "🔧" },
  { key: "psu", labelKey: "cat.psu", icon: "🔌" },
  { key: "case", labelKey: "cat.case", icon: "🖥️" },
];

export const allFilterCategories: { key: string; labelKey: string; icon: string }[] = [
  { key: "all", labelKey: "comps.all", icon: "✨" },
  { key: "prebuilt", labelKey: "cat.prebuilt", icon: "🖥️" },
  { key: "laptop", labelKey: "cat.laptop", icon: "💻" },
  { key: "cpu", labelKey: "cat.cpu", icon: "⚡" },
  { key: "gpu", labelKey: "cat.gpu", icon: "🎮" },
  { key: "ram", labelKey: "cat.ram", icon: "🧠" },
  { key: "ssd", labelKey: "cat.ssd", icon: "💾" },
  { key: "motherboard", labelKey: "cat.motherboard", icon: "🔧" },
  { key: "psu", labelKey: "cat.psu", icon: "🔌" },
  { key: "case", labelKey: "cat.case", icon: "📦" },
];

export const brands = [
  "NVIDIA",
  "AMD",
  "Intel",
  "ASUS",
  "MSI",
  "Gigabyte",
  "Corsair",
  "Kingston",
  "Samsung",
  "Lenovo",
  "HP",
  "Apple",
  "DeepCool",
  "NZXT",
  "Custom",
];

export const products: Product[] = [
  // --- GPUS ---
  {
    id: "rtx-4090",
    name: "NVIDIA GeForce RTX 4090",
    category: "gpu",
    brand: "NVIDIA",
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400&q=80",
    price: 25_900_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 25_900_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 50_000, regions: ["Toshkent", "Samarqand", "Buxoro"], inStock: true, link: "https://technomart.uz" },
      { name: "CompShop.uz", price: 26_500_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Farg'ona"], inStock: true, link: "https://compshop.uz" },
      { name: "PC Master", price: 27_000_000, delivery: false, inStock: true, link: "https://pcmaster.uz" },
      { name: "GamerZone UZ", price: 26_200_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true, link: "https://gamerzone.uz" },
    ],
    specs: { "CUDA yadrolari": "16384", "Bazaviy chastota": "2.23 GHz", "Boost chastota": "2.52 GHz", "Xotira": "24 GB GDDR6X", "Xotira kengligi": "384-bit", "TDP": "450W" },
    rating: 4.9,
    gamingFps: { "Cyberpunk 2077 4K": 85, "GTA V 4K": 140, "CS2 4K": 300, "Fortnite 4K": 200 },
  },
  {
    id: "rtx-4070-ti",
    name: "NVIDIA GeForce RTX 4070 Ti",
    category: "gpu",
    brand: "NVIDIA",
    image: "geforce-rtx-4070-super-og-1200x630.jpg",
    price: 12_500_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 12_500_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 50_000, regions: ["Toshkent"], inStock: true },
      { name: "GamerZone UZ", price: 12_800_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
      { name: "CompShop.uz", price: 12_900_000, delivery: true, deliveryTime: "2-4 kun", deliveryPrice: 35_000, regions: ["Toshkent", "Samarqand"], inStock: true },
    ],
    specs: { "CUDA yadrolari": "7680", "Bazaviy chastota": "2.31 GHz", "Boost chastota": "2.61 GHz", "Xotira": "12 GB GDDR6X", "Xotira kengligi": "192-bit", "TDP": "285W" },
    rating: 4.7,
    gamingFps: { "Cyberpunk 2077 4K": 55, "GTA V 4K": 110, "CS2 4K": 250, "Fortnite 4K": 160 },
  },
  {
    id: "rtx-4060",
    name: "NVIDIA GeForce RTX 4060",
    category: "gpu",
    brand: "NVIDIA",
    image: "65eca56e1a_rtx-4060.webp",
    price: 5_800_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 5_800_000, delivery: true, deliveryTime: "2-4 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand"], inStock: true },
      { name: "PC Master", price: 6_000_000, delivery: false, inStock: true },
      { name: "TechnoMart UZ", price: 5_950_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 25_000, regions: ["Toshkent"], inStock: true },
      { name: "GamerZone UZ", price: 5_850_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "CUDA yadrolari": "3072", "Bazaviy chastota": "1.83 GHz", "Boost chastota": "2.46 GHz", "Xotira": "8 GB GDDR6", "Xotira kengligi": "128-bit", "TDP": "115W" },
    rating: 4.5,
    gamingFps: { "Cyberpunk 2077 1080p": 60, "GTA V 1080p": 100, "CS2 1080p": 300, "Fortnite 1080p": 180 },
  },
  {
    id: "rx-7900-xtx",
    name: "AMD Radeon RX 7900 XTX",
    category: "gpu",
    brand: "AMD",
    image: "7900gre.width-1000.format-webp.webp",
    price: 16_200_000,
    delivery: true,
    stores: [
      { name: "PC Master", price: 16_200_000, delivery: false, inStock: true },
      { name: "TechnoMart UZ", price: 16_800_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 60_000, regions: ["Toshkent"], inStock: true },
      { name: "CompShop.uz", price: 16_500_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 40_000, regions: ["Toshkent", "Farg'ona"], inStock: true },
    ],
    specs: { "Stream protsessorlari": "6144", "Bazaviy chastota": "1.9 GHz", "Boost chastota": "2.5 GHz", "Xotira": "24 GB GDDR6", "Xotira kengligi": "384-bit", "TDP": "355W" },
    rating: 4.6,
    gamingFps: { "Cyberpunk 2077 4K": 70, "GTA V 4K": 120, "CS2 4K": 280, "Fortnite 4K": 180 },
  },

  // --- CPUS ---
  {
    id: "i9-14900k",
    name: "Intel Core i9-14900K",
    category: "cpu",
    brand: "Intel",
    image: "intel-core-i9-14900k.avif",
    price: 8_500_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 8_500_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand", "Buxoro"], inStock: true },
      { name: "CompShop.uz", price: 8_800_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 40_000, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 8_650_000, delivery: false, inStock: true },
      { name: "GamerZone UZ", price: 8_700_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Yadrolar": "24 (8P + 16E)", "Bazaviy chastota": "3.2 GHz", "Boost chastota": "6.0 GHz", "Kesh": "36 MB", "TDP": "125W", "Soket": "LGA 1700" },
    rating: 4.8,
  },
  {
    id: "i7-14700k",
    name: "Intel Core i7-14700K",
    category: "cpu",
    brand: "Intel",
    image: "Intel-Core-i7-14700K-Desktop-CPU_large.png",
    price: 5_900_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 5_900_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
      { name: "GamerZone UZ", price: 6_100_000, delivery: false, inStock: true },
      { name: "CompShop.uz", price: 6_000_000, delivery: true, deliveryTime: "2-4 kun", deliveryPrice: 25_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Yadrolar": "20 (8P + 12E)", "Bazaviy chastota": "3.4 GHz", "Boost chastota": "5.6 GHz", "Kesh": "33 MB", "TDP": "125W", "Soket": "LGA 1700" },
    rating: 4.7,
  },
  {
    id: "r9-7950x",
    name: "AMD Ryzen 9 7950X",
    category: "cpu",
    brand: "AMD",
    image: "2010230d-091c-491a-a3c1-1f4082e03350_1.webp",
    price: 7_800_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 7_800_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 50_000, regions: ["Toshkent", "Farg'ona"], inStock: true },
      { name: "TechnoMart UZ", price: 8_100_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 7_950_000, delivery: false, inStock: true },
    ],
    specs: { "Yadrolar": "16", "Bazaviy chastota": "4.5 GHz", "Boost chastota": "5.7 GHz", "Kesh": "64 MB", "TDP": "170W", "Soket": "AM5" },
    rating: 4.8,
  },
  {
    id: "r5-7600x",
    name: "AMD Ryzen 5 7600X",
    category: "cpu",
    brand: "AMD",
    image: "amd-ryzen-5-7600x.png",
    price: 3_200_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 3_200_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand"], inStock: true },
      { name: "PC Master", price: 3_400_000, delivery: false, inStock: true },
      { name: "CompShop.uz", price: 3_250_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Yadrolar": "6", "Bazaviy chastota": "4.7 GHz", "Boost chastota": "5.3 GHz", "Kesh": "32 MB", "TDP": "105W", "Soket": "AM5" },
    rating: 4.6,
  },

  // --- RAM ---
  {
    id: "corsair-32gb",
    name: "Corsair Vengeance DDR5 32GB",
    category: "ram",
    brand: "Corsair",
    image: "kingston-fury-beast-rgb-ddr5-5200-2x16gb.jpg",
    price: 1_800_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 1_800_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
      { name: "CompShop.uz", price: 1_900_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 25_000, regions: ["Toshkent", "Samarqand"], inStock: true },
      { name: "GamerZone UZ", price: 1_850_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Sig'im": "32 GB (2x16)", "Turi": "DDR5", "Chastota": "5600 MHz", "Kechikish": "CL36", "Voltage": "1.25V" },
    rating: 4.7,
  },
  {
    id: "kingston-16gb",
    name: "Kingston Fury Beast DDR5 16GB",
    category: "ram",
    brand: "Kingston",
    image: "Kingston_Fury_Beast_32gb_KF552C40BB-32_1x32_5200MT_s_Ddr5_CL40_Memory_Black_Intel_XMP_2048x.png",
    price: 850_000,
    delivery: true,
    stores: [
      { name: "GamerZone UZ", price: 850_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
      { name: "TechnoMart UZ", price: 900_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 880_000, delivery: false, inStock: true },
    ],
    specs: { "Sig'im": "16 GB (2x8)", "Turi": "DDR5", "Chastota": "5200 MHz", "Kechikish": "CL40", "Voltage": "1.25V" },
    rating: 4.5,
  },

  // --- SSD ---
  {
    id: "samsung-990-pro",
    name: "Samsung 990 PRO 2TB",
    category: "ssd",
    brand: "Samsung",
    image: "th-11134207-7rasd-m2kgomy721lfec.jpg",
    price: 3_200_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 3_200_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
      { name: "CompShop.uz", price: 3_350_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
      { name: "GamerZone UZ", price: 3_250_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Sig'im": "2 TB", "Interfeys": "NVMe M.2", "O'qish tezligi": "7450 MB/s", "Yozish tezligi": "6900 MB/s", "Form faktor": "M.2 2280" },
    rating: 4.9,
  },
  {
    id: "wd-black-1tb",  
    name: "WD Black SN850X 1TB",
    category: "ssd",
    brand: "WD",
    image: "image.webp",
    price: 1_600_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 1_600_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand"], inStock: true },
      { name: "PC Master", price: 1_700_000, delivery: false, inStock: true },
      { name: "TechnoMart UZ", price: 1_650_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Sig'im": "1 TB", "Interfeys": "NVMe M.2", "O'qish tezligi": "7300 MB/s", "Yozish tezligi": "6300 MB/s", "Form faktor": "M.2 2280" },
    rating: 4.7,
  },

  // --- MOTHERBOARDS ---
  {
    id: "z790-asus",
    name: "ASUS ROG Strix Z790-E",
    category: "motherboard",
    brand: "ASUS",
    image: "81cQQqzPcSL._AC_UF894,1000_QL80_.jpg",
    price: 5_200_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 5_200_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 40_000, regions: ["Toshkent"], inStock: true },
      { name: "CompShop.uz", price: 5_500_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 50_000, regions: ["Toshkent", "Samarqand"], inStock: true },
      { name: "PC Master", price: 5_400_000, delivery: false, inStock: true },
    ],
    specs: { "Soket": "LGA 1700", "Chipset": "Z790", "RAM turi": "DDR5", "RAM slotlar": "4", "Maks RAM": "128 GB", "Form faktor": "ATX", "M.2 slotlar": "4" },
    rating: 4.8,
  },
  {
    id: "b650-msi",
    name: "MSI MAG B650 TOMAHAWK",
    category: "motherboard",
    brand: "MSI",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80",
    price: 3_400_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 3_400_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 3_600_000, delivery: false, inStock: true },
      { name: "GamerZone UZ", price: 3_450_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Soket": "AM5", "Chipset": "B650", "RAM turi": "DDR5", "RAM slotlar": "4", "Maks RAM": "128 GB", "Form faktor": "ATX", "M.2 slotlar": "2" },
    rating: 4.6,
  },
  {
    id: "b660-gigabyte",
    name: "Gigabyte B660M DS3H DDR4",
    category: "motherboard",
    brand: "Gigabyte",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&q=80",
    price: 1_800_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 1_800_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 25_000, regions: ["Toshkent", "Farg'ona"], inStock: true },
      { name: "TechnoMart UZ", price: 1_900_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Soket": "LGA 1700", "Chipset": "B660", "RAM turi": "DDR4", "RAM slotlar": "2", "Maks RAM": "64 GB", "Form faktor": "Micro-ATX", "M.2 slotlar": "1" },
    rating: 4.3,
  },

  // --- PSUS ---
  {
    id: "corsair-rm850x",
    name: "Corsair RM850x 850W",
    category: "psu",
    brand: "Corsair",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 1_900_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 1_900_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
      { name: "GamerZone UZ", price: 2_000_000, delivery: true, deliveryTime: "2 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
      { name: "CompShop.uz", price: 1_950_000, delivery: true, deliveryTime: "3 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Quvvat": "850W", "Sertifikat": "80+ Gold", "Modular": "To'liq modular", "Ventilyator": "135mm", "Form faktor": "ATX" },
    rating: 4.8,
  },
  {
    id: "evga-1000w",
    name: "EVGA SuperNOVA 1000 G6",
    category: "psu",
    brand: "EVGA",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 2_800_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 2_800_000, delivery: true, deliveryTime: "3-5 kun", deliveryPrice: 40_000, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 2_950_000, delivery: false, inStock: true },
    ],
    specs: { "Quvvat": "1000W", "Sertifikat": "80+ Gold", "Modular": "To'liq modular", "Ventilyator": "135mm", "Form faktor": "ATX" },
    rating: 4.7,
  },
  {
    id: "deepcool-550w",
    name: "DeepCool PF550 550W",
    category: "psu",
    brand: "DeepCool",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 650_000,
    delivery: true,
    stores: [
      { name: "PC Master", price: 650_000, delivery: false, inStock: true },
      { name: "TechnoMart UZ", price: 700_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
      { name: "CompShop.uz", price: 680_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Quvvat": "550W", "Sertifikat": "80+ Bronze", "Modular": "Yo'q", "Ventilyator": "120mm", "Form faktor": "ATX" },
    rating: 4.2,
  },

  // --- CASES ---
  {
    id: "nzxt-h7",
    name: "NZXT H7 Flow",
    category: "case",
    brand: "NZXT",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 1_600_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 1_600_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 50_000, regions: ["Toshkent"], inStock: true },
      { name: "GamerZone UZ", price: 1_650_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Form faktor": "Mid-Tower", "Ona plata": "ATX, Micro-ATX, Mini-ITX", "GPU maks uzunligi": "400mm", "Ventilyatorlar": "3x120mm", "Material": "Po'lat, Shisha" },
    rating: 4.7,
  },
  {
    id: "corsair-4000d",
    name: "Corsair 4000D Airflow",
    category: "case",
    brand: "Corsair",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 1_200_000,
    delivery: true,
    stores: [
      { name: "GamerZone UZ", price: 1_200_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 1_300_000, delivery: false, inStock: true },
      { name: "TechnoMart UZ", price: 1_250_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Form faktor": "Mid-Tower", "Ona plata": "ATX, Micro-ATX, Mini-ITX", "GPU maks uzunligi": "360mm", "Ventilyatorlar": "2x120mm", "Material": "Po'lat, Shisha" },
    rating: 4.6,
  },
  {
    id: "deepcool-matrexx",
    name: "DeepCool MATREXX 40",
    category: "case",
    brand: "DeepCool",
    image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&q=80",
    price: 550_000,
    delivery: true,
    stores: [
      { name: "PC Master", price: 550_000, delivery: false, inStock: true },
      { name: "CompShop.uz", price: 600_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
      { name: "TechnoMart UZ", price: 580_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: { "Form faktor": "Micro-Tower", "Ona plata": "Micro-ATX, Mini-ITX", "GPU maks uzunligi": "320mm", "Ventilyatorlar": "1x120mm", "Material": "Po'lat" },
    rating: 4.1,
  },

  // --- COMPLETE PCS (PRE-BUILTS) ---
  {
    id: "prebuilt-gaming-ultra",
    name: "Apex Ultra Gaming PC RTX 4090",
    category: "prebuilt",
    brand: "Custom",
    image: "/used_gaming_pc.png",
    price: 38_500_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 38_500_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 50_000, regions: ["Toshkent", "Samarqand", "Buxoro"], inStock: true },
      { name: "GamerZone UZ", price: 39_000_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 39_500_000, delivery: false, inStock: true },
    ],
    specs: {
      "Protsessor": "Intel Core i9-14900K (24 yadroli, 6.0 GHz)",
      "Videokarta": "NVIDIA GeForce RTX 4090 24GB GDDR6X",
      "Operativ xotira": "Corsair Vengeance DDR5 64GB 6000MHz",
      "SSD xotira": "Samsung 990 PRO 2TB NVMe M.2 Gen4",
      "Ona plata": "ASUS ROG Strix Z790-E Gaming WiFi",
      "Quvvat bloki": "EVGA SuperNOVA 1000W 80+ Gold",
      "Korpus": "NZXT H7 Flow RGB Tempered Glass",
    },
    buildComponents: ["i9-14900k", "rtx-4090", "corsair-32gb", "samsung-990-pro", "z790-asus", "evga-1000w", "nzxt-h7"],
    rating: 4.9,
    gamingFps: { "Cyberpunk 2077 4K": 85, "GTA V 4K": 140, "CS2 4K": 300, "Fortnite 4K": 200 },
    description: "4K o'yinlar, 3D modellashtirish va professional video montaj uchun eng kuchli kompyuter.",
  },
  {
    id: "prebuilt-gaming-pro",
    name: "Storm Pro Gaming PC RTX 4070 Ti",
    category: "prebuilt",
    brand: "Custom",
    image: "/used_gaming_pc.png",
    price: 21_800_000,
    delivery: true,
    stores: [
      { name: "CompShop.uz", price: 21_800_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 40_000, regions: ["Toshkent", "Samarqand"], inStock: true },
      { name: "GamerZone UZ", price: 22_200_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
      { name: "TechnoMart UZ", price: 22_500_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 40_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: {
      "Protsessor": "Intel Core i7-14700K (20 yadroli, 5.6 GHz)",
      "Videokarta": "NVIDIA GeForce RTX 4070 Ti 12GB GDDR6X",
      "Operativ xotira": "Corsair Vengeance DDR5 32GB 5600MHz",
      "SSD xotira": "Samsung 990 PRO 2TB NVMe M.2",
      "Ona plata": "ASUS ROG Strix Z790-E",
      "Quvvat bloki": "Corsair RM850x 850W Gold",
      "Korpus": "Corsair 4000D Airflow",
    },
    buildComponents: ["i7-14700k", "rtx-4070-ti", "corsair-32gb", "samsung-990-pro", "z790-asus", "corsair-rm850x", "corsair-4000d"],
    rating: 4.8,
    gamingFps: { "Cyberpunk 2077 4K": 55, "GTA V 4K": 110, "CS2 4K": 250, "Fortnite 4K": 160 },
    description: "2K va 4K formatdagi har qanday zamonaviy o'yinlar hamda grafik dizayn uchun optimal yechim.",
  },
  {
    id: "prebuilt-gaming-entry",
    name: "Esports Arena Gaming PC RTX 4060",
    category: "prebuilt",
    brand: "Custom",
    image: "/used_gaming_pc.png",
    price: 11_400_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 11_400_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand"], inStock: true },
      { name: "PC Master", price: 11_800_000, delivery: false, inStock: true },
      { name: "CompShop.uz", price: 11_600_000, delivery: true, deliveryTime: "2-4 kun", deliveryPrice: 35_000, regions: ["Toshkent"], inStock: true },
      { name: "GamerZone UZ", price: 11_500_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
    ],
    specs: {
      "Protsessor": "AMD Ryzen 5 7600X (6 yadroli, 5.3 GHz)",
      "Videokarta": "NVIDIA GeForce RTX 4060 8GB GDDR6",
      "Operativ xotira": "Kingston Fury Beast DDR5 16GB 5200MHz",
      "SSD xotira": "WD Black SN850X 1TB NVMe M.2",
      "Ona plata": "MSI MAG B650 TOMAHAWK",
      "Quvvat bloki": "DeepCool PF550 550W",
      "Korpus": "DeepCool MATREXX 40",
    },
    buildComponents: ["r5-7600x", "rtx-4060", "kingston-16gb", "wd-black-1tb", "b650-msi", "deepcool-550w", "deepcool-matrexx"],
    rating: 4.6,
    gamingFps: { "Cyberpunk 2077 1080p": 60, "GTA V 1080p": 100, "CS2 1080p": 300, "Fortnite 1080p": 180 },
    description: "CS2, Dota 2, GTA V va Fortnite kabi o'yinlarni yuqori FPS bilan bemalol o'ynash uchun hamyonbop tizim.",
  },
  {
    id: "prebuilt-office-pro",
    name: "Office Pro & Student PC",
    category: "prebuilt",
    brand: "HP",
    image: "/used_office_pc.png",
    price: 3_800_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 3_800_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 3_950_000, delivery: false, inStock: true },
      { name: "CompShop.uz", price: 3_900_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 25_000, regions: ["Toshkent", "Samarqand"], inStock: true },
    ],
    specs: {
      "Protsessor": "Intel Core i3-10100 (4 yadroli, 4.3 GHz)",
      "Videokarta": "Intel UHD Graphics 630",
      "Operativ xotira": "8GB DDR4 3200MHz",
      "SSD xotira": "256GB NVMe M.2 SSD",
      "Ona plata": "Gigabyte B660M DS3H DDR4",
      "Quvvat bloki": "DeepCool PF550 550W",
      "Korpus": "DeepCool MATREXX 40",
    },
    buildComponents: ["b660-gigabyte", "deepcool-550w", "deepcool-matrexx"],
    rating: 4.4,
    description: "Maktab, talabalar, ofis hujjatlari (Word, Excel), 1C buxgalteriya va Internet uchun juda ishonchli kompyuter.",
  },

  // --- LAPTOPS ---
  {
    id: "laptop-rog-strix-g16",
    name: "ASUS ROG Strix G16 (2025)",
    category: "laptop",
    brand: "ASUS",
    image: "/used_gaming_laptop.png",
    price: 13_900_000,
    delivery: true,
    stores: [
      { name: "GamerZone UZ", price: 13_900_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
      { name: "TechnoMart UZ", price: 14_200_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent", "Samarqand"], inStock: true },
      { name: "CompShop.uz", price: 14_400_000, delivery: true, deliveryTime: "2-4 kun", deliveryPrice: 40_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: {
      "Ekran": "16.0\" FHD+ (1920x1200) 165Hz IPS, 100% sRGB",
      "Protsessor": "Intel Core i7-13650HX (14 yadroli, 4.9 GHz)",
      "Videokarta": "NVIDIA GeForce RTX 4060 8GB GDDR6 (140W)",
      "Operativ xotira": "16 GB DDR5 4800MHz (32GB gacha kengaytirish mumkin)",
      "SSD xotira": "512 GB NVMe M.2 PCIe 4.0 SSD",
      "Batareya": "90 Wh tez zaryadlash bilan",
    },
    rating: 4.8,
    gamingFps: { "Cyberpunk 2077 1080p": 68, "GTA V 1080p": 120, "CS2 1080p": 260, "Fortnite 1080p": 190 },
    description: "Kuchli o'yin noutbuki. Og'ir dasturlash, 3D montaj va o'yinlar uchun ideal tanlov.",
  },
  {
    id: "laptop-legion-pro-5",
    name: "Lenovo Legion Pro 5 Gen 8",
    category: "laptop",
    brand: "Lenovo",
    image: "/used_gaming_laptop.png",
    price: 17_800_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 17_800_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
      { name: "CompShop.uz", price: 18_100_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 35_000, regions: ["Toshkent", "Farg'ona"], inStock: true },
      { name: "GamerZone UZ", price: 18_000_000, delivery: true, deliveryTime: "1 kun", deliveryPrice: 0, regions: ["Toshkent"], inStock: true },
    ],
    specs: {
      "Ekran": "16.0\" 2.5K WQXGA (2560x1600) 240Hz 500 nits IPS HDR",
      "Protsessor": "AMD Ryzen 7 7745HX (8 yadroli, 5.1 GHz)",
      "Videokarta": "NVIDIA GeForce RTX 4070 8GB GDDR6 (140W)",
      "Operativ xotira": "32 GB DDR5 5200MHz",
      "SSD xotira": "1 TB NVMe M.2 Gen4 SSD",
      "Batareya": "80 Wh",
    },
    rating: 4.9,
    gamingFps: { "Cyberpunk 2077 2K": 75, "GTA V 2K": 140, "CS2 2K": 320, "Fortnite 2K": 210 },
    description: "Premium o'yin va render noutbuki. 240Hz ajoyib ekran va kuchli RTX 4070.",
  },
  {
    id: "laptop-victus-15",
    name: "HP Victus 15 Gaming",
    category: "laptop",
    brand: "HP",
    image: "/used_gaming_laptop.png",
    price: 8_200_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 8_200_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 25_000, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 8_400_000, delivery: false, inStock: true },
      { name: "CompShop.uz", price: 8_350_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: {
      "Ekran": "15.6\" FHD (1920x1080) 144Hz IPS",
      "Protsessor": "Intel Core i5-13420H (8 yadroli, 4.6 GHz)",
      "Videokarta": "NVIDIA GeForce RTX 3050 6GB GDDR6",
      "Operativ xotira": "16 GB DDR4 3200MHz",
      "SSD xotira": "512 GB NVMe M.2 SSD",
      "Batareya": "70 Wh",
    },
    rating: 4.5,
    gamingFps: { "CS2 1080p": 180, "GTA V 1080p": 85, "Cyberpunk 1080p": 45 },
    description: "Hamyonbop o'yin va dasturlash noutbuki. Talabalar va o'yinchilar uchun ajoyib narx/sifat balansi.",
  },
  {
    id: "laptop-thinkpad-e16",
    name: "Lenovo ThinkPad E16 Gen 1",
    category: "laptop",
    brand: "Lenovo",
    image: "/used_ultrabook_laptop.png",
    price: 7_100_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 7_100_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
      { name: "CompShop.uz", price: 7_300_000, delivery: true, deliveryTime: "2-4 kun", deliveryPrice: 25_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: {
      "Ekran": "16.0\" WUXGA (1920x1200) IPS Anti-glare 300 nits",
      "Protsessor": "Intel Core i5-1335U (10 yadroli, 4.6 GHz)",
      "Videokarta": "Intel Iris Xe Graphics",
      "Operativ xotira": "16 GB DDR4 3200MHz",
      "SSD xotira": "512 GB NVMe M.2 PCIe 4.0 SSD",
      "Batareya": "57 Wh (8-10 soat avtonomiya)",
    },
    rating: 4.7,
    description: "Ish, biznes, dasturlash va o'qish uchun afsonaviy ThinkPad klaviaturasi va chidamliligi.",
  },
  {
    id: "laptop-macbook-air-m2",
    name: "Apple MacBook Air 13 M2",
    category: "laptop",
    brand: "Apple",
    image: "/used_ultrabook_laptop.png",
    price: 15_400_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 15_400_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 25_000, regions: ["Toshkent", "Samarqand"], inStock: true },
      { name: "CompShop.uz", price: 15_700_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 30_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: {
      "Ekran": "13.6\" Liquid Retina (2560x1664) 500 nits True Tone",
      "Protsessor": "Apple M2 (8 yadroli CPU, 8 yadroli GPU)",
      "Operativ xotira": "16 GB Unified Memory",
      "SSD xotira": "512 GB SSD",
      "Batareya": "18 soatgacha batareya quvvati",
    },
    rating: 4.9,
    description: "Grafik dizayn, kod yozish, safarlar va kundalik qulaylik uchun mukammal yengil ultrabuk.",
  },
  {
    id: "laptop-asus-vivobook-15",
    name: "ASUS VivoBook 15 X1504",
    category: "laptop",
    brand: "ASUS",
    image: "/used_ultrabook_laptop.png",
    price: 4_600_000,
    delivery: true,
    stores: [
      { name: "TechnoMart UZ", price: 4_600_000, delivery: true, deliveryTime: "1-2 kun", deliveryPrice: 20_000, regions: ["Toshkent"], inStock: true },
      { name: "PC Master", price: 4_750_000, delivery: false, inStock: true },
      { name: "CompShop.uz", price: 4_800_000, delivery: true, deliveryTime: "2-3 kun", deliveryPrice: 25_000, regions: ["Toshkent"], inStock: true },
    ],
    specs: {
      "Ekran": "15.6\" FHD (1920x1080) NanoEdge Anti-glare",
      "Protsessor": "Intel Core i3-1215U (6 yadroli, 4.4 GHz)",
      "Videokarta": "Intel UHD Graphics",
      "Operativ xotira": "8 GB DDR4 3200MHz",
      "SSD xotira": "256 GB NVMe PCIe 3.0 SSD",
      "Batareya": "42 Wh",
    },
    rating: 4.4,
    description: "O'qish, onlayn darslar, ofis dasturlari va internet uchun hamyonbop qulay noutbuk.",
  },
];

export const specToKey: Record<string, string> = {
  "Yadrolar": "specs.cores",
  "Bazaviy chastota": "specs.base_clock",
  "Boost chastota": "specs.boost_clock",
  "Kesh": "specs.cache",
  "TDP": "specs.tdp",
  "Soket": "specs.socket",
  "CUDA yadrolari": "specs.cuda",
  "Xotira": "specs.memory",
  "Xotira kengligi": "specs.memory_bus",
  "Stream protsessorlari": "specs.stream_proc",
  "Sig'im": "specs.capacity",
  "Turi": "specs.type",
  "Chastota": "specs.freq",
  "Kechikish": "specs.latency",
  "Voltage": "specs.voltage",
  "Interfeys": "specs.interface",
  "O'qish tezligi": "specs.read_speed",
  "Yozish tezligi": "specs.write_speed",
  "Form faktor": "specs.form_factor",
  "Chipset": "specs.chipset",
  "RAM turi": "specs.ram_type",
  "RAM slotlar": "specs.ram_slots",
  "Maks RAM": "specs.max_ram",
  "M.2 slotlar": "specs.m2_slots",
  "Quvvat": "specs.power",
  "Sertifikat": "specs.cert",
  "Modular": "specs.modular",
  "Ventilyator": "specs.fan",
  "Ona plata": "specs.mb_support",
  "GPU maks uzunligi": "specs.gpu_len",
  "Ventilyatorlar": "specs.fans",
  "Material": "specs.material",
  "Ekran": "specs.screen",
  "Protsessor": "specs.processor",
  "Videokarta": "specs.gpu_full",
  "Operativ xotira": "specs.ram_full",
  "SSD xotira": "specs.ssd_full",
  "Batareya": "specs.battery",
};

export const gameRequirements: GameRequirement[] = [
  {
    game: "Cyberpunk 2077",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=80",
    minimum: ["r5-7600x", "rtx-4060", "kingston-16gb", "wd-black-1tb"],
    recommended: ["i7-14700k", "rtx-4070-ti", "corsair-32gb", "samsung-990-pro"],
    ultra: ["i9-14900k", "rtx-4090", "corsair-32gb", "samsung-990-pro"],
    minimumCost: 11_450_000,
    recommendedCost: 23_600_000,
    ultraCost: 39_400_000,
  },
  {
    game: "GTA V",
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&q=80",
    minimum: ["r5-7600x", "rtx-4060", "kingston-16gb", "wd-black-1tb"],
    recommended: ["r5-7600x", "rtx-4070-ti", "kingston-16gb", "samsung-990-pro"],
    ultra: ["i7-14700k", "rtx-4090", "corsair-32gb", "samsung-990-pro"],
    minimumCost: 11_450_000,
    recommendedCost: 19_850_000,
    ultraCost: 33_600_000,
  },
  {
    game: "Counter-Strike 2",
    image: "https://images.unsplash.com/photo-1542751110-97427bbecf20?w=400&q=80",
    minimum: ["r5-7600x", "rtx-4060", "kingston-16gb", "wd-black-1tb"],
    recommended: ["r5-7600x", "rtx-4060", "corsair-32gb", "wd-black-1tb"],
    ultra: ["i7-14700k", "rtx-4070-ti", "corsair-32gb", "samsung-990-pro"],
    minimumCost: 11_450_000,
    recommendedCost: 12_400_000,
    ultraCost: 23_600_000,
  },
  {
    game: "Fortnite",
    image: "https://images.unsplash.com/photo-1589241062272-c0a000072dfa?w=400&q=80",
    minimum: ["r5-7600x", "rtx-4060", "kingston-16gb", "wd-black-1tb"],
    recommended: ["r5-7600x", "rtx-4070-ti", "kingston-16gb", "wd-black-1tb"],
    ultra: ["i7-14700k", "rtx-4090", "corsair-32gb", "samsung-990-pro"],
    minimumCost: 11_450_000,
    recommendedCost: 18_150_000,
    ultraCost: 33_600_000,
  },
];

export const formatPrice = (price: number, t?: any): string => {
  const currency = t ? t("currency") : "so'm";
  return new Intl.NumberFormat("uz-UZ").format(price) + " " + currency;
};

export const getProductById = (id: string): Product | undefined => {
  return products.find((p) => p.id === id);
};

export const getProductsByCategory = (category: Category): Product[] => {
  return products.filter((p) => p.category === category);
};
