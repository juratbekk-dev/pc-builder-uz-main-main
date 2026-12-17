import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Gamepad2, 
  GraduationCap, 
  Briefcase, 
  Code2, 
  Palette, 
  Video, 
  Radio, 
  Building2, 
  Globe, 
  Sliders, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  RotateCcw, 
  ShoppingCart, 
  Eye, 
  Truck, 
  Cpu, 
  Layers, 
  ShieldCheck, 
  Bot, 
  AlertTriangle,
  Monitor,
  Laptop,
  HelpCircle,
  TrendingUp,
  Flame,
  Check
} from "lucide-react";
import { products, Product, formatPrice, getProductById } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { useCart } from "@/contexts/CartContext";
import { sendMessageToAI } from "@/lib/gemini";
import { toast } from "sonner";
import { Link, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// 10 User Goal Categories
export type GoalKey = 
  | "gaming" 
  | "study" 
  | "office" 
  | "programming" 
  | "design" 
  | "video3d" 
  | "streaming" 
  | "business" 
  | "everyday" 
  | "other";

interface GoalConfig {
  key: GoalKey;
  icon: React.ComponentType<{ className?: string }>;
  uzTitle: string;
  enTitle: string;
  ruTitle: string;
  uzDesc: string;
  enDesc: string;
  ruDesc: string;
  gradient: string;
}

const GOALS: GoalConfig[] = [
  {
    key: "gaming",
    icon: Gamepad2,
    uzTitle: "Gaming (O'yinlar)",
    enTitle: "Gaming",
    ruTitle: "Игры (Гейминг)",
    uzDesc: "CS2, Dota 2, Cyberpunk 2077, GTA V, AAA o'yinlar",
    enDesc: "High FPS competitive esports & AAA titles",
    ruDesc: "CS2, Dota 2, Cyberpunk 2077, GTA V и новинки",
    gradient: "from-cyan-500/20 to-blue-500/10",
  },
  {
    key: "study",
    icon: GraduationCap,
    uzTitle: "Maktab va O'qish",
    enTitle: "School and Studying",
    ruTitle: "Учеба и школа",
    uzDesc: "Onlayn darslar, taqdimotlar, referat, PDF va tadqiqot",
    enDesc: "Online classes, lectures, office documents, PDFs",
    ruDesc: "Онлайн-уроки, лекции, рефераты и исследования",
    gradient: "from-emerald-500/20 to-teal-500/10",
  },
  {
    key: "office",
    icon: Briefcase,
    uzTitle: "Ofis Ishlari",
    enTitle: "Office Work",
    ruTitle: "Офисная работа",
    uzDesc: "Word, Excel, CRM, 1C buxgalteriya, hujjatlar",
    enDesc: "Spreadsheets, documents, CRM, 1C accounting",
    ruDesc: "Word, Excel, 1С бухгалтерия, документооборот",
    gradient: "from-blue-500/20 to-indigo-500/10",
  },
  {
    key: "programming",
    icon: Code2,
    uzTitle: "Dasturlash va IT",
    enTitle: "Programming & Software Dev",
    ruTitle: "Программирование и разработка",
    uzDesc: "Web, Mobile, Backend, Docker, VS Code, AI/ML",
    enDesc: "Web, Mobile, Cloud, Containers, Machine Learning",
    ruDesc: "Web, Mobile, Docker, базы данных и нейросети",
    gradient: "from-purple-500/20 to-pink-500/10",
  },
  {
    key: "design",
    icon: Palette,
    uzTitle: "Grafik Dizayn va Foto",
    enTitle: "Graphic Design & Photo Editing",
    ruTitle: "Графический дизайн и фото",
    uzDesc: "Photoshop, Illustrator, Figma, CorelDRAW, rang aniqligi",
    enDesc: "Adobe Creative Cloud, Figma, color-accurate displays",
    ruDesc: "Photoshop, Illustrator, Figma, точная цветопередача",
    gradient: "from-rose-500/20 to-orange-500/10",
  },
  {
    key: "video3d",
    icon: Video,
    uzTitle: "Video Montaj va 3D",
    enTitle: "Video Editing & 3D Rendering",
    ruTitle: "Видеомонтаж и 3D рендеринг",
    uzDesc: "Premiere Pro, DaVinci, Blender, 4K/8K render",
    enDesc: "Heavy 4K video editing, VFX, 3D modeling & render",
    ruDesc: "Premiere Pro, DaVinci Resolve, Blender 3D, 4K видео",
    gradient: "from-amber-500/20 to-red-500/10",
  },
  {
    key: "streaming",
    icon: Radio,
    uzTitle: "Strim va Kontent",
    enTitle: "Streaming & Content Creation",
    ruTitle: "Стриминг и блогинг",
    uzDesc: "Twitch, YouTube, OBS Studio, ikki ekran, podkast",
    enDesc: "Live broadcasting, OBS hardware encoding, multi-monitors",
    ruDesc: "Трансляции на Twitch/YouTube, OBS, захват видео",
    gradient: "from-violet-500/20 to-purple-500/10",
  },
  {
    key: "business",
    icon: Building2,
    uzTitle: "Biznes va Boshqaruv",
    enTitle: "Business & Professional Work",
    ruTitle: "Бизнес и аналитика",
    uzDesc: "Moliya, ma'lumotlar tahlili, ERP, xavfsizlik",
    enDesc: "Enterprise software, financial modeling, high security",
    ruDesc: "Финансовый анализ, базы данных, высокая надежность",
    gradient: "from-sky-500/20 to-cyan-500/10",
  },
  {
    key: "everyday",
    icon: Globe,
    uzTitle: "Kundalik Foydalanish",
    enTitle: "Everyday Use",
    ruTitle: "Повседневное использование",
    uzDesc: "Internet, YouTube 4K, filmlar, ijtimoiy tarmoqlar",
    enDesc: "Web browsing, 4K streaming movies, social media",
    ruDesc: "Просмотр 4K видео, интернет-серфинг, социальные сети",
    gradient: "from-emerald-500/20 to-green-500/10",
  },
  {
    key: "other",
    icon: Sliders,
    uzTitle: "Boshqa Maqsadlar",
    enTitle: "Other / Custom Needs",
    ruTitle: "Другие цели",
    uzDesc: "Maxsus dasturlar yoki individual talablar",
    enDesc: "Specialized software or unique custom demands",
    ruDesc: "Специализированные программы или особые задачи",
    gradient: "from-zinc-500/20 to-slate-500/10",
  },
];

export interface RecommendationResult {
  id: string;
  type: "best_match" | "budget_saver" | "performance_upgrade";
  title: string;
  category: "prebuilt" | "laptop";
  image: string;
  price: number;
  cpu: string;
  gpu: string;
  ram: string;
  storage: string;
  fitExplanationUz: string;
  fitExplanationRu: string;
  fitExplanationEn: string;
  upgradePotentialUz: string;
  upgradePotentialRu: string;
  upgradePotentialEn: string;
  sellerName: string;
  deliveryCost: number;
  inStock: boolean;
  gamingFps?: Record<string, number>;
  componentIds?: string[];
  specs: Record<string, string>;
}

export default function Recommendations() {
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { selectedRegion, deliveryCost } = useLocationContext();
  const { addToCart } = useCart();

  // Current Step: 1 (Main Goal), 2 (Follow-up Questions), 3 (Budget & Device), 4 (Recommendations Results)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Selected Goals (multi-select allowed)
  const [selectedGoals, setSelectedGoals] = useState<GoalKey[]>(["gaming"]);

  // Step 2: Dynamic Answers
  // Gaming
  const [gamingGames, setGamingGames] = useState<string[]>(["CS2", "GTA V"]);
  const [gamingTargetFps, setGamingTargetFps] = useState<string>("1080p_high");
  // Studying
  const [studyApps, setStudyApps] = useState<string[]>(["Office", "Zoom"]);
  // Programming
  const [devStacks, setDevStacks] = useState<string[]>(["Web", "VS Code"]);
  // Design
  const [designApps, setDesignApps] = useState<string[]>(["Photoshop", "Figma"]);
  // Video & 3D
  const [videoResolution, setVideoResolution] = useState<string>("1080p");
  const [videoSoftware, setVideoSoftware] = useState<string[]>(["Premiere Pro"]);
  // Office
  const [officeWorkload, setOfficeWorkload] = useState<string>("mixed");
  // Other text
  const [otherDetails, setOtherDetails] = useState<string>("");

  // Step 3: Budget & Device Preference
  const [budget, setBudget] = useState<number>(12_000_000);
  const [customBudgetInput, setCustomBudgetInput] = useState<string>("12000000");
  const [devicePreference, setDevicePreference] = useState<"desktop" | "laptop" | "either">("either");

  // Step 4: Loading & Generated Recommendations
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [budgetAlertMessage, setBudgetAlertMessage] = useState<string | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);

  // Build Configuration Modal
  const [selectedBuildModal, setSelectedBuildModal] = useState<RecommendationResult | null>(null);

  // Toggle goal selection in Step 1
  const toggleGoal = (key: GoalKey) => {
    setSelectedGoals((prev) => {
      if (prev.includes(key)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((k) => k !== key);
      } else {
        return [...prev, key];
      }
    });
  };

  // Budget preset handlers
  const budgetPresets = [
    { label: "3.5 mln", amount: 3_500_000 },
    { label: "6.5 mln", amount: 6_500_000 },
    { label: "12 mln", amount: 12_000_000 },
    { label: "18 mln", amount: 18_000_000 },
    { label: "25+ mln", amount: 26_000_000 },
  ];

  const handleBudgetChange = (val: number) => {
    setBudget(val);
    setCustomBudgetInput(String(val));
  };

  const handleCustomBudgetInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "");
    setCustomBudgetInput(raw);
    const parsed = Number(raw) || 0;
    setBudget(parsed);
  };

  // Core Rule-Based Recommendation Generator
  const generateRecommendations = async () => {
    setIsLoading(true);
    setStep(4);
    setBudgetAlertMessage(null);
    setAiNote(null);

    const hasGaming = selectedGoals.includes("gaming");
    const hasVideo3d = selectedGoals.includes("video3d");
    const hasDev = selectedGoals.includes("programming");
    const hasDesign = selectedGoals.includes("design");
    const hasStudy = selectedGoals.includes("study");
    const hasOffice = selectedGoals.includes("office");

    const effectiveDelivery = deliveryCost ?? 30_000;

    // Check if budget is critically low for high-end gaming/render
    if (budget < 6_000_000 && (hasGaming && gamingTargetFps === "4k_ultra" || hasVideo3d && videoResolution === "4k")) {
      setBudgetAlertMessage(
        language === "uz"
          ? "Siz tanlagan 4K Ultra o'yinlar yoki og'ir 3D render talabi uchun kiritilgan byudjet kamlik qiladi (zamonaviy 4K videokartalarning o'zi 12-25 mln so'm). Shunga qaramay, sizning mablag'ingizga eng yaqin bo'lgan ishonchli kompyuterlarni taqdim etamiz."
          : language === "ru"
          ? "Для выбранных требований 4K Ultra игр или тяжелого 3D рендеринга указанный бюджет недостаточен. Мы подобрали самые надежные варианты в рамках вашего бюджета и ближайшие альтернативы."
          : "The specified budget is below the requirements for 4K Ultra gaming or heavy 3D rendering. We've matched the best viable choices within and closest to your budget."
      );
    }

    const results: RecommendationResult[] = [];

    // Helper: Map prebuilts & laptops to RecommendationResult
    const laptopRog = products.find((p) => p.id === "laptop-rog-strix-g16")!;
    const laptopLegion = products.find((p) => p.id === "laptop-legion-pro-5")!;
    const laptopVictus = products.find((p) => p.id === "laptop-victus-15")!;
    const laptopThinkpad = products.find((p) => p.id === "laptop-thinkpad-e16")!;
    const laptopMacbook = products.find((p) => p.id === "laptop-macbook-air-m2")!;
    const laptopVivobook = products.find((p) => p.id === "laptop-asus-vivobook-15")!;

    const pcUltra = products.find((p) => p.id === "prebuilt-gaming-ultra")!;
    const pcPro = products.find((p) => p.id === "prebuilt-gaming-pro")!;
    const pcEntry = products.find((p) => p.id === "prebuilt-gaming-entry")!;
    const pcOffice = products.find((p) => p.id === "prebuilt-office-pro")!;

    // Case 1: Ultra High-End Budget (>= 20M UZS)
    if (budget >= 20_000_000) {
      if (devicePreference === "laptop") {
        results.push({
          id: laptopLegion.id,
          type: "best_match",
          title: laptopLegion.name,
          category: "laptop",
          image: laptopLegion.image,
          price: laptopLegion.price,
          cpu: "AMD Ryzen 7 7745HX (8C/16T, 5.1GHz)",
          gpu: "NVIDIA GeForce RTX 4070 8GB (140W)",
          ram: "32 GB DDR5 5200MHz",
          storage: "1 TB NVMe M.2 Gen4",
          fitExplanationUz: "240Hz 2.5K HDR ajoyib ekran va kuchli RTX 4070 videokartasi bilan ham o'yinlar, ham video montaj va 3D render uchun eng quvvatli ko'chma variant.",
          fitExplanationRu: "Мощный мобильный флагман с экраном 2.5K 240Hz и RTX 4070 для бескомпромиссного гейминга и 3D рендера.",
          fitExplanationEn: "Top mobile workstation featuring 2.5K 240Hz display and full-power RTX 4070 for AAA gaming and rendering.",
          upgradePotentialUz: "Kelajakda ikkinchi M.2 SSD qo'shish va 64GB gacha RAM o'rnatish imkoniyati bor.",
          upgradePotentialRu: "Возможность расширения RAM до 64GB и установка второго M.2 SSD.",
          upgradePotentialEn: "RAM expandable up to 64GB and dual M.2 SSD slot available.",
          sellerName: "TechnoMart UZ",
          deliveryCost: effectiveDelivery,
          inStock: true,
          gamingFps: laptopLegion.gamingFps,
          specs: laptopLegion.specs,
        });
      } else {
        results.push({
          id: pcUltra.id,
          type: "best_match",
          title: pcUltra.name,
          category: "prebuilt",
          image: pcUltra.image,
          price: pcUltra.price,
          cpu: "Intel Core i9-14900K (24C/32T, 6.0GHz)",
          gpu: "NVIDIA GeForce RTX 4090 24GB GDDR6X",
          ram: "64 GB DDR5 6000MHz",
          storage: "2 TB Samsung 990 PRO Gen4",
          fitExplanationUz: "Bozordagi eng kuchli komponentlar asosida yig'ilgan tizim. 4K Ultra o'yinlar, professional montaj va og'ir IT vazifalarda maksimal samaradorlik kafolatlanadi.",
          fitExplanationRu: "Флагманская сборка на базе RTX 4090 и i9-14900K для максимального FPS в 4K и профессиональных задач.",
          fitExplanationEn: "Absolute flagship build with RTX 4090 & i9-14900K built for maximum 4K FPS and extreme workloads.",
          upgradePotentialUz: "1000W Gold blok va Z790 ona platasi har qanday kelgusi apparat yangilanishlariga to'liq tayyor.",
          upgradePotentialRu: "Блок питания на 1000W и плата Z790 готовы к любым будущим апгрейдам.",
          upgradePotentialEn: "1000W Gold PSU and Z790 platform ready for all future hardware advancements.",
          sellerName: "TechnoMart UZ",
          deliveryCost: effectiveDelivery,
          inStock: true,
          gamingFps: pcUltra.gamingFps,
          componentIds: pcUltra.buildComponents,
          specs: pcUltra.specs,
        });

        results.push({
          id: pcPro.id,
          type: "budget_saver",
          title: pcPro.name,
          category: "prebuilt",
          image: pcPro.image,
          price: pcPro.price,
          cpu: "Intel Core i7-14700K (20C/28T)",
          gpu: "RTX 4070 Ti 12GB GDDR6X",
          ram: "32 GB DDR5 5600MHz",
          storage: "2 TB Samsung 990 PRO NVMe",
          fitExplanationUz: "Narx va sifat jihatidan ideal muqobil. 2K/4K o'yinlar va dizayn uchun deyarli bir xil qulaylikni arzonroq narxda beradi.",
          fitExplanationRu: "Сбалансированная мощь: RTX 4070 Ti и 32GB DDR5 обеспечивают максимальную плавность при разумной экономии.",
          fitExplanationEn: "Smart high-end alternative offering exceptional 1440p/4K performance while saving millions of sum.",
          upgradePotentialUz: "RAMni 64GB ga oshirish va qo'shimcha SSD o'rnatish oson.",
          upgradePotentialRu: "Легкий апгрейд до 64GB ОЗУ и установка дополнительных накопителей.",
          upgradePotentialEn: "Easily expandable to 64GB RAM with extra PCIe Gen4 slots.",
          sellerName: "CompShop.uz",
          deliveryCost: effectiveDelivery,
          inStock: true,
          gamingFps: pcPro.gamingFps,
          componentIds: pcPro.buildComponents,
          specs: pcPro.specs,
        });
      }
    } 
    // Case 2: Mid-to-High Range (10M - 20M UZS)
    else if (budget >= 10_000_000) {
      if (devicePreference === "laptop") {
        results.push({
          id: laptopRog.id,
          type: "best_match",
          title: laptopRog.name,
          category: "laptop",
          image: laptopRog.image,
          price: laptopRog.price,
          cpu: "Intel Core i7-13650HX (14C/20T)",
          gpu: "NVIDIA RTX 4060 8GB GDDR6 (140W)",
          ram: "16 GB DDR5 4800MHz",
          storage: "512 GB NVMe Gen4 SSD",
          fitExplanationUz: "165Hz IPS ekran va 140W to'liq quvvatli RTX 4060 videokartasi CS2, GTA V va montaj dasturlarini a'lo darajada bajaradi.",
          fitExplanationRu: "Полноценная RTX 4060 на 140W и экран 165Hz гарантируют стабильно высокий FPS и быструю работу софта.",
          fitExplanationEn: "Full-power 140W RTX 4060 and 165Hz display deliver incredible gaming and creator smoothness.",
          upgradePotentialUz: "Qo'shimcha SSD sloti bor, RAMni 32GB ga yangilash mumkin.",
          upgradePotentialRu: "Свободный слот под второй SSD и замена RAM до 32GB.",
          upgradePotentialEn: "Second M.2 slot and upgradable RAM up to 32GB.",
          sellerName: "GamerZone UZ",
          deliveryCost: 0,
          inStock: true,
          gamingFps: laptopRog.gamingFps,
          specs: laptopRog.specs,
        });

        results.push({
          id: laptopVictus.id,
          type: "budget_saver",
          title: laptopVictus.name,
          category: "laptop",
          image: laptopVictus.image,
          price: laptopVictus.price,
          cpu: "Intel Core i5-13420H (8C/12T)",
          gpu: "NVIDIA RTX 3050 6GB GDDR6",
          ram: "16 GB DDR4 3200MHz",
          storage: "512 GB NVMe SSD",
          fitExplanationUz: "Byudjetingizni tejaydigan, lekin o'qish, kod yozish va kiber-sport o'yinlariga bemalol yetadigan qulay noutbuk.",
          fitExplanationRu: "Доступный игровой ноутбук для учебы, программирования и комфортной игры на средних настройках.",
          fitExplanationEn: "Budget-friendly gaming laptop perfect for coding, studying, and solid 1080p gaming.",
          upgradePotentialUz: "SSD xotirani 1TB yoki 2TB ga oshirish mumkin.",
          upgradePotentialRu: "Возможность замены SSD на 1TB/2TB.",
          upgradePotentialEn: "SSD upgradeable to 1TB or 2TB.",
          sellerName: "TechnoMart UZ",
          deliveryCost: effectiveDelivery,
          inStock: true,
          gamingFps: laptopVictus.gamingFps,
          specs: laptopVictus.specs,
        });
      } else {
        // Desktop PC recommendations for 10M - 20M
        results.push({
          id: pcEntry.id,
          type: "best_match",
          title: pcEntry.name,
          category: "prebuilt",
          image: pcEntry.image,
          price: pcEntry.price,
          cpu: "AMD Ryzen 5 7600X (6C/12T, 5.3GHz AM5)",
          gpu: "NVIDIA GeForce RTX 4060 8GB GDDR6",
          ram: "16 GB DDR5 5200MHz",
          storage: "1 TB WD Black SN850X Gen4",
          fitExplanationUz: "AM5 zamonaviy platformasi va RTX 4060 videokartasi 1080p va 2K formatda barcha o'yinlarni yuqori FPS bilan ko'taradi. Dasturlash va render uchun ham juda mos.",
          fitExplanationRu: "Платформа AM5 и RTX 4060 обеспечивают отличную производительность в играх 1080p/1440p и быструю компиляцию кода.",
          fitExplanationEn: "Modern AM5 platform with RTX 4060 provides exceptional 1080p/1440p gaming and fast dev compile times.",
          upgradePotentialUz: "AM5 soketi tufayli kelgusida protsessorni Ryzen 7 yoki 9 ga, RAMni esa 64GB ga hech qanday qiyinchiliksiz oshirasiz.",
          upgradePotentialRu: "Сокет AM5 гарантирует легкий апгрейд на Ryzen 7/9 и 64GB DDR5 в будущем.",
          upgradePotentialEn: "Future-proof AM5 socket allows seamless drop-in upgrades for next-gen CPUs.",
          sellerName: "TechnoMart UZ",
          deliveryCost: effectiveDelivery,
          inStock: true,
          gamingFps: pcEntry.gamingFps,
          componentIds: pcEntry.buildComponents,
          specs: pcEntry.specs,
        });

        results.push({
          id: pcPro.id,
          type: "performance_upgrade",
          title: pcPro.name,
          category: "prebuilt",
          image: pcPro.image,
          price: pcPro.price,
          cpu: "Intel Core i7-14700K (20C/28T)",
          gpu: "RTX 4070 Ti 12GB GDDR6X",
          ram: "32 GB DDR5 5600MHz",
          storage: "2 TB Samsung 990 PRO NVMe",
          fitExplanationUz: "Agar kelajak uchun yana bir oz mablag' qo'shsangiz, 2K/4K o'yinlar va og'ir grafik tahrirlashda mutlaqo to'siqsiz tezlikka ega bo'lasiz.",
          fitExplanationRu: "Рекомендованный апгрейд: RTX 4070 Ti и 32GB RAM снимут любые ограничения на долгие годы вперед.",
          fitExplanationEn: "Recommended step-up build: RTX 4070 Ti with 32GB DDR5 eliminates all bottlenecks.",
          upgradePotentialUz: "Maksimal unumdorlik va kengaytirish imkoniyati.",
          upgradePotentialRu: "Максимальный запас прочности платформы.",
          upgradePotentialEn: "Ultimate headroom for professional workloads.",
          sellerName: "CompShop.uz",
          deliveryCost: effectiveDelivery,
          inStock: true,
          gamingFps: pcPro.gamingFps,
          componentIds: pcPro.buildComponents,
          specs: pcPro.specs,
        });
      }
    } 
    // Case 3: Entry / Budget (< 10M UZS)
    else {
      if (devicePreference === "laptop") {
        results.push({
          id: laptopVictus.id,
          type: "best_match",
          title: laptopVictus.name,
          category: "laptop",
          image: laptopVictus.image,
          price: laptopVictus.price,
          cpu: "Intel Core i5-13420H (8 yadroli)",
          gpu: "NVIDIA RTX 3050 6GB GDDR6",
          ram: "16 GB DDR4 3200MHz",
          storage: "512 GB NVMe SSD",
          fitExplanationUz: "Ushbu byudjetda diskret videokartaga ega eng yaxshi noutbuk. Kiber-sport o'yinlari, o'qish va kod yozish uchun to'liq mos keladi.",
          fitExplanationRu: "Лучший ноутбук с дискретной видеокартой в данном сегменте. Отлично подходит для учебы и онлайн-игр.",
          fitExplanationEn: "Best value dedicated GPU laptop in this price range, great for school, programming, and esports.",
          upgradePotentialUz: "Xotirasini 1TB SSD ga kengaytirish mumkin.",
          upgradePotentialRu: "Возможность расширения накопителя до 1TB SSD.",
          upgradePotentialEn: "Storage expandable to 1TB NVMe SSD.",
          sellerName: "TechnoMart UZ",
          deliveryCost: effectiveDelivery,
          inStock: true,
          gamingFps: laptopVictus.gamingFps,
          specs: laptopVictus.specs,
        });

        results.push({
          id: laptopThinkpad.id,
          type: "budget_saver",
          title: laptopThinkpad.name,
          category: "laptop",
          image: laptopThinkpad.image,
          price: laptopThinkpad.price,
          cpu: "Intel Core i5-1335U (10 yadroli)",
          gpu: "Intel Iris Xe Graphics",
          ram: "16 GB DDR4 3200MHz",
          storage: "512 GB NVMe SSD",
          fitExplanationUz: "Agar o'yinlar emas, balki qulay klaviatura, 8-10 soatlik batareya va chidamlilik kerak bo'lsa, bu noutbuk tengsiz tanlovdir.",
          fitExplanationRu: "Идеально для офиса, работы с текстами и кодом: удобная клавиатура ThinkPad и батарея до 10 часов.",
          fitExplanationEn: "Legendary ThinkPad ergonomics, long battery life, and durable chassis for study and office.",
          upgradePotentialUz: "RAM va SSD ni yangilash mumkin.",
          upgradePotentialRu: "Возможность увеличения ОЗУ и SSD.",
          upgradePotentialEn: "Upgradable memory and storage slots.",
          sellerName: "TechnoMart UZ",
          deliveryCost: effectiveDelivery,
          inStock: true,
          specs: laptopThinkpad.specs,
        });
      } else {
        // Desktop PC recommendations for budget
        results.push({
          id: pcOffice.id,
          type: "best_match",
          title: pcOffice.name,
          category: "prebuilt",
          image: pcOffice.image,
          price: pcOffice.price,
          cpu: "Intel Core i3-10100 (4C/8T, 4.3GHz)",
          gpu: "Intel UHD Graphics 630",
          ram: "8 GB DDR4 3200MHz",
          storage: "256 GB NVMe M.2 SSD",
          fitExplanationUz: "Ofis ishlari, Word, Excel, 1C buxgalteriya, zoom darslari va internet uchun eng arzon, jim va ishonchli tizim.",
          fitExplanationRu: "Надежный и бесшумный рабочий ПК для офиса, учебы, 1С бухгалтерии и серфинга в интернете.",
          fitExplanationEn: "Quiet, reliable desktop tailored for office software, school tasks, zoom, and everyday multitasking.",
          upgradePotentialUz: "Keyinchalik RAMni 16GB ga va SSDni 1TB ga oshirish juda oson.",
          upgradePotentialRu: "Простой апгрейд: установка дискретной видеокарты, добавление RAM до 16GB и SSD.",
          upgradePotentialEn: "Easy upgrade path: add low-profile GPU, expand RAM to 16GB, or add extra storage.",
          sellerName: "TechnoMart UZ",
          deliveryCost: effectiveDelivery,
          inStock: true,
          componentIds: pcOffice.buildComponents,
          specs: pcOffice.specs,
        });

        results.push({
          id: pcEntry.id,
          type: "performance_upgrade",
          title: pcEntry.name,
          category: "prebuilt",
          image: pcEntry.image,
          price: pcEntry.price,
          cpu: "AMD Ryzen 5 7600X (6C/12T)",
          gpu: "NVIDIA RTX 4060 8GB GDDR6",
          ram: "16 GB DDR5 5200MHz",
          storage: "1 TB WD Black NVMe",
          fitExplanationUz: "Kiber-sport o'yinlari va og'ir dasturlarni xohlasangiz, byudjetni biroz oshirib to'liq zamonaviy AM5 o'yin tizimiga ega bo'lishingiz mumkin.",
          fitExplanationRu: "Полноценный игровой компьютер AM5 с RTX 4060 на случай, если вы захотите расширить бюджет для современных игр.",
          fitExplanationEn: "Full modern AM5 build with RTX 4060 for esports and modern games if budget can be stretched.",
          upgradePotentialUz: "Uzoq yillik kelajak uchun tayyor platforma.",
          upgradePotentialRu: "Задел на будущее с легким апгрейдом.",
          upgradePotentialEn: "Long-term upgradability on AM5.",
          sellerName: "TechnoMart UZ",
          deliveryCost: effectiveDelivery,
          inStock: true,
          gamingFps: pcEntry.gamingFps,
          componentIds: pcEntry.buildComponents,
          specs: pcEntry.specs,
        });
      }
    }

    setRecommendations(results);

    // AI Consultation Enhancement via Gemini if available
    try {
      const userGoalsStr = selectedGoals.map((g) => GOALS.find((item) => item.key === g)?.enTitle).join(", ");
      const prompt = `Foydalanuvchi quyidagi maqsadlar uchun kompyuter so'ramoqda:
Maqsadlar: ${userGoalsStr}
Byudjet: ${formatPrice(budget)}
Qurilma turi: ${devicePreference}
O'yinlar: ${gamingGames.join(", ")}
Tavsiya etilgan mahsulot: ${results[0]?.title}

Iltimos, ushbu foydalanuvchiga 2-3 jumlada do'stona, aniq va nima sababdan ushbu tizim uning tanlagan maqsadlariga mos kelishi haqida professional maslahat bering. Faqat O'zbekistonda mavjud qismlarga tayan.`;

      const aiResponse = await sendMessageToAI(prompt, [], language);
      if (aiResponse && !aiResponse.startsWith("Xato") && !aiResponse.startsWith("Sorry")) {
        setAiNote(aiResponse);
      }
    } catch (err) {
      // AI note fails gracefully, rule-based output is always solid
      console.log("AI note optional generation skipped:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddToCartClick = (rec: RecommendationResult) => {
    const matchedProduct = products.find((p) => p.id === rec.id);
    if (matchedProduct) {
      addToCart(matchedProduct);
      toast.success(
        language === "uz"
          ? `"${rec.title}" savatga muvaffaqiyatli qo'shildi!`
          : language === "ru"
          ? `"${rec.title}" успешно добавлен в корзину!`
          : `"${rec.title}" successfully added to cart!`
      );
    } else {
      toast.info(language === "uz" ? "Mahsulot qabul qilindi" : "Item added");
    }
  };

  return (
    <div className="container py-8 max-w-5xl">
      {/* Header Stepper Navigation */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                {language === "uz" 
                  ? "Aqlli Tavsiya Tizimi" 
                  : language === "ru" 
                  ? "Умная система рекомендаций" 
                  : "Smart Recommendation Flow"}
              </span>
            </div>
            <h1 className="font-display text-2xl md:text-4xl font-bold text-foreground">
              {step === 1 && (
                language === "uz" 
                  ? "Kompyuter nima uchun kerak?" 
                  : language === "ru" 
                  ? "Для чего вам нужен компьютер?" 
                  : "What Do You Need a Computer For?"
              )}
              {step === 2 && (
                language === "uz" 
                  ? "Aniqroq talablarni belgilang" 
                  : language === "ru" 
                  ? "Уточните ваши задачи" 
                  : "Specify Your Requirements"
              )}
              {step === 3 && (
                language === "uz" 
                  ? "Byudjet va Qurilma turi" 
                  : language === "ru" 
                  ? "Бюджет и тип устройства" 
                  : "Budget and Device Preference"
              )}
              {step === 4 && (
                language === "uz" 
                  ? "Siz uchun maxsus tavsiya etilgan tizimlar" 
                  : language === "ru" 
                  ? "Персональные рекомендации для вас" 
                  : "Personalized Computer Recommendations"
              )}
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground mt-1">
              {step === 1 && (
                language === "uz" 
                  ? "O'zingizga kerakli soha yoki vazifalarni tanlang (bir nechta tanlash mumkin)." 
                  : language === "ru" 
                  ? "Выберите ваши основные задачи (можно выбрать несколько)." 
                  : "Select your main use case (multiple selection supported)."
              )}
              {step === 2 && (
                language === "uz" 
                  ? "Tanlangan yo'nalishlarga mos dasturlar va o'yinlarni ko'rsating." 
                  : language === "ru" 
                  ? "Укажите программы, игры и уровень графики для точного подбора." 
                  : "Specify target applications, games, and required performance."
              )}
              {step === 3 && (
                language === "uz" 
                  ? "Rejalashtirgan byudjetingizni so'mda kiriting va qurilma turini tanlang." 
                  : language === "ru" 
                  ? "Укажите ваш бюджет в сумах и предпочтение по типу компьютера." 
                  : "Enter your budget in UZS and choose between desktop PC or laptop."
              )}
              {step === 4 && (
                language === "uz" 
                  ? "Sizning maqsadlaringiz, dasturlaringiz va byudjetingizga to'liq mos keladigan yechimlar." 
                  : language === "ru" 
                  ? "Решения, идеально соответствующие вашим задачам и бюджету." 
                  : "Optimized configurations tailored to your specific goals and budget."
              )}
            </p>
          </div>

          {/* Step indicator pills */}
          <div className="hidden sm:flex items-center gap-1.5 shrink-0 bg-secondary/50 p-1.5 rounded-xl border border-border">
            {[1, 2, 3, 4].map((num) => (
              <div
                key={num}
                className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                  step === num
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-105"
                    : step > num
                    ? "bg-primary/20 text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {step > num ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : num}
              </div>
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 rounded-full"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* STEP 1: USER MAIN GOAL SELECTION */}
      {step === 1 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {GOALS.map((goal) => {
              const Icon = goal.icon;
              const isSelected = selectedGoals.includes(goal.key);

              return (
                <button
                  key={goal.key}
                  type="button"
                  onClick={() => toggleGoal(goal.key)}
                  className={`p-4 rounded-2xl border text-left transition-all duration-300 relative overflow-hidden flex flex-col justify-between group ${
                    isSelected
                      ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
                      : "border-border/80 bg-card hover:bg-secondary/50 hover:border-primary/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center border transition-all ${
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/25 scale-105"
                        : "bg-secondary text-foreground border-border/80 group-hover:border-primary/30 group-hover:text-primary"
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>

                    <div className={`h-5 w-5 rounded-md border flex items-center justify-center transition-colors ${
                      isSelected ? "bg-primary border-primary text-primary-foreground" : "border-border bg-secondary/50"
                    }`}>
                      {isSelected && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-sm md:text-base text-foreground group-hover:text-primary transition-colors">
                      {language === "uz" ? goal.uzTitle : language === "ru" ? goal.ruTitle : goal.enTitle}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                      {language === "uz" ? goal.uzDesc : language === "ru" ? goal.ruDesc : goal.enDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Navigation Action */}
          <div className="flex items-center justify-between pt-4 border-t border-border/50">
            <span className="text-xs text-muted-foreground">
              {language === "uz"
                ? `${selectedGoals.length} ta yo'nalish tanlandi`
                : language === "ru"
                ? `Выбрано: ${selectedGoals.length}`
                : `${selectedGoals.length} goals selected`}
            </span>

            <button
              onClick={() => setStep(2)}
              className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/25 transition-all hover:gap-3"
            >
              <span>{language === "uz" ? "Davom etish" : language === "ru" ? "Продолжить" : "Next Step"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 2: DYNAMIC FOLLOW-UP QUESTIONS */}
      {step === 2 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Gaming Follow-up */}
          {selectedGoals.includes("gaming") && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center gap-2 text-primary font-bold text-sm">
                <Gamepad2 className="h-5 w-5" />
                <span>{language === "uz" ? "O'yin parametrlari" : language === "ru" ? "Игровые параметры" : "Gaming Parameters"}</span>
              </div>

              {/* Game selection chips */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-2">
                  {language === "uz" ? "Qaysi o'yinlarni o'ynashni rejalashtiryapsiz?" : language === "ru" ? "В какие игры вы планируете играть?" : "Which games do you plan to play?"}
                </label>
                <div className="flex flex-wrap gap-2">
                  {["CS2", "Dota 2", "GTA V", "Cyberpunk 2077", "Valorant", "Fortnite", "PUBG", "Warzone", "Minecraft", "The Witcher 3"].map((game) => {
                    const active = gamingGames.includes(game);
                    return (
                      <button
                        key={game}
                        type="button"
                        onClick={() => {
                          setGamingGames((prev) => 
                            prev.includes(game) ? prev.filter((g) => g !== game) : [...prev, game]
                          );
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                          active
                            ? "bg-primary text-primary-foreground border-primary shadow-sm"
                            : "bg-secondary/60 border-border text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {game}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Resolution & FPS Target */}
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-2">
                  {language === "uz" ? "Maqsadli rezolyutsiya va unumdorlik darajasi:" : language === "ru" ? "Желаемое разрешение и уровень графики:" : "Target Resolution & Performance Level:"}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { id: "1080p_budget", label: "1080p FHD (60-90 FPS) — Ekonom / Kiber-sport" },
                    { id: "1080p_high", label: "1080p FHD Ultra (144+ FPS) — Kiber-sport / Yuqori" },
                    { id: "1440p_high", label: "2K 1440p High (100-144 FPS) — Yuqori grafika" },
                    { id: "4k_ultra", label: "4K Ultra (60-120+ FPS) — Maksimal ekstremal" },
                  ].map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => setGamingTargetFps(res.id)}
                      className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                        gamingTargetFps === res.id
                          ? "border-primary bg-primary/10 text-primary font-bold shadow-sm"
                          : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {res.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* School and Studying Follow-up */}
          {selectedGoals.includes("study") && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <GraduationCap className="h-5 w-5" />
                <span>{language === "uz" ? "O'qish va maktab dasturlari" : language === "ru" ? "Программы для учебы" : "Study Software"}</span>
              </div>
              <label className="text-xs font-semibold text-muted-foreground block">
                {language === "uz" ? "Qaysi dasturlar kerak?" : language === "ru" ? "Какие программы требуются?" : "Which applications do you need?"}
              </label>
              <div className="flex flex-wrap gap-2">
                {["Zoom / Teams / Meet", "Microsoft Word / Excel / PowerPoint", "PDF / Acrobat Reader", "Python / Boshlang'ich kod", "Google Docs / Drive"].map((app) => {
                  const active = studyApps.includes(app);
                  return (
                    <button
                      key={app}
                      type="button"
                      onClick={() => {
                        setStudyApps((prev) => 
                          prev.includes(app) ? prev.filter((a) => a !== app) : [...prev, app]
                        );
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        active
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                          : "bg-secondary/60 border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {app}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Programming Follow-up */}
          {selectedGoals.includes("programming") && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
                <Code2 className="h-5 w-5" />
                <span>{language === "uz" ? "Dasturlash yo'nalishlari" : language === "ru" ? "Стек разработки" : "Development Environments"}</span>
              </div>
              <label className="text-xs font-semibold text-muted-foreground block">
                {language === "uz" ? "Qaysi texnologiyalar bilan ishlaysiz?" : language === "ru" ? "С какими технологиями работаете?" : "Which stacks or environments do you use?"}
              </label>
              <div className="flex flex-wrap gap-2">
                {["Web (React / Node / Next.js)", "Mobile (Android Studio / Flutter)", "Backend (Go / Python / Java)", "Docker & Kubernetes", "AI / Machine Learning (PyTorch)", "Game Dev (Unity / Unreal Engine)"].map((stack) => {
                  const active = devStacks.includes(stack);
                  return (
                    <button
                      key={stack}
                      type="button"
                      onClick={() => {
                        setDevStacks((prev) => 
                          prev.includes(stack) ? prev.filter((s) => s !== stack) : [...prev, stack]
                        );
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        active
                          ? "bg-purple-500/20 text-purple-400 border-purple-500/40"
                          : "bg-secondary/60 border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {stack}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Graphic Design Follow-up */}
          {selectedGoals.includes("design") && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <Palette className="h-5 w-5" />
                <span>{language === "uz" ? "Grafik dizayn ilovalari" : language === "ru" ? "Приложения для дизайна" : "Graphic Design Applications"}</span>
              </div>
              <label className="text-xs font-semibold text-muted-foreground block">
                {language === "uz" ? "Asosiy dizayn dasturlari:" : language === "ru" ? "Основные программы:" : "Primary Design Software:"}
              </label>
              <div className="flex flex-wrap gap-2">
                {["Adobe Photoshop", "Adobe Illustrator", "Figma", "CorelDRAW", "Lightroom", "InDesign"].map((app) => {
                  const active = designApps.includes(app);
                  return (
                    <button
                      key={app}
                      type="button"
                      onClick={() => {
                        setDesignApps((prev) => 
                          prev.includes(app) ? prev.filter((a) => a !== app) : [...prev, app]
                        );
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        active
                          ? "bg-rose-500/20 text-rose-400 border-rose-500/40"
                          : "bg-secondary/60 border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {app}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Video Editing & 3D Follow-up */}
          {selectedGoals.includes("video3d") && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Video className="h-5 w-5" />
                <span>{language === "uz" ? "Video montaj va 3D render" : language === "ru" ? "Видеомонтаж и 3D" : "Video Editing & 3D Rendering"}</span>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted-foreground block mb-2">
                  {language === "uz" ? "Qaysi formatda montaj qilasiz?" : language === "ru" ? "В каком разрешении монтируете?" : "Editing Video Resolution:"}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "1080p", label: "1080p Full HD" },
                    { id: "4k", label: "4K UHD / ProRes" },
                    { id: "8k_3d", label: "8K / Og'ir 3D Render" },
                  ].map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => setVideoResolution(res.id)}
                      className={`p-2.5 rounded-xl border text-center text-xs font-bold transition-all ${
                        videoResolution === res.id
                          ? "border-amber-400 bg-amber-400/10 text-amber-400"
                          : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {res.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Office Work Follow-up */}
          {selectedGoals.includes("office") && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-sm">
                <Briefcase className="h-5 w-5" />
                <span>{language === "uz" ? "Ofis yuklamasi" : language === "ru" ? "Офисная нагрузка" : "Office Workload"}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: "basic", label: "Word, PDF va oddiy Excel (1C yengil)" },
                  { id: "heavy", label: "Katta Excel (makroslar, 100k+ qator) va 1C Buxgalteriya" },
                  { id: "mixed", label: "20+ Brauzer vkladkalari va ko'p dasturlar bir vaqtda" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOfficeWorkload(item.id)}
                    className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                      officeWorkload === item.id
                        ? "border-blue-400 bg-blue-400/10 text-blue-400 font-bold"
                        : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Other Specific Needs */}
          {selectedGoals.includes("other") && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
              <label className="text-xs font-bold text-foreground block">
                {language === "uz" ? "Qo'shimcha talablaringizni yozing:" : language === "ru" ? "Опишите ваши особые требования:" : "Enter your custom requirements:"}
              </label>
              <textarea
                value={otherDetails}
                onChange={(e) => setOtherDetails(e.target.value)}
                placeholder={language === "uz" ? "Masalan: AutoCAD 2025, ovoz yozish studiyasi, Linux..." : "e.g. AutoCAD, Audio Studio..."}
                rows={3}
                className="w-full p-3 rounded-xl border border-border bg-secondary/50 text-xs md:text-sm text-foreground outline-none focus:border-primary font-medium"
              />
            </div>
          )}

          {/* Stepper Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-border/50">
            <button
              onClick={() => setStep(1)}
              className="px-5 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-xs md:text-sm font-bold hover:bg-secondary/80 flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{language === "uz" ? "Orqaga" : language === "ru" ? "Назад" : "Back"}</span>
            </button>

            <button
              onClick={() => setStep(3)}
              className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-sm hover:bg-primary/90 flex items-center gap-2 shadow-lg shadow-primary/25 transition-all hover:gap-3"
            >
              <span>{language === "uz" ? "Byudjetni tanlash" : language === "ru" ? "Выбрать бюджет" : "Next: Budget"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 3: BUDGET AND DEVICE PREFERENCE */}
      {step === 3 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Budget Selection Box */}
          <div className="rounded-2xl border border-border bg-card p-5 md:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <label className="font-display font-bold text-base text-foreground">
                {language === "uz" ? "Rejalashtirilgan byudjet (so'mda):" : language === "ru" ? "Планируемый бюджет (в сумах):" : "Planned Budget (in UZS):"}
              </label>
              <span className="font-display text-lg md:text-2xl font-black text-emerald-400">
                {formatPrice(budget, t)}
              </span>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {budgetPresets.map((preset) => (
                <button
                  key={preset.amount}
                  type="button"
                  onClick={() => handleBudgetChange(preset.amount)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                    budget === preset.amount
                      ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                      : "bg-secondary/50 border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Custom Amount Input */}
            <div className="pt-2">
              <label className="text-xs text-muted-foreground block mb-1">
                {language === "uz" ? "Yoki ixtiyoriy miqdorni kiriting:" : language === "ru" ? "Или укажите точную сумму:" : "Or enter a custom amount:"}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={customBudgetInput}
                  onChange={handleCustomBudgetInput}
                  placeholder="10000000"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-secondary/50 text-sm font-bold text-foreground outline-none focus:border-primary"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                  so'm
                </span>
              </div>
            </div>
          </div>

          {/* Device Preference: Desktop vs Laptop vs Either */}
          <div className="rounded-2xl border border-border bg-card p-5 md:p-6 space-y-3">
            <label className="font-display font-bold text-base text-foreground block">
              {language === "uz" ? "Qaysi turdagi kompyuterni afzal ko'rasiz?" : language === "ru" ? "Какой тип устройства вы предпочитаете?" : "Which device type do you prefer?"}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  id: "desktop",
                  icon: Monitor,
                  uz: "Statsionar PC",
                  ru: "Настольный ПК",
                  en: "Desktop PC",
                  uzDesc: "Maksimal unumdorlik va qulay yangilash",
                  enDesc: "Maximum power and easy upgradeability",
                  ruDesc: "Максимум производительности и апгрейд",
                },
                {
                  id: "laptop",
                  icon: Laptop,
                  uz: "Noutbuk",
                  ru: "Ноутбук",
                  en: "Laptop",
                  uzDesc: "Ixchamlik, qulay harakatchanlik",
                  enDesc: "Portability, built-in display and battery",
                  ruDesc: "Мобильность, экран и батарея",
                },
                {
                  id: "either",
                  icon: Sparkles,
                  uz: "Ikkalasi ham",
                  ru: "Любой вариант",
                  en: "Either option",
                  uzDesc: "Eng yaxshi qiymatga ega variant",
                  enDesc: "Best value option recommended",
                  ruDesc: "Лучший вариант по соотношению цена/качество",
                },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = devicePreference === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDevicePreference(item.id as any)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      isSelected
                        ? "border-primary bg-primary/10 shadow-lg shadow-primary/10"
                        : "border-border bg-secondary/30 hover:bg-secondary/60"
                    }`}
                  >
                    <Icon className={`h-6 w-6 mb-2 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                    <h4 className="font-display font-bold text-sm text-foreground">
                      {language === "uz" ? item.uz : language === "ru" ? item.ru : item.en}
                    </h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {language === "uz" ? item.uzDesc : language === "ru" ? item.ruDesc : item.enDesc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stepper Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-border/50">
            <button
              onClick={() => setStep(2)}
              className="px-5 py-2.5 rounded-xl border border-border bg-secondary text-foreground text-xs md:text-sm font-bold hover:bg-secondary/80 flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{language === "uz" ? "Orqaga" : language === "ru" ? "Назад" : "Back"}</span>
            </button>

            <button
              onClick={generateRecommendations}
              className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground font-black text-sm hover:opacity-95 flex items-center gap-2 shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4" />
              <span>{language === "uz" ? "Tavsiyalarni Ko'rish" : language === "ru" ? "Получить рекомендации" : "Generate Recommendations"}</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* STEP 4: PERSONALIZED RECOMMENDATIONS RESULTS */}
      {step === 4 && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Loading Animation State */}
          {isLoading ? (
            <div className="rounded-2xl border border-border bg-card p-16 text-center flex flex-col items-center justify-center space-y-4">
              <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              <h3 className="font-display text-lg font-bold text-foreground">
                {language === "uz"
                  ? "Sizning talablaringiz tahlil qilinmoqda..."
                  : language === "ru"
                  ? "Анализируем ваши требования и подбираем сборку..."
                  : "Analyzing requirements & finding optimal systems..."}
              </h3>
              <p className="text-xs text-muted-foreground max-w-sm">
                {language === "uz"
                  ? "Bozordagi mavjud protsessorlar, videokartalar va do'kon narxlari solishtirilmoqda."
                  : language === "ru"
                  ? "Сверяем актуальные цены комплектующих и предложения в магазинах."
                  : "Matching live stock, verified store pricing, and benchmark scores."}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Budget discrepancy alert if needed */}
              {budgetAlertMessage && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-amber-400 text-xs leading-relaxed">
                  <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold mb-0.5">
                      {language === "uz" ? "Byudjet bo'yicha maslahat:" : language === "ru" ? "Примечание по бюджету:" : "Budget Note:"}
                    </strong>
                    <span>{budgetAlertMessage}</span>
                  </div>
                </div>
              )}

              {/* AI Expert Note Callout */}
              {aiNote && (
                <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-r from-primary/10 via-accent/5 to-transparent border border-primary/30 flex items-start gap-3.5">
                  <div className="h-9 w-9 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0">
                    <Bot className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-black tracking-widest text-primary block">
                      {language === "uz" ? "AI Mutaxassis maslahati" : language === "ru" ? "Совет ИИ Эксперта" : "AI Expert Recommendation"}
                    </span>
                    <p className="text-xs text-foreground mt-1 leading-relaxed whitespace-pre-line font-medium">
                      {aiNote}
                    </p>
                  </div>
                </div>
              )}

              {/* Recommendations Cards List */}
              <div className="space-y-5">
                {recommendations.map((rec) => {
                  const isBest = rec.type === "best_match";
                  const isBudget = rec.type === "budget_saver";

                  return (
                    <motion.div
                      key={rec.id}
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className={`rounded-2xl border p-5 md:p-6 transition-all shadow-lg ${
                        isBest
                          ? "border-primary bg-card/95 shadow-primary/10 ring-1 ring-primary/30"
                          : isBudget
                          ? "border-emerald-500/40 bg-card shadow-emerald-500/5"
                          : "border-border bg-card"
                      }`}
                    >
                      {/* Top badge */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider ${
                            isBest
                              ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                              : isBudget
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                              : "bg-purple-500/20 text-purple-400 border border-purple-500/40"
                          }`}>
                            {isBest
                              ? (language === "uz" ? "Eng mos tanlov" : language === "ru" ? "Лучший выбор" : "Best Match")
                              : isBudget
                              ? (language === "uz" ? "Tejamkor variant" : language === "ru" ? "Эконом вариант" : "Budget Alternative")
                              : (language === "uz" ? "Kuchliroq muqobil" : language === "ru" ? "Максимальная мощь" : "Power Upgrade")}
                          </span>

                          <span className="text-xs text-muted-foreground font-semibold">
                            {rec.category === "laptop" ? "💻 Laptop" : "🖥️ Desktop PC"}
                          </span>
                        </div>

                        {/* Price and Delivery */}
                        <div className="text-right">
                          <span className="font-display text-xl md:text-2xl font-black text-emerald-400 block">
                            {formatPrice(rec.price, t)}
                          </span>
                          <span className="text-[10px] text-muted-foreground flex items-center justify-end gap-1">
                            <Truck className="h-3 w-3 text-primary" />
                            {rec.deliveryCost === 0
                              ? (language === "uz" ? "Yetkazish bepul" : "Free delivery")
                              : (language === "uz" ? `Yetkazish: ${formatPrice(rec.deliveryCost, t)}` : `Delivery: ${formatPrice(rec.deliveryCost, t)}`)}
                          </span>
                        </div>
                      </div>

                      {/* Content grid */}
                      <div className="grid md:grid-cols-4 gap-5 items-start">
                        {/* Image */}
                        <div className="shrink-0 aspect-[4/3] rounded-xl overflow-hidden border border-border bg-secondary/50">
                          <img src={rec.image} alt={rec.title} className="w-full h-full object-cover" />
                        </div>

                        {/* Middle Details */}
                        <div className="md:col-span-2 space-y-3">
                          <h3 className="font-display font-bold text-base md:text-lg text-foreground">
                            {rec.title}
                          </h3>

                          {/* Spec Pills */}
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="p-2 rounded-lg bg-secondary/60 border border-border/60">
                              <span className="text-[10px] text-muted-foreground block font-bold uppercase">CPU</span>
                              <span className="font-bold text-foreground truncate block">{rec.cpu}</span>
                            </div>
                            <div className="p-2 rounded-lg bg-secondary/60 border border-border/60">
                              <span className="text-[10px] text-muted-foreground block font-bold uppercase">GPU</span>
                              <span className="font-bold text-foreground truncate block">{rec.gpu}</span>
                            </div>
                            <div className="p-2 rounded-lg bg-secondary/60 border border-border/60">
                              <span className="text-[10px] text-muted-foreground block font-bold uppercase">RAM</span>
                              <span className="font-bold text-foreground truncate block">{rec.ram}</span>
                            </div>
                            <div className="p-2 rounded-lg bg-secondary/60 border border-border/60">
                              <span className="text-[10px] text-muted-foreground block font-bold uppercase">Storage</span>
                              <span className="font-bold text-foreground truncate block">{rec.storage}</span>
                            </div>
                          </div>

                          {/* Fit Explanation */}
                          <div className="p-3 rounded-xl bg-secondary/40 border border-border/60 text-xs leading-relaxed">
                            <strong className="text-primary block font-bold mb-0.5">
                              {language === "uz" ? "Nima uchun sizning ehtiyojingizga mos?" : language === "ru" ? "Почему подходит под ваши задачи?" : "Why this fits your needs:"}
                            </strong>
                            <span className="text-muted-foreground">
                              {language === "uz" ? rec.fitExplanationUz : language === "ru" ? rec.fitExplanationRu : rec.fitExplanationEn}
                            </span>
                          </div>

                          {/* Upgrade Possibility */}
                          <div className="text-xs text-muted-foreground">
                            <strong className="text-foreground font-semibold">
                              {language === "uz" ? "Yangilash imkoniyati: " : language === "ru" ? "Потенциал апгрейда: " : "Upgrade Potential: "}
                            </strong>
                            <span>
                              {language === "uz" ? rec.upgradePotentialUz : language === "ru" ? rec.upgradePotentialRu : rec.upgradePotentialEn}
                            </span>
                          </div>

                          {/* Gaming FPS info if available */}
                          {rec.gamingFps && (
                            <div className="flex flex-wrap gap-2 pt-1">
                              {Object.entries(rec.gamingFps).map(([game, fps]) => (
                                <span key={game} className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                                  {game}: {fps} FPS
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Right Actions & Seller */}
                        <div className="flex flex-col justify-between h-full space-y-3 pt-2 md:pt-0 border-t md:border-t-0 border-border/50">
                          <div className="p-3 rounded-xl bg-secondary/40 border border-border/60 text-xs">
                            <span className="text-[10px] text-muted-foreground font-bold uppercase block">
                              {language === "uz" ? "Tavsiya etilgan do'kon" : language === "ru" ? "Продавец" : "Store Partner"}
                            </span>
                            <span className="font-bold text-foreground block text-sm mt-0.5">
                              {rec.sellerName}
                            </span>
                            <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-semibold">
                              <CheckCircle2 className="h-3 w-3" />
                              {language === "uz" ? "Mavjud" : language === "ru" ? "В наличии" : "In Stock"}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {/* View Recommended Build */}
                            <button
                              onClick={() => setSelectedBuildModal(rec)}
                              className="w-full py-2.5 px-3 rounded-xl border border-border bg-secondary hover:bg-secondary/80 text-foreground text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>{language === "uz" ? "Konfiguratsiyani ko'rish" : language === "ru" ? "Смотреть сборку" : "View Recommended Build"}</span>
                            </button>

                            {/* Add to Cart */}
                            <button
                              onClick={() => handleAddToCartClick(rec)}
                              className="w-full py-2.5 px-3 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 flex items-center justify-center gap-1.5 shadow-md shadow-primary/20 transition-all active:scale-95"
                            >
                              <ShoppingCart className="h-3.5 w-3.5" />
                              <span>{language === "uz" ? "Savatga qo'shish" : language === "ru" ? "В корзину" : "Add to Cart"}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Bottom Restart / Re-configure actions */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-border/60">
                <button
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-xl border border-border bg-secondary hover:bg-secondary/80 text-xs font-bold text-foreground flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{language === "uz" ? "Boshidan tanlash" : language === "ru" ? "Начать заново" : "Start Over"}</span>
                </button>

                <div className="flex items-center gap-2">
                  <Link
                    to="/compare"
                    className="px-4 py-2 rounded-xl border border-border bg-secondary hover:bg-secondary/80 text-xs font-bold text-foreground transition-colors"
                  >
                    {language === "uz" ? "Narxlarni taqqoslash" : language === "ru" ? "Сравнение цен" : "Price Comparison"}
                  </Link>

                  <Link
                    to="/builder"
                    className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition-colors"
                  >
                    {language === "uz" ? "O'zingiz PC yig'ish" : language === "ru" ? "Собрать свой ПК" : "PC Builder"}
                  </Link>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* FULL BUILD CONFIGURATION MODAL */}
      <Dialog open={!!selectedBuildModal} onOpenChange={(open) => !open && setSelectedBuildModal(null)}>
        <DialogContent className="max-w-2xl bg-card border-border p-6 max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-xl font-bold text-foreground flex items-center gap-2">
              <Cpu className="h-5 w-5 text-primary" />
              <span>{selectedBuildModal?.title}</span>
            </DialogTitle>
          </DialogHeader>

          {selectedBuildModal && (
            <div className="space-y-4 pt-2">
              {/* Image & Price summary */}
              <div className="flex items-center gap-4 p-4 rounded-xl bg-secondary/40 border border-border/60">
                <img src={selectedBuildModal.image} alt={selectedBuildModal.title} className="h-20 w-20 rounded-xl object-cover border border-border shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase">{selectedBuildModal.category === "laptop" ? "Noutbuk" : "Tizim bloki"}</span>
                  <div className="font-display font-black text-xl text-emerald-400 mt-0.5">
                    {formatPrice(selectedBuildModal.price, t)}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {language === "uz" ? "Sotuvchi:" : "Seller:"} <strong>{selectedBuildModal.sellerName}</strong>
                  </span>
                </div>
              </div>

              {/* Specs Breakdown */}
              <div className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="p-3 bg-secondary/50 border-b border-border text-xs font-bold text-muted-foreground uppercase">
                  {language === "uz" ? "Tizimning to'liq texnik xususiyatlari" : language === "ru" ? "Полные характеристики" : "Full Configuration Specs"}
                </div>
                <div className="divide-y divide-border/40 text-xs">
                  {Object.entries(selectedBuildModal.specs).map(([k, v]) => (
                    <div key={k} className="p-3 flex items-start justify-between gap-4">
                      <span className="text-muted-foreground font-semibold">{k}</span>
                      <span className="text-foreground font-bold text-right">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons in Modal */}
              <div className="flex items-center justify-between gap-3 pt-3">
                <button
                  onClick={() => setSelectedBuildModal(null)}
                  className="px-4 py-2 rounded-xl border border-border bg-secondary text-xs font-bold text-foreground hover:bg-secondary/80"
                >
                  {language === "uz" ? "Yopish" : "Close"}
                </button>

                <button
                  onClick={() => {
                    handleAddToCartClick(selectedBuildModal);
                    setSelectedBuildModal(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 flex items-center gap-1.5 shadow-md shadow-primary/20"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>{language === "uz" ? "Savatga qo'shish" : "Add to Cart"}</span>
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
