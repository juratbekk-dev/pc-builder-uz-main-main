import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeftRight, 
  Star, 
  Truck, 
  Search, 
  SlidersHorizontal, 
  CheckCircle2, 
  AlertCircle, 
  ShoppingCart, 
  ExternalLink, 
  ShieldCheck, 
  Tag, 
  X, 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  RefreshCw, 
  BarChart3, 
  Layers,
  Sparkles,
  Info
} from "lucide-react";
import { products, Product, Store, formatPrice, specToKey, brands } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import { Link } from "react-router-dom";

export default function Compare() {
  const { t, language } = useLanguage();
  const { selectedRegion, deliveryCost, openLocationModal } = useLocationContext();
  const { addToCart } = useCart();

  // Active Tab: "stores" (multi-seller price comparison) or "versus" (side-by-side comparison)
  const [activeTab, setActiveTab] = useState<"stores" | "versus">("stores");

  // Filter States
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedBrand, setSelectedBrand] = useState<string>("all");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sortBy, setSortBy] = useState<"price_asc" | "price_desc" | "value">("price_asc");
  const [expandedProductId, setExpandedProductId] = useState<string | null>(null);

  // Versus (Side-by-side) selection states
  const [leftProduct, setLeftProduct] = useState<Product | null>(products[0] || null);
  const [rightProduct, setRightProduct] = useState<Product | null>(products[1] || null);

  // Categories list with localized labels
  const categoryFilters = [
    { key: "all", uz: "Barchasi", ru: "Все", en: "All" },
    { key: "prebuilt", uz: "Tayyor PC", ru: "Готовые ПК", en: "Complete PCs" },
    { key: "laptop", uz: "Noutbuklar", ru: "Ноутбуки", en: "Laptops" },
    { key: "gpu", uz: "Videokartalar", ru: "Видеокарты", en: "GPUs" },
    { key: "cpu", uz: "Protsessorlar", ru: "Процессоры", en: "CPUs" },
    { key: "ram", uz: "RAM Xotira", ru: "ОЗУ", en: "RAM" },
    { key: "ssd", uz: "SSD Xotira", ru: "SSD накопители", en: "SSDs" },
    { key: "motherboard", uz: "Ona platalar", ru: "Материнские платы", en: "Motherboards" },
    { key: "psu", uz: "Quvvat bloklari", ru: "Блоки питания", en: "PSUs" },
    { key: "case", uz: "Korpuslar", ru: "Корпуса", en: "Cases" },
  ];

  const getCategoryLabel = (cat: { key: string; uz: string; ru: string; en: string }) => {
    if (language === "uz") return cat.uz;
    if (language === "ru") return cat.ru;
    return cat.en;
  };

  // Helper to compute final estimated cost including delivery
  const calculateFinalStorePrice = (store: Store) => {
    const base = store.price;
    if (!store.delivery) {
      return { total: base, deliveryLabel: language === "uz" ? "Do'kondan olib ketish" : language === "ru" ? "Самовывоз" : "Pickup only", deliveryAmount: 0 };
    }
    const delivCost = store.deliveryPrice !== undefined ? store.deliveryPrice : (deliveryCost ?? 30000);
    if (delivCost === 0) {
      return { total: base, deliveryLabel: language === "uz" ? "Bepul yetkazish" : language === "ru" ? "Бесплатная доставка" : "Free delivery", deliveryAmount: 0 };
    }
    return { 
      total: base + delivCost, 
      deliveryLabel: `+${formatPrice(delivCost, t)}`, 
      deliveryAmount: delivCost 
    };
  };

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Search filter
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesBrand = p.brand.toLowerCase().includes(q);
        const matchesCat = p.category.toLowerCase().includes(q);
        const matchesSpecs = Object.values(p.specs).some((v) => v.toLowerCase().includes(q));
        if (!matchesName && !matchesBrand && !matchesCat && !matchesSpecs) return false;
      }

      // 2. Category filter
      if (selectedCategory !== "all" && p.category !== selectedCategory) {
        return false;
      }

      // 3. Brand filter
      if (selectedBrand !== "all" && p.brand !== selectedBrand) {
        return false;
      }

      // 4. Price range filter
      if (minPrice && p.price < Number(minPrice)) {
        return false;
      }
      if (maxPrice && p.price > Number(maxPrice)) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      const aMinPrice = Math.min(...a.stores.map((s) => s.price));
      const bMinPrice = Math.min(...b.stores.map((s) => s.price));

      if (sortBy === "price_asc") {
        return aMinPrice - bMinPrice;
      }
      if (sortBy === "price_desc") {
        return bMinPrice - aMinPrice;
      }
      if (sortBy === "value") {
        // Value score: higher rating and lower price
        const aScore = (a.rating * 10_000_000) / Math.max(aMinPrice, 100_000);
        const bScore = (b.rating * 10_000_000) / Math.max(bMinPrice, 100_000);
        return bScore - aScore;
      }
      return 0;
    });
  }, [search, selectedCategory, selectedBrand, minPrice, maxPrice, sortBy]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("all");
    setSelectedBrand("all");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("price_asc");
  };

  // Quick price preset buttons
  const applyPricePreset = (min: number | null, max: number | null) => {
    setMinPrice(min !== null ? String(min) : "");
    setMaxPrice(max !== null ? String(max) : "");
  };

  // Specs union for versus mode
  const versusSpecs = useMemo(() => {
    return Array.from(
      new Set([
        ...Object.keys(leftProduct?.specs || {}),
        ...Object.keys(rightProduct?.specs || {}),
      ])
    );
  }, [leftProduct, rightProduct]);

  const handleAddToCart = (product: Product, storeName?: string) => {
    addToCart(product);
    toast.success(
      language === "uz"
        ? `${product.name} savatga qo'shildi${storeName ? ` (${storeName})` : ""}`
        : language === "ru"
        ? `${product.name} добавлен в корзину${storeName ? ` (${storeName})` : ""}`
        : `${product.name} added to cart${storeName ? ` (${storeName})` : ""}`
    );
  };

  return (
    <div className="container py-8 max-w-6xl">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-2">
              <BarChart3 className="h-3.5 w-3.5" />
              <span>
                {language === "uz" 
                  ? "Narx Taqqoslash & Do'konlar tahlili" 
                  : language === "ru" 
                  ? "Сравнение цен и анализ магазинов" 
                  : "Price Comparison & Store Analysis"}
              </span>
            </div>
            <h1 className="font-display text-2xl md:text-4xl font-bold text-foreground">
              {language === "uz"
                ? "Kompyuter va Qismlar Narxlarini Taqqoslash"
                : language === "ru"
                ? "Сравнение цен на компьютеры и комплектующие"
                : "Compare Prices for PCs, Laptops & Components"}
            </h1>
            <p className="text-muted-foreground text-xs md:text-sm mt-1">
              {language === "uz"
                ? "O'zbekistonning yetakchi do'konlaridagi narxlar, yetkazib berish va yakuniy narxlar taqqoslovi."
                : language === "ru"
                ? "Сравнение цен, доставки и итоговой стоимости в магазинах Узбекистана."
                : "Compare prices, delivery fees, and final estimated costs across stores in Uzbekistan."}
            </p>
          </div>

          {/* Delivery Region Indicator */}
          <button
            onClick={openLocationModal}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-card border border-border hover:border-primary/50 text-left transition-colors shrink-0 group shadow-sm"
          >
            <MapPin className="h-4 w-4 text-primary shrink-0 group-hover:scale-110 transition-transform" />
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground leading-none">
                {language === "uz" ? "Yetkazish manzili" : language === "ru" ? "Регион доставки" : "Delivery region"}
              </span>
              <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors leading-tight mt-0.5">
                {selectedRegion}
              </span>
            </div>
          </button>
        </div>

        {/* Store Verification Notice */}
        <div className="mt-4 flex items-center gap-2 px-3 py-2 rounded-xl bg-secondary/50 border border-border/60 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>
            {language === "uz"
              ? "Narxlar TechnoMart, CompShop, GamerZone va PC Master do'konlarining real ma'lumotlari asosida taqqoslangan."
              : language === "ru"
              ? "Цены проверены и сравниваются на основе актуальных данных магазинов TechnoMart, CompShop, GamerZone и PC Master."
              : "Prices verified and compared from actual seller data (TechnoMart, CompShop, GamerZone, PC Master)."}
          </span>
        </div>
      </div>

      {/* Main Tabs: Multi-Seller Price Comparison vs Side-by-Side Product Comparison */}
      <div className="flex items-center gap-2 border-b border-border/60 mb-6">
        <button
          onClick={() => setActiveTab("stores")}
          className={`flex items-center gap-2 pb-3 px-3 text-xs md:text-sm font-bold border-b-2 transition-all ${
            activeTab === "stores"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <Tag className="h-4 w-4" />
          <span>
            {language === "uz"
              ? "Do'konlar Narxlari Taqqoslovi"
              : language === "ru"
              ? "Сравнение цен в магазинах"
              : "Store Price Comparison"}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("versus")}
          className={`flex items-center gap-2 pb-3 px-3 text-xs md:text-sm font-bold border-b-2 transition-all ${
            activeTab === "versus"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          <ArrowLeftRight className="h-4 w-4" />
          <span>
            {language === "uz"
              ? "Yonma-Yon Taqqoslash (2 ta mahsulot)"
              : language === "ru"
              ? "Сравнение бок о бок (2 товара)"
              : "Side-by-Side Specs Comparison"}
          </span>
        </button>
      </div>

      {/* TAB 1: MULTI-SELLER PRICE COMPARISON */}
      {activeTab === "stores" && (
        <div className="space-y-6">
          {/* Search, Filter and Sorting Controls */}
          <div className="rounded-2xl border border-border bg-card p-4 md:p-5 shadow-sm space-y-4">
            {/* Top row: Search input & Sort dropdown */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    language === "uz"
                      ? "Komponent, PC yoki noutbuk nomini qidiring (masalan: RTX 4070, i7, Legion, DDR5)..."
                      : language === "ru"
                      ? "Поиск комплектующих, ПК или ноутбуков (например: RTX 4070, i7, Legion)..."
                      : "Search PC parts, complete PCs, or laptops (e.g. RTX 4070, i7, Legion)..."
                  }
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-border bg-secondary/50 text-xs md:text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary transition-all font-medium"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Sort selector */}
              <div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full py-2.5 px-3.5 rounded-xl border border-border bg-secondary/50 text-xs md:text-sm text-foreground outline-none focus:border-primary font-semibold cursor-pointer"
                >
                  <option value="price_asc">
                    {language === "uz" ? "Narx: Eng arzon birinchi" : language === "ru" ? "Сначала дешевые" : "Price: Lowest first"}
                  </option>
                  <option value="price_desc">
                    {language === "uz" ? "Narx: Eng qimmat birinchi" : language === "ru" ? "Сначала дорогие" : "Price: Highest first"}
                  </option>
                  <option value="value">
                    {language === "uz" ? "Eng yaxshi qiymat (Reyting/Narx)" : language === "ru" ? "Лучшее соотношение цена/качество" : "Best Value (Rating/Price)"}
                  </option>
                </select>
              </div>
            </div>

            {/* Category Filter Badges */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categoryFilters.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all ${
                    selectedCategory === cat.key
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                      : "bg-secondary/60 text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {getCategoryLabel(cat)}
                </button>
              ))}
            </div>

            {/* Brand & Price Range Filter Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/40 text-xs">
              {/* Brand filter */}
              <div className="flex items-center gap-2">
                <span className="font-semibold text-muted-foreground shrink-0">
                  {language === "uz" ? "Brend:" : language === "ru" ? "Бренд:" : "Brand:"}
                </span>
                <select
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="py-1.5 px-3 rounded-lg border border-border bg-secondary/50 text-xs text-foreground outline-none focus:border-primary font-medium cursor-pointer"
                >
                  <option value="all">{language === "uz" ? "Barcha brendlar" : language === "ru" ? "Все бренды" : "All brands"}</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Price range inputs and presets */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-muted-foreground">
                  {language === "uz" ? "Narx (so'm):" : language === "ru" ? "Цена (сум):" : "Price (UZS):"}
                </span>
                <input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  className="w-24 px-2.5 py-1 rounded-lg border border-border bg-secondary/50 text-xs text-foreground outline-none focus:border-primary"
                />
                <span className="text-muted-foreground">—</span>
                <input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Max"
                  className="w-24 px-2.5 py-1 rounded-lg border border-border bg-secondary/50 text-xs text-foreground outline-none focus:border-primary"
                />

                {/* Preset chips */}
                <div className="flex items-center gap-1 ml-1">
                  <button
                    onClick={() => applyPricePreset(null, 5_000_000)}
                    className="px-2 py-0.5 rounded text-[11px] bg-secondary hover:bg-secondary/80 text-muted-foreground"
                  >
                    &lt; 5M
                  </button>
                  <button
                    onClick={() => applyPricePreset(5_000_000, 15_000_000)}
                    className="px-2 py-0.5 rounded text-[11px] bg-secondary hover:bg-secondary/80 text-muted-foreground"
                  >
                    5M-15M
                  </button>
                  <button
                    onClick={() => applyPricePreset(15_000_000, null)}
                    className="px-2 py-0.5 rounded text-[11px] bg-secondary hover:bg-secondary/80 text-muted-foreground"
                  >
                    &gt; 15M
                  </button>
                </div>

                {(search || selectedCategory !== "all" || selectedBrand !== "all" || minPrice || maxPrice) && (
                  <button
                    onClick={handleResetFilters}
                    className="flex items-center gap-1 text-[11px] text-destructive hover:underline ml-2"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>{language === "uz" ? "Tozalash" : language === "ru" ? "Сбросить" : "Reset"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Results count & status */}
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span>
              {language === "uz"
                ? `${filteredProducts.length} ta mahsulot topildi`
                : language === "ru"
                ? `Найдено ${filteredProducts.length} товаров`
                : `Found ${filteredProducts.length} products`}
            </span>
            <span className="text-[11px] italic">
              {language === "uz" 
                ? "* Yakuniy narx yetkazib berish narxini o'z ichiga oladi" 
                : language === "ru" 
                ? "* Итоговая стоимость включает доставку" 
                : "* Final price includes delivery"}
            </span>
          </div>

          {/* Products List with Multi-Seller Breakdown */}
          {filteredProducts.length === 0 ? (
            /* Clear No-Results Message */
            <div className="rounded-2xl border border-dashed border-border bg-card/60 p-12 text-center flex flex-col items-center justify-center">
              <div className="h-14 w-14 rounded-2xl bg-secondary/80 flex items-center justify-center text-muted-foreground mb-4">
                <Search className="h-7 w-7" />
              </div>
              <h3 className="font-display text-lg font-bold text-foreground mb-1">
                {language === "uz"
                  ? "Mos keladigan mahsulot topilmadi"
                  : language === "ru"
                  ? "Подходящих товаров не найдено"
                  : "No matching products found"}
              </h3>
              <p className="text-muted-foreground text-xs max-w-sm mb-5">
                {language === "uz"
                  ? "Qidiruv so'zini o'zgartirib ko'ring yoki filtrlarni qayta sozlang."
                  : language === "ru"
                  ? "Попробуйте изменить поисковый запрос или сбросить фильтры."
                  : "Try searching with different keywords or reset your active filters."}
              </p>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition-colors"
              >
                {language === "uz" ? "Barcha filtrlarni tozalash" : language === "ru" ? "Сбросить все фильтры" : "Clear all filters"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((product) => {
                const isExpanded = expandedProductId === product.id;
                const sortedStores = [...product.stores].sort((a, b) => a.price - b.price);
                const cheapestStore = sortedStores[0];
                const highestStore = sortedStores[sortedStores.length - 1];
                const priceSpread = highestStore.price - cheapestStore.price;

                return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/40 transition-colors shadow-sm"
                  >
                    {/* Main Product Header Card */}
                    <div className="p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      {/* Image & Main Info */}
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        <Link to={`/product/${product.id}`} className="shrink-0 group">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-20 w-20 md:h-24 md:w-24 rounded-xl object-cover border border-border/80 group-hover:scale-105 transition-transform"
                          />
                        </Link>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-secondary text-primary border border-border">
                              {product.category}
                            </span>
                            <span className="text-xs font-semibold text-muted-foreground">
                              {product.brand}
                            </span>
                            <span className="flex items-center gap-1 text-xs text-warning font-bold">
                              <Star className="h-3 w-3 fill-warning" /> {product.rating}
                            </span>
                          </div>

                          <Link
                            to={`/product/${product.id}`}
                            className="font-display font-bold text-sm md:text-base text-foreground hover:text-primary transition-colors block truncate"
                          >
                            {product.name}
                          </Link>

                          {/* Quick spec pills */}
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {Object.entries(product.specs).slice(0, 3).map(([k, v]) => (
                              <span key={k} className="text-[10px] px-2 py-0.5 rounded-md bg-secondary/60 text-muted-foreground">
                                {k}: <strong className="text-foreground font-semibold">{v}</strong>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Pricing Summary & Compare Accordion Trigger */}
                      <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-border/40 gap-2 shrink-0">
                        <div className="text-left md:text-right">
                          <span className="text-[10px] text-muted-foreground uppercase font-black tracking-wider block">
                            {language === "uz" ? "Eng arzon narx" : language === "ru" ? "Минимальная цена" : "Lowest Price"}
                          </span>
                          <span className="font-display text-lg md:text-xl font-bold text-emerald-400">
                            {formatPrice(cheapestStore.price, t)}
                          </span>
                          {priceSpread > 0 && (
                            <span className="text-[10px] text-muted-foreground block">
                              {language === "uz"
                                ? `Tejamkorlik: ${formatPrice(priceSpread, t)} gacha`
                                : language === "ru"
                                ? `Разница до: ${formatPrice(priceSpread, t)}`
                                : `Save up to: ${formatPrice(priceSpread, t)}`}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAddToCart(product, cheapestStore.name)}
                            className="px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 flex items-center gap-1.5 shadow-md shadow-primary/20 transition-all active:scale-95"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>{language === "uz" ? "Savatga" : language === "ru" ? "В корзину" : "Add to Cart"}</span>
                          </button>

                          <button
                            onClick={() => setExpandedProductId(isExpanded ? null : product.id)}
                            className="px-3 py-2 rounded-xl border border-border bg-secondary hover:bg-secondary/80 text-foreground text-xs font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <span>
                              {product.stores.length} {language === "uz" ? "do'kon" : language === "ru" ? "магазина" : "stores"}
                            </span>
                            {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Expandable Multi-Seller Price Comparison Table */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="border-t border-border/60 bg-secondary/20 p-4 md:p-5"
                        >
                          <div className="flex items-center justify-between mb-3 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            <span>{language === "uz" ? "Do'konlar bo'yicha narxlar taqqoslovi" : language === "ru" ? "Сравнение предложений продавцов" : "Sellers Price Comparison"}</span>
                            <span>{language === "uz" ? "Manzil:" : language === "ru" ? "Регион:" : "Destination:"} {selectedRegion}</span>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="border-b border-border/60 text-muted-foreground font-semibold">
                                  <th className="py-2.5 px-3">{language === "uz" ? "Sotuvchi / Do'kon" : language === "ru" ? "Продавец" : "Seller"}</th>
                                  <th className="py-2.5 px-3">{language === "uz" ? "Mavjudlik" : language === "ru" ? "Наличие" : "Availability"}</th>
                                  <th className="py-2.5 px-3">{language === "uz" ? "Mahsulot narxi" : language === "ru" ? "Цена товара" : "Base Price"}</th>
                                  <th className="py-2.5 px-3">{language === "uz" ? "Yetkazib berish" : language === "ru" ? "Доставка" : "Delivery"}</th>
                                  <th className="py-2.5 px-3 font-bold text-foreground">{language === "uz" ? "Yakuniy hisob" : language === "ru" ? "Итого с доставкой" : "Final Total"}</th>
                                  <th className="py-2.5 px-3 text-right">{language === "uz" ? "Harakat" : language === "ru" ? "Действие" : "Action"}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border/40">
                                {sortedStores.map((store, idx) => {
                                  const isLowest = idx === 0;
                                  const { total, deliveryLabel, deliveryAmount } = calculateFinalStorePrice(store);

                                  return (
                                    <tr key={store.name} className={`hover:bg-secondary/40 transition-colors ${isLowest ? "bg-emerald-500/[0.04]" : ""}`}>
                                      {/* Seller Name */}
                                      <td className="py-3 px-3">
                                        <div className="flex items-center gap-2">
                                          <span className="font-bold text-foreground">{store.name}</span>
                                          {isLowest && (
                                            <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                                              {language === "uz" ? "Eng arzon" : language === "ru" ? "Лучшая цена" : "Best Price"}
                                            </span>
                                          )}
                                        </div>
                                        <span className="text-[10px] text-muted-foreground">
                                          {store.deliveryTime ? `${language === "uz" ? "Muddat:" : language === "ru" ? "Срок:" : "Time:"} ${store.deliveryTime}` : "Toshkent omborida"}
                                        </span>
                                      </td>

                                      {/* Availability */}
                                      <td className="py-3 px-3">
                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                                          <CheckCircle2 className="h-3 w-3" />
                                          {language === "uz" ? "Do'konda mavjud" : language === "ru" ? "В наличии" : "In Stock"}
                                        </span>
                                      </td>

                                      {/* Base Price */}
                                      <td className="py-3 px-3 font-semibold text-foreground">
                                        {formatPrice(store.price, t)}
                                      </td>

                                      {/* Delivery Cost */}
                                      <td className="py-3 px-3">
                                        <div className="flex items-center gap-1.5 text-muted-foreground">
                                          <Truck className="h-3.5 w-3.5 text-primary" />
                                          <span className={deliveryAmount === 0 ? "text-emerald-400 font-bold" : ""}>
                                            {deliveryLabel}
                                          </span>
                                        </div>
                                      </td>

                                      {/* Final Estimated Cost */}
                                      <td className="py-3 px-3">
                                        <span className={`font-display text-sm font-bold ${isLowest ? "text-emerald-400" : "text-foreground"}`}>
                                          {formatPrice(total, t)}
                                        </span>
                                      </td>

                                      {/* Actions */}
                                      <td className="py-3 px-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                          <button
                                            onClick={() => handleAddToCart(product, store.name)}
                                            className="px-2.5 py-1.5 rounded-lg bg-primary/15 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/30 text-[11px] font-bold transition-all"
                                          >
                                            {language === "uz" ? "Sotib olish" : language === "ru" ? "Купить" : "Buy"}
                                          </button>
                                          {store.link && (
                                            <a
                                              href={store.link}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                                              title={language === "uz" ? "Do'kon sahifasi" : "Store link"}
                                            >
                                              <ExternalLink className="h-3.5 w-3.5" />
                                            </a>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SIDE-BY-SIDE SPECS COMPARISON */}
      {activeTab === "versus" && (
        <div className="space-y-6">
          {/* Selectors for Left & Right products */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Left Product Selector */}
            <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                {language === "uz" ? "1-Mahsulotni tanlang:" : language === "ru" ? "Выберите 1-й товар:" : "Select 1st Product:"}
              </label>
              <select
                value={leftProduct?.id || ""}
                onChange={(e) => setLeftProduct(products.find((p) => p.id === e.target.value) || null)}
                className="w-full py-2.5 px-3.5 rounded-xl border border-border bg-secondary/50 text-xs md:text-sm text-foreground outline-none focus:border-primary font-semibold cursor-pointer"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.category.toUpperCase()}] {p.name} — {formatPrice(p.price, t)}
                  </option>
                ))}
              </select>
            </div>

            {/* Right Product Selector */}
            <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
                {language === "uz" ? "2-Mahsulotni tanlang:" : language === "ru" ? "Выберите 2-й товар:" : "Select 2nd Product:"}
              </label>
              <select
                value={rightProduct?.id || ""}
                onChange={(e) => setRightProduct(products.find((p) => p.id === e.target.value) || null)}
                className="w-full py-2.5 px-3.5 rounded-xl border border-border bg-secondary/50 text-xs md:text-sm text-foreground outline-none focus:border-primary font-semibold cursor-pointer"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.category.toUpperCase()}] {p.name} — {formatPrice(p.price, t)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {leftProduct && rightProduct && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              {/* Product Cards Side-by-Side */}
              <div className="grid md:grid-cols-2 gap-4">
                {[leftProduct, rightProduct].map((p, idx) => {
                  const cheapestPrice = Math.min(...p.stores.map((s) => s.price));
                  return (
                    <div key={p.id + idx} className="rounded-2xl border border-border bg-card p-5 relative overflow-hidden">
                      <div className="flex gap-4 items-center">
                        <img src={p.image} alt={p.name} className="h-24 w-24 rounded-xl object-cover border border-border shrink-0" />
                        <div className="min-w-0 flex-1">
                          <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-secondary text-primary border border-border">
                            {p.category}
                          </span>
                          <h3 className="font-display font-bold text-sm md:text-base text-foreground mt-1 truncate">{p.name}</h3>
                          <div className="flex items-center gap-3 mt-1 text-xs">
                            <span className="font-display font-bold text-emerald-400 text-base">{formatPrice(cheapestPrice, t)}</span>
                            <span className="flex items-center gap-1 text-warning font-semibold">
                              <Star className="h-3.5 w-3.5 fill-warning" /> {p.rating}
                            </span>
                          </div>
                          <button
                            onClick={() => handleAddToCart(p)}
                            className="mt-3 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 flex items-center gap-1.5 transition-colors"
                          >
                            <ShoppingCart className="h-3.5 w-3.5" />
                            <span>{language === "uz" ? "Savatga qo'shish" : language === "ru" ? "В корзину" : "Add to Cart"}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Price Difference Summary Callout */}
              <div className="rounded-2xl border border-border bg-secondary/30 p-4 text-center">
                {leftProduct.price === rightProduct.price ? (
                  <span className="text-xs font-bold text-foreground">
                    {language === "uz" ? "Ikkala mahsulotning narxi bir xil" : language === "ru" ? "Оба товара стоят одинаково" : "Both products have the same price"}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-foreground">
                    {leftProduct.price < rightProduct.price ? (
                      <>
                        <strong className="text-emerald-400">{leftProduct.name}</strong> {language === "uz" ? "narxi" : ""} {formatPrice(rightProduct.price - leftProduct.price, t)} {language === "uz" ? "arzonroq" : language === "ru" ? "дешевле" : "cheaper"}
                      </>
                    ) : (
                      <>
                        <strong className="text-emerald-400">{rightProduct.name}</strong> {language === "uz" ? "narxi" : ""} {formatPrice(leftProduct.price - rightProduct.price, t)} {language === "uz" ? "arzonroq" : language === "ru" ? "дешевле" : "cheaper"}
                      </>
                    )}
                  </span>
                )}
              </div>

              {/* Specs Comparison Matrix */}
              <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
                <div className="grid grid-cols-3 gap-px bg-border/60 text-xs font-bold uppercase tracking-wider">
                  <div className="bg-card p-3.5 text-muted-foreground">{language === "uz" ? "Xususiyat" : language === "ru" ? "Характеристика" : "Specification"}</div>
                  <div className="bg-card p-3.5 text-foreground truncate">{leftProduct.name}</div>
                  <div className="bg-card p-3.5 text-foreground truncate">{rightProduct.name}</div>
                </div>

                {versusSpecs.map((spec) => {
                  const leftVal = leftProduct.specs[spec];
                  const rightVal = rightProduct.specs[spec];
                  const isDiff = leftVal !== rightVal;

                  return (
                    <div key={spec} className="grid grid-cols-3 gap-px bg-border/40 text-xs">
                      <div className="bg-card p-3 text-muted-foreground font-semibold">
                        {specToKey[spec] ? t(specToKey[spec]) : spec}
                      </div>
                      <div className={`bg-card p-3 ${isDiff ? "text-primary font-semibold" : "text-foreground"}`}>
                        {leftVal || "—"}
                      </div>
                      <div className={`bg-card p-3 ${isDiff ? "text-primary font-semibold" : "text-foreground"}`}>
                        {rightVal || "—"}
                      </div>
                    </div>
                  );
                })}

                {/* Final Price Row */}
                <div className="grid grid-cols-3 gap-px bg-border/60 text-xs font-bold">
                  <div className="bg-card p-3.5 text-muted-foreground">{language === "uz" ? "Boshlang'ich Narx" : language === "ru" ? "Цена" : "Base Price"}</div>
                  <div className={`bg-card p-3.5 font-display text-sm ${leftProduct.price <= rightProduct.price ? "text-emerald-400" : "text-foreground"}`}>
                    {formatPrice(leftProduct.price, t)}
                  </div>
                  <div className={`bg-card p-3.5 font-display text-sm ${rightProduct.price <= leftProduct.price ? "text-emerald-400" : "text-foreground"}`}>
                    {formatPrice(rightProduct.price, t)}
                  </div>
                </div>
              </div>

              {/* Gaming FPS Comparison Chart if FPS data exists */}
              {leftProduct.gamingFps && rightProduct.gamingFps && (
                <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                  <h3 className="font-display text-base font-bold text-foreground mb-4 flex items-center gap-2">
                    <ArrowLeftRight className="h-4 w-4 text-primary" />
                    <span>{language === "uz" ? "O'yin FPS taqqoslash" : language === "ru" ? "Сравнение FPS в играх" : "Gaming FPS Benchmark"}</span>
                  </h3>
                  <div className="space-y-4">
                    {Object.keys(leftProduct.gamingFps).map((game) => {
                      const lFps = leftProduct.gamingFps![game] || 0;
                      const rFps = rightProduct.gamingFps![game] || 0;
                      const maxFps = Math.max(lFps, rFps, 1);

                      return (
                        <div key={game}>
                          <div className="flex justify-between text-xs font-semibold mb-1">
                            <span className="text-muted-foreground">{game}</span>
                            <span className="text-[11px] text-muted-foreground">
                              {leftProduct.name.split(" ")[0]}: <strong className="text-primary">{lFps} FPS</strong> vs {rightProduct.name.split(" ")[0]}: <strong className="text-cyan-400">{rFps} FPS</strong>
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-3 rounded-full bg-secondary overflow-hidden">
                                <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(lFps / maxFps) * 100}%` }} />
                              </div>
                              <span className="text-xs font-bold text-foreground w-14 text-right">{lFps} FPS</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-3 rounded-full bg-secondary overflow-hidden">
                                <div className="h-full rounded-full bg-cyan-400 transition-all duration-500" style={{ width: `${(rFps / maxFps) * 100}%` }} />
                              </div>
                              <span className="text-xs font-bold text-foreground w-14 text-right">{rFps} FPS</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
