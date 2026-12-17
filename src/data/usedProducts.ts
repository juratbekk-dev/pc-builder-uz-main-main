export interface UsedProduct {
  id: string;
  title: string;
  type: "pc" | "laptop";
  price: number;
  condition: "excellent" | "good" | "fair";
  city: string;
  brand: string;
  description: string;
  images: string[];
  specs: Record<string, string>;
  sellerName: string;
  sellerPhone: string;
  sellerId: string;
  createdAt: string;
  delivery: boolean;
  deliveryType?: "pickup" | "home" | "both";
}

export interface SellerReview {
  id: string;
  reviewerName: string;
  rating: number;
  text: string;
  date: string;
}

export interface SellerInfo {
  id: string;
  name: string;
  phone: string;
  isVerified: boolean;
  rating: number;
  completedSales: number;
  reviews: SellerReview[];
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  image?: string;
  timestamp: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  productId: string;
  productTitle: string;
  productImage: string;
  productPrice: number;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  messages: Message[];
  lastUpdated: string;
  blocked: boolean;
  reported: boolean;
}

const initialUsedProducts: UsedProduct[] = [
  {
    id: "used-gaming-pc-1",
    title: "Ultra Gaming PC RTX 4070, Ryzen 5 7600X",
    type: "pc",
    price: 13_500_000,
    condition: "excellent",
    city: "Toshkent",
    brand: "Custom",
    description: "Ushbu o'yin kompyuteri a'lo holatda, barcha zamonaviy o'yinlarni ultra grafikada bemalol ko'tara oladi. Faqat sifatli komponentlardan yig'ilgan. Termopastasi yaqinda yangilangan, changlardan tozalangan. Ishlashi kafolatlangan va judayam jim ishlaydi.",
    images: ["/used_gaming_pc.png", "/used_office_pc.png"],
    specs: {
      "Protsessor": "AMD Ryzen 5 7600X (6 yadroli, 4.7 GHz)",
      "Videokarta": "NVIDIA GeForce RTX 4070 12GB",
      "Operativ xotira": "Corsair Vengeance DDR5 32GB 5600MHz",
      "SSD xotira": "Samsung 980 Pro 1TB NVMe M.2",
      "Ona plata": "MSI MAG B650 Tomahawk WiFi",
      "Quvvat bloki": "DeepCool PM850D 850W Gold",
      "Korpus": "NZXT H5 Flow RGB Black"
    },
    sellerName: "Dilshod",
    sellerPhone: "+998 90 987 65 43",
    sellerId: "system-mock-user-1",
    createdAt: "2026-06-01",
    delivery: true
  },
  {
    id: "used-gaming-laptop-1",
    title: "ASUS ROG Strix G16 (2025) i7-13650HX, RTX 4060",
    type: "laptop",
    price: 11_900_000,
    condition: "excellent",
    city: "Samarqand",
    brand: "ASUS",
    description: "Noutbuk deyarli yangi holatda, hech qanday tirnalgan yoki singan joylari yo'q. O'qish, og'ir dasturlash va zamonaviy o'yinlar uchun juda mos keladi. Ekran 165Hz IPS juda tiniq va yorqin ranglarni beradi. Karobka-dokumentlari to'liq va original zaryadlash moslamasi bor. Batareya quvvati 95% sog'lom.",
    images: ["/used_gaming_laptop.png", "/used_ultrabook_laptop.png"],
    specs: {
      "Protsessor": "Intel Core i7-13650HX (14 yadroli, up to 4.9 GHz)",
      "Videokarta": "NVIDIA GeForce RTX 4060 8GB GDDR6",
      "Ekran": "16\" WUXGA (1920x1200) 165Hz IPS",
      "Operativ xotira": "16GB DDR5 4800MHz",
      "SSD xotira": "512GB PCIe NVMe M.2",
      "Kafolat holati": "Faqat 3 oy ehtiyotkorlik bilan ishlatilgan, xalqaro kafolati bor."
    },
    sellerName: "Sardor",
    sellerPhone: "+998 93 111 22 33",
    sellerId: "system-mock-user-2",
    createdAt: "2026-05-30",
    delivery: false
  },
  {
    id: "used-office-pc-1",
    title: "Minimal Ish/Ofis Kompyuteri i5-10400",
    type: "pc",
    price: 3_400_000,
    condition: "good",
    city: "Farg'ona",
    brand: "Custom",
    description: "Ofis ishlari, 1C dasturlash, Photoshop va masofaviy ta'lim olish uchun ideal kompyuter. Juda tez ishlaydi, tizim yangi SSD xotiraga o'rnatilgan. Hech qanday kamchiligi yo'q, uyda ishlatilgan. Monitor, klaviatura va sichqoncha sovg'a tariqasida qo'shib beriladi.",
    images: ["/used_office_pc.png"],
    specs: {
      "Protsessor": "Intel Core i5-10400 (6 yadroli, up to 4.3 GHz)",
      "Operativ xotira": "16GB DDR4 3200MHz",
      "SSD xotira": "Lexar 480GB 2.5\" SATA",
      "Ona plata": "H510M-K ASUS",
      "Quvvat bloki": "500W Standard",
      "Monitor": "Samsung 22\" IPS Full HD"
    },
    sellerName: "Ravshan",
    sellerPhone: "+998 99 456 12 34",
    sellerId: "system-mock-user-3",
    createdAt: "2026-06-02",
    delivery: true
  },
  {
    id: "used-laptop-2",
    title: "MacBook Air M1 8/256GB Silver",
    type: "laptop",
    price: 7_600_000,
    condition: "good",
    city: "Toshkent",
    brand: "Apple",
    description: "MacBook Air M1 sotiladi. Rangi kumushrang (Silver). Holati yaxshi, korpusida mayda ishlatish izlari va tirnalgan joylari bor, lekin ekrani va ishlashi butunlay ideal. Batareya quvvati 88% sog'lom, 340 zaryadlash tsikli. Komplektda faqat noutbuk va original zaryadkasi bor.",
    images: ["/used_ultrabook_laptop.png"],
    specs: {
      "Protsessor": "Apple M1 (8 yadroli)",
      "Ekran": "13.3\" Retina IPS (2560x1600) True Tone",
      "Operativ xotira": "8GB Unified Memory",
      "SSD xotira": "256GB Apple High-Speed SSD",
      "Batareya holati": "88% sog'lom, zaryadi kun bo'yi yetadi"
    },
    sellerName: "Shahzod",
    sellerPhone: "+998 97 777 88 99",
    sellerId: "system-mock-user-4",
    createdAt: "2026-05-28",
    delivery: true
  },
  {
    id: "used-gaming-laptop-2",
    title: "Lenovo Legion 5 R7-5800H, RTX 3060",
    type: "laptop",
    price: 8_900_000,
    condition: "good",
    city: "Buxoro",
    brand: "Lenovo",
    description: "Gaming Lenovo Legion 5 sotiladi. Asosan o'yinlar o'ynash va 3D renderlar qilish uchun uy sharoitida ishlatilgan. Juda baquvvat sovutish tizimiga ega, qizib ketmaydi. Monitorida dog'lari yo'q, hamma klavishlari va portlari ishlaydi. Narxini kelishamiz.",
    images: ["/used_gaming_laptop.png"],
    specs: {
      "Protsessor": "AMD Ryzen 7 5800H (8 yadroli, up to 4.4 GHz)",
      "Videokarta": "NVIDIA GeForce RTX 3060 6GB (130W TDP)",
      "Operativ xotira": "16GB DDR4 Dual-Channel",
      "SSD xotira": "1TB NVMe M.2 PCIe SSD",
      "Ekran": "15.6\" IPS 165Hz sRGB 100% G-Sync"
    },
    sellerName: "Nodir",
    sellerPhone: "+998 94 222 33 44",
    sellerId: "system-mock-user-5",
    createdAt: "2026-05-29",
    delivery: false
  },
  {
    id: "used-pc-3",
    title: "Tashqi kartali o'yin PC GTX 1660 Super",
    type: "pc",
    price: 4_900_000,
    condition: "fair",
    city: "Andijon",
    brand: "Custom",
    description: "Byudjetli o'yin kompyuteri sotiladi. GTA 5, CS:GO, PUBG, Dota 2 kabi o'yinlarni o'rta-yuqori sozlamalarda 60+ FPS bilan bemalol o'ynasa bo'ladi. Holati o'rtacha (korpusning orqa qopqog'ida biroz egilgan joyi bor, lekin ishlashiga daxli yo'q). Barcha tekshiruvlarga ruxsat beriladi.",
    images: ["/used_gaming_pc.png"],
    specs: {
      "Protsessor": "Intel Core i5-9400F (6 yadroli, up to 4.1 GHz)",
      "Videokarta": "NVIDIA GeForce GTX 1660 Super 6GB GDDR6",
      "Operativ xotira": "16GB DDR4 2666MHz",
      "SSD xotira": "240GB High-Speed SSD + 1TB WD HDD",
      "Ona plata": "Gigabyte H310M Ultra Durability"
    },
    sellerName: "Jasur",
    sellerPhone: "+998 93 444 55 66",
    sellerId: "system-mock-user-6",
    createdAt: "2026-05-25",
    delivery: true
  }
];

const initialSellers: SellerInfo[] = [
  {
    id: "system-mock-user-1",
    name: "Dilshod",
    phone: "+998 90 987 65 43",
    isVerified: true,
    rating: 4.9,
    completedSales: 32,
    reviews: [
      { id: "rev-1", reviewerName: "Bahodir", rating: 5, text: "Kompyuter ajoyib holatda yetib keldi. Dilshod juda e'tiborli va halol yigit ekan. Tavsiya qilaman!", date: "2026-05-20" },
      { id: "rev-2", reviewerName: "Alisher", rating: 5, text: "Sifat va tezkorlik a'lo darajada. Mahsulot rasmda ko'rsatilganidek va muammosiz.", date: "2026-05-25" }
    ]
  },
  {
    id: "system-mock-user-2",
    name: "Sardor",
    phone: "+998 93 111 22 33",
    isVerified: true,
    rating: 4.8,
    completedSales: 15,
    reviews: [
      { id: "rev-3", reviewerName: "Malika", rating: 5, text: "Noutbuk ajoyib, deyarli yangidek. Kelishilgan narxda sotib oldim. Katta rahmat!", date: "2026-05-28" },
      { id: "rev-4", reviewerName: "Temur", rating: 4, text: "Yaxshi sotuvchi, muloqot qilish oson bo'ldi. Faqat yetkazib berish yo'qligi biroz noqulay.", date: "2026-05-29" }
    ]
  },
  {
    id: "system-mock-user-3",
    name: "Ravshan",
    phone: "+998 99 456 12 34",
    isVerified: false,
    rating: 4.2,
    completedSales: 3,
    reviews: [
      { id: "rev-5", reviewerName: "Farrux", rating: 4, text: "Ofis kompyuterini oldim, hammasi yaxshi. Ishlash tezligi qoniqarli.", date: "2026-06-01" }
    ]
  },
  {
    id: "system-mock-user-4",
    name: "Shahzod",
    phone: "+998 97 777 88 99",
    isVerified: true,
    rating: 4.7,
    completedSales: 28,
    reviews: [
      { id: "rev-6", reviewerName: "Madina", rating: 5, text: "Macbook Air juda toza saqlangan ekan. Shahzod hamma narsani batafsil tushuntirdi.", date: "2026-05-22" }
    ]
  },
  {
    id: "system-mock-user-5",
    name: "Nodir",
    phone: "+998 94 222 33 44",
    isVerified: false,
    rating: 4.5,
    completedSales: 6,
    reviews: [
      { id: "rev-7", reviewerName: "Otabek", rating: 4.5, text: "Legion noutbuki sotib olindi. Narxi sifatiga mos.", date: "2026-05-28" }
    ]
  },
  {
    id: "system-mock-user-6",
    name: "Jasur",
    phone: "+998 93 444 55 66",
    isVerified: true,
    rating: 4.6,
    completedSales: 12,
    reviews: [
      { id: "rev-8", reviewerName: "Rustam", rating: 4, text: "GTX 1660 li kompyuterni sotib oldim. Narxiga yarasha yaxshi o'yin o'ynasa bo'ladi.", date: "2026-05-26" }
    ]
  }
];

const MOCK_CHAT_MESSAGES = [
  "Assalomu alaykum! E'loningiz bo'yicha yozgandim.",
  "Assalomu alaykum, ha eshitaman. Nima savollaringiz bor?",
  "Kompyuterni oxirgi narxi qancha bo'ladi? Yana biroz tushib berasizmi?",
  "Ukajon, narxi e'londa juda yaxshi ko'rsatilgan. Kelishsak ozgina o'tib beraman, lekin ko'p emas.",
  "Yetkazib berish (dostavka) imkoniyati bormi?",
  "Ha, Toshkent bo'ylab dostavka qilib berishim mumkin. Viloyatlarga BTS orqali jo'nataman.",
  "Tushunarli, ertaga borib ko'rsam bo'ladimi?",
  "Albatta, bemalol. Kunduzi soat 10:00 dan keyin telefon qilsangiz, manzillarni tushuntiraman."
];

const PRODUCTS_KEY = "pc_builder_used_products";
const SELLERS_KEY = "pc_builder_sellers";
const CHATS_KEY = "pc_builder_chats";

// PRODUCT UTILS
export const getUsedProducts = (): UsedProduct[] => {
  if (typeof window === "undefined") return initialUsedProducts;
  const stored = localStorage.getItem(PRODUCTS_KEY);
  if (!stored) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(initialUsedProducts));
    return initialUsedProducts;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return initialUsedProducts;
  }
};

export const saveUsedProducts = (products: UsedProduct[]): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
};

export const getUsedProductById = (id: string): UsedProduct | undefined => {
  return getUsedProducts().find((p) => p.id === id);
};

export const deleteUsedProduct = (id: string): boolean => {
  const products = getUsedProducts();
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  saveUsedProducts(filtered);
  return true;
};

// SELLER UTILS
export const getSellers = (): SellerInfo[] => {
  if (typeof window === "undefined") return initialSellers;
  const stored = localStorage.getItem(SELLERS_KEY);
  if (!stored) {
    localStorage.setItem(SELLERS_KEY, JSON.stringify(initialSellers));
    return initialSellers;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return initialSellers;
  }
};

export const saveSellers = (sellers: SellerInfo[]): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(SELLERS_KEY, JSON.stringify(sellers));
};

export const getSellerById = (id: string, defaultName = "Sotuvchi", defaultPhone = "+998 90 000 00 00"): SellerInfo => {
  const sellers = getSellers();
  let seller = sellers.find((s) => s.id === id);
  if (!seller) {
    // Create new seller profile if not found
    seller = {
      id,
      name: defaultName,
      phone: defaultPhone,
      isVerified: false,
      rating: 0,
      completedSales: 0,
      reviews: []
    };
    sellers.push(seller);
    saveSellers(sellers);
  }
  return seller;
};

export const verifySeller = (id: string): SellerInfo | undefined => {
  const sellers = getSellers();
  const idx = sellers.findIndex((s) => s.id === id);
  if (idx === -1) return undefined;
  sellers[idx].isVerified = true;
  saveSellers(sellers);
  return sellers[idx];
};

export const addSellerReview = (sellerId: string, rating: number, text: string, reviewerName: string): SellerInfo | undefined => {
  const sellers = getSellers();
  const idx = sellers.findIndex((s) => s.id === sellerId);
  if (idx === -1) return undefined;

  const newReview: SellerReview = {
    id: `rev-${Date.now()}`,
    reviewerName,
    rating,
    text,
    date: new Date().toISOString().split("T")[0]
  };

  const seller = sellers[idx];
  seller.reviews.unshift(newReview);
  
  // Recalculate average rating
  const totalRating = seller.reviews.reduce((sum, r) => sum + r.rating, 0);
  seller.rating = Number((totalRating / seller.reviews.length).toFixed(1));
  
  saveSellers(sellers);
  return seller;
};

// CHAT UTILS
export const getConversations = (userId: string): Conversation[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(CHATS_KEY);
  if (!stored) return [];
  try {
    const allConversations: Conversation[] = JSON.parse(stored);
    return allConversations.filter((c) => c.buyerId === userId || c.sellerId === userId);
  } catch (e) {
    return [];
  }
};

export const saveConversation = (convo: Conversation): void => {
  if (typeof window === "undefined") return;
  const stored = localStorage.getItem(CHATS_KEY);
  let allConversations: Conversation[] = [];
  if (stored) {
    try {
      allConversations = JSON.parse(stored);
    } catch (e) {
      allConversations = [];
    }
  }

  const idx = allConversations.findIndex((c) => c.id === convo.id);
  if (idx > -1) {
    allConversations[idx] = convo;
  } else {
    allConversations.unshift(convo);
  }
  localStorage.setItem(CHATS_KEY, JSON.stringify(allConversations));
};

export const startConversation = (
  productId: string, 
  buyerId: string, 
  buyerName: string
): Conversation => {
  const product = getUsedProductById(productId);
  if (!product) throw new Error("Mahsulot topilmadi");

  // Check if conversation already exists between this buyer and product
  const stored = localStorage.getItem(CHATS_KEY);
  let allConversations: Conversation[] = [];
  if (stored) {
    try {
      allConversations = JSON.parse(stored);
    } catch (e) {
      allConversations = [];
    }
  }

  const existing = allConversations.find(
    (c) => c.productId === productId && c.buyerId === buyerId
  );
  if (existing) return existing;

  // Otherwise, create a new conversation
  const newConvo: Conversation = {
    id: `convo-${productId}-${buyerId}-${Date.now()}`,
    productId,
    productTitle: product.title,
    productImage: product.images[0],
    productPrice: product.price,
    buyerId,
    buyerName,
    sellerId: product.sellerId,
    sellerName: product.sellerName,
    sellerPhone: product.sellerPhone,
    messages: [
      {
        id: `msg-${Date.now()}`,
        senderId: "system",
        text: `Suhbat boshlandi. Mahsulot: ${product.title}`,
        timestamp: new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }),
        read: true
      }
    ],
    lastUpdated: new Date().toISOString(),
    blocked: false,
    reported: false
  };

  allConversations.unshift(newConvo);
  localStorage.setItem(CHATS_KEY, JSON.stringify(allConversations));
  return newConvo;
};

export const sendMessage = (
  convoId: string, 
  senderId: string, 
  text: string, 
  image?: string
): Conversation | undefined => {
  if (typeof window === "undefined") return undefined;
  const stored = localStorage.getItem(CHATS_KEY);
  if (!stored) return undefined;

  try {
    const allConversations: Conversation[] = JSON.parse(stored);
    const idx = allConversations.findIndex((c) => c.id === convoId);
    if (idx === -1) return undefined;

    const convo = allConversations[idx];
    if (convo.blocked) return convo; // Cannot send to blocked conversation

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      senderId,
      text,
      image,
      timestamp: new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }),
      read: false
    };

    convo.messages.push(newMsg);
    convo.lastUpdated = new Date().toISOString();
    
    allConversations[idx] = convo;
    localStorage.setItem(CHATS_KEY, JSON.stringify(allConversations));

    // Simulate Automated Mock Reply if buyer sent a message to a mock seller
    if (senderId === convo.buyerId && convo.sellerId.startsWith("system-mock-user")) {
      setTimeout(() => {
        const storedReply = localStorage.getItem(CHATS_KEY);
        if (!storedReply) return;
        const currentConvList: Conversation[] = JSON.parse(storedReply);
        const currentConvoIdx = currentConvList.findIndex((c) => c.id === convoId);
        if (currentConvoIdx === -1) return;
        const currentConvo = currentConvList[currentConvoIdx];

        if (currentConvo.blocked) return;

        // Pick a random mock message response
        const randomMsg = MOCK_CHAT_MESSAGES[Math.floor(Math.random() * MOCK_CHAT_MESSAGES.length)];
        
        const autoReply: Message = {
          id: `msg-${Date.now() + 1}`,
          senderId: currentConvo.sellerId,
          text: autoReplyPrefix(currentConvo.sellerName, text) || randomMsg,
          timestamp: new Date().toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" }),
          read: false
        };

        currentConvo.messages.push(autoReply);
        currentConvo.lastUpdated = new Date().toISOString();
        currentConvList[currentConvoIdx] = currentConvo;
        localStorage.setItem(CHATS_KEY, JSON.stringify(currentConvList));

        // Dispatch a custom event to notify components that chat received an update
        window.dispatchEvent(new CustomEvent("pc_builder_chat_update", { detail: { convoId } }));
      }, 1500);
    }

    return convo;
  } catch (e) {
    return undefined;
  }
};

// Custom logic to yield smart mock replies depending on the buyer's query
const autoReplyPrefix = (sellerName: string, query: string): string | null => {
  const q = query.toLowerCase();
  if (q.includes("salom") || q.includes("assalomu alaykum")) {
    return `Assalomu alaykum! Men ${sellerName}man. E'lon yuzasidan yozganingiz uchun rahmat. Savollaringiz bormi?`;
  }
  if (q.includes("narx") || q.includes("qancha") || q.includes("tushib bera")) {
    return "Ha, haqiqiy xaridor uchun ozroq o'tib berishim mumkin. Kelishamiz. Qachon ko'rmoqchisiz?";
  }
  if (q.includes("dostavka") || q.includes("yetkazib")) {
    return "Toshkent shahrida bo'lsangiz, yandex taksidan jo'nataman yoki o'zim yetkazib bera olaman. Boshqa viloyatlarga BTS pochta orqali jo'nataman.";
  }
  if (q.includes("joy") || q.includes("manzil") || q.includes("ko'r")) {
    return "Telefon qilsangiz batafsil tushuntiraman, kelib bemalol tekshirib olishingiz mumkin.";
  }
  return null;
};

export const markAsRead = (convoId: string, userId: string): void => {
  if (typeof window === "undefined") return;
  const stored = localStorage.getItem(CHATS_KEY);
  if (!stored) return;

  try {
    const allConversations: Conversation[] = JSON.parse(stored);
    const idx = allConversations.findIndex((c) => c.id === convoId);
    if (idx === -1) return;

    const convo = allConversations[idx];
    convo.messages = convo.messages.map((m) => {
      if (m.senderId !== userId) {
        return { ...m, read: true };
      }
      return m;
    });

    allConversations[idx] = convo;
    localStorage.setItem(CHATS_KEY, JSON.stringify(allConversations));
    window.dispatchEvent(new CustomEvent("pc_builder_chat_update", { detail: { convoId } }));
  } catch (e) {
    // ignore
  }
};

export const blockConversation = (convoId: string, blocked: boolean): void => {
  if (typeof window === "undefined") return;
  const stored = localStorage.getItem(CHATS_KEY);
  if (!stored) return;

  try {
    const allConversations: Conversation[] = JSON.parse(stored);
    const idx = allConversations.findIndex((c) => c.id === convoId);
    if (idx === -1) return;

    allConversations[idx].blocked = blocked;
    localStorage.setItem(CHATS_KEY, JSON.stringify(allConversations));
    window.dispatchEvent(new CustomEvent("pc_builder_chat_update", { detail: { convoId } }));
  } catch (e) {
    // ignore
  }
};

export const reportSpam = (convoId: string): void => {
  if (typeof window === "undefined") return;
  const stored = localStorage.getItem(CHATS_KEY);
  if (!stored) return;

  try {
    const allConversations: Conversation[] = JSON.parse(stored);
    const idx = allConversations.findIndex((c) => c.id === convoId);
    if (idx === -1) return;

    allConversations[idx].reported = true;
    allConversations[idx].blocked = true; // Auto block reported chats
    localStorage.setItem(CHATS_KEY, JSON.stringify(allConversations));
    window.dispatchEvent(new CustomEvent("pc_builder_chat_update", { detail: { convoId } }));
  } catch (e) {
    // ignore
  }
};

export const getUnreadCount = (userId: string): number => {
  if (typeof window === "undefined") return 0;
  const stored = localStorage.getItem(CHATS_KEY);
  if (!stored) return 0;

  try {
    const allConversations: Conversation[] = JSON.parse(stored);
    const myConversations = allConversations.filter((c) => c.buyerId === userId || c.sellerId === userId);
    
    let count = 0;
    myConversations.forEach((convo) => {
      convo.messages.forEach((msg) => {
        if (msg.senderId !== userId && !msg.read) {
          count++;
        }
      });
    });
    return count;
  } catch (e) {
    return 0;
  }
};
