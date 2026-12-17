import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Menu, X, Cpu, Monitor, Gamepad2, BarChart3, Wrench, User, LogIn, Moon, Sun, Briefcase, ShoppingBag, MessageSquare,
  Home, Laptop, Sparkles, Truck, ChevronDown, Info, MapPin, ShoppingCart, Heart
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { supabase } from "@/integrations/supabase/client";
import { languageDetails, Language } from "@/lib/translations";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import AuthModal from "@/components/AuthModal";
import LocationModal from "@/components/LocationModal";
import ChatDrawer from "./ChatDrawer";
import { getUnreadCount, getUsedProducts } from "@/data/usedProducts";
import { products, gameRequirements } from "@/data/products";

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { selectedRegion, selectedCity, openLocationModal, deliveryCost, estimatedDays } = useLocationContext();
  const { totalItems } = useCart();
  const { totalWishlist } = useWishlist();
  const [unreadChats, setUnreadChats] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deliveryOpen, setDeliveryOpen] = useState(false);
  
  const [profile, setProfile] = useState<{ full_name: string | null } | null>(null);
  
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  interface NavLinkItem {
    uzLabel: string;
    enLabel: string;
    ruLabel: string;
    uzDesc?: string;
    enDesc?: string;
    ruDesc?: string;
    path: string;
    icon?: React.ComponentType<{ className?: string }>;
    badge?: string;
  }

  const catalogLinks: NavLinkItem[] = [
    { 
      path: "/components", 
      uzLabel: "PC Komponentlari", 
      enLabel: "Components", 
      ruLabel: "Комплектующие", 
      uzDesc: "Barcha kerakli qismlar", 
      enDesc: "Individual parts and hardware", 
      ruDesc: "Все детали для вашего компьютера", 
      icon: Cpu 
    },
    { 
      path: "/builder", 
      uzLabel: "PC Yig'ish", 
      enLabel: "PC Builder", 
      ruLabel: "Сборка ПК", 
      uzDesc: "Kompyuterni o'zingiz yig'ing", 
      enDesc: "Customize and build your dream system", 
      ruDesc: "Конструктор совместимости комплектующих", 
      icon: Wrench 
    },
    { 
      path: "/recommendations", 
      uzLabel: "Aqlli PC Tavsiyalari", 
      enLabel: "Smart PC Recommendations", 
      ruLabel: "Умные рекомендации ПК", 
      uzDesc: "Maqsadingiz va byudjetingizga mos tizim", 
      enDesc: "Personalized by your goal and budget", 
      ruDesc: "Подбор по вашим целям и бюджету", 
      icon: Sparkles,
      badge: "Smart" 
    },
    { 
      path: "/games", 
      uzLabel: "O'yin kompyuterlari", 
      enLabel: "Gaming PCs", 
      ruLabel: "Игровые ПК", 
      uzDesc: "O'yinlar uchun maxsus PC'lar", 
      enDesc: "Systems built for gaming", 
      ruDesc: "Сборки для максимального FPS", 
      icon: Gamepad2 
    },
    { 
      path: "/work-pcs", 
      uzLabel: "Ish / Ofis kompyuterlari", 
      enLabel: "Office / Work PCs", 
      ruLabel: "Рабочие ПК", 
      uzDesc: "Ish va o'qish uchun ishonchli tizimlar", 
      enDesc: "Reliable workstations for business", 
      ruDesc: "Надежные ПК для работы и учебы", 
      icon: Briefcase 
    },
    { 
      path: "/used-pcs?type=laptop", 
      uzLabel: "Noutbuklar", 
      enLabel: "Laptops", 
      ruLabel: "Ноутбуки", 
      uzDesc: "Ishlatilgan va yangi noutbuklar", 
      enDesc: "Premium used and new laptops", 
      ruDesc: "Б/у и новые ноутбуки", 
      icon: Laptop 
    },
    { 
      path: "/used-pcs", 
      uzLabel: "Ishlatilgan PC & Noutbuklar", 
      enLabel: "Used PCs & Laptops", 
      ruLabel: "Б/у ПК и Ноутбуки", 
      uzDesc: "Bozordagi ikkinchi qo'l e'lonlar", 
      enDesc: "High-quality secondhand marketplace", 
      ruDesc: "Объявления о покупке/продаже б/у", 
      icon: ShoppingBag 
    },
  ];

  const toolsLinks: NavLinkItem[] = [
    { 
      path: "/compare", 
      uzLabel: "Narx Taqqoslash", 
      enLabel: "Price Comparison", 
      ruLabel: "Сравнение цен", 
      uzDesc: "Do'konlar narxlarini solishtiring", 
      enDesc: "Compare prices across stores", 
      ruDesc: "Сравнение цен в магазинах", 
      icon: BarChart3 
    },
    { 
      path: "/delivery", 
      uzLabel: "Yetkazib Berish", 
      enLabel: "Delivery Map", 
      ruLabel: "Карта Доставки", 
      uzDesc: "Viloyatlar bo'yicha yetkazish xaritasi", 
      enDesc: "Regional delivery rates and map", 
      ruDesc: "Зоны и тарифы доставки", 
      icon: Truck 
    },
    { 
      path: "/ai", 
      uzLabel: "AI Yordamchi", 
      enLabel: "AI Assistant", 
      ruLabel: "ИИ Помощник", 
      uzDesc: "Sun'iy intellekt maslahatchisi", 
      enDesc: "AI chat assistant & consultation", 
      ruDesc: "Умный диалог и консультации", 
      icon: MessageSquare 
    },
  ];

  const menuLinks = [...catalogLinks, ...toolsLinks];

  const getLabel = (item: NavLinkItem) => {
    if (language === "uz") return item.uzLabel;
    if (language === "ru") return item.ruLabel;
    return item.enLabel;
  };

  const getDesc = (item: NavLinkItem) => {
    if (language === "uz") return item.uzDesc;
    if (language === "ru") return item.ruDesc;
    return item.enDesc;
  };

  useEffect(() => {
    if (!user) {
      setUnreadChats(0);
      return;
    }
    setUnreadChats(getUnreadCount(user.id));
    
    const handleUpdate = () => {
      setUnreadChats(getUnreadCount(user.id));
    };
    
    window.addEventListener("pc_builder_chat_update", handleUpdate as EventListener);
    return () => {
      window.removeEventListener("pc_builder_chat_update", handleUpdate as EventListener);
    };
  }, [user]);

  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    const fetchProfile = async () => {
      try {
        const { data } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("user_id", user.id)
          .maybeSingle();
        
        if (data) {
          setProfile(data);
        }
      } catch (err) {
        console.error("Error fetching profile in Layout:", err);
      }
    };

    fetchProfile();

    const handleProfileUpdate = () => {
      fetchProfile();
    };

    window.addEventListener("profile_update", handleProfileUpdate);
    return () => {
      window.removeEventListener("profile_update", handleProfileUpdate);
    };
  }, [user]);

  // Click outside suggestions & menu ref handler
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (menuContainerRef.current && !menuContainerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    if (!val.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const q = val.toLowerCase();
    const results: any[] = [];

    // 1. Search Games
    gameRequirements.forEach((g) => {
      if (g.game.toLowerCase().includes(q)) {
        results.push({
          type: "game",
          title: g.game,
          subtitle: language === "uz" ? "O'yin bo'yicha tizim" : language === "ru" ? "Игровая система" : "Gaming System",
          url: `/games?game=${encodeURIComponent(g.game)}`,
          id: `game-${g.game}`,
        });
      }
    });

    // 2. Search Components
    products.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) {
        results.push({
          type: "component",
          title: p.name,
          subtitle: language === "uz" ? "PC Komponenti" : language === "ru" ? "Компонент ПК" : "PC Component",
          url: `/product/${p.id}`,
          id: `product-${p.id}`,
        });
      }
    });

    // 3. Search Used
    const used = getUsedProducts();
    used.forEach((u) => {
      if (u.title.toLowerCase().includes(q) || u.brand.toLowerCase().includes(q) || u.description.toLowerCase().includes(q)) {
        results.push({
          type: "secondhand",
          title: u.title,
          subtitle: u.type === "laptop" 
            ? (language === "uz" ? "Noutbuk (Ishlatilgan)" : language === "ru" ? "Ноутбук (Б/у)" : "Laptop (Used)")
            : (language === "uz" ? "Kompyuter (Ishlatilgan)" : language === "ru" ? "ПК (Б/у)" : "PC (Used)"),
          url: `/used-pcs/${u.id}`,
          id: `used-${u.id}`,
        });
      }
    });

    // 4. Search Professions
    const professions = [
      { id: "student", uz: "Talaba (O'qish/Ofis)", en: "Student (Work/Office)", ru: "Студент (Учеба/Офис)" },
      { id: "office", uz: "Ofis xodimi (Word/Excel)", en: "Office worker (Word/Excel)", ru: "Офисный работник" },
      { id: "designer", uz: "Dizayner (Photoshop/Render)", en: "Designer (Graphics/Photos)", ru: "Дизайнер (Графика/Фото)" },
      { id: "programmer", uz: "Dasturchi (Kod yozish)", en: "Programmer (Coding/VS Code)", ru: "Программист (Код)" },
    ];
    professions.forEach((p) => {
      const matchText = `${p.uz} ${p.en} ${p.ru}`.toLowerCase();
      if (matchText.includes(q)) {
        results.push({
          type: "profession",
          title: language === "uz" ? p.uz : language === "ru" ? p.ru : p.en,
          subtitle: language === "uz" ? "Kasbga mos PC tavsiyasi" : language === "ru" ? "Рекомендация ПК по профессии" : "Work PC recommendation",
          url: `/work-pcs#${p.id}`,
          id: `profession-${p.id}`,
        });
      }
    });

    setSuggestions(results.slice(0, 8));
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (suggestion: any) => {
    setSearch("");
    setShowSuggestions(false);
    
    if (suggestion.url.includes("#")) {
      const [path, hash] = suggestion.url.split("#");
      navigate(path);
      setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    } else {
      navigate(suggestion.url);
    }
  };

  const handleOpenChats = () => {
    if (!user) {
      setAuthOpen(true);
    } else {
      window.dispatchEvent(new CustomEvent("pc_builder_open_chats_list"));
    }
  };

  return (
    <div className="min-h-screen bg-background bg-noise">
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/[0.03] rounded-full blur-[120px] pointer-events-none" />

      <nav className="sticky top-0 z-50 glass-strong border-b border-border/30">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 transition-shadow group-hover:shadow-primary/40">
              <Cpu className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-base font-bold tracking-wide text-foreground">
              PC BUILDER <span className="text-gradient-cyan">UZ</span>
            </span>
          </Link>

          {/* Desktop Navigation Layout */}
          <div className="hidden lg:flex items-center gap-1.5 flex-1 justify-center max-w-5xl">
            {/* Home link */}
            <Link
              to="/"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-300 border shrink-0 ${
                location.pathname === "/"
                  ? "bg-primary/15 border-primary/30 text-primary shadow-[0_0_15px_rgba(0,180,216,0.15)]"
                  : "bg-transparent border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/40 hover:border-border/30"
              }`}
            >
              <Home className="h-4 w-4" />
              <span>{language === "uz" ? "Bosh sahifa" : language === "ru" ? "Главная" : "Home"}</span>
            </Link>

            {/* ☰ Menu dropdown button */}
            <div
              ref={menuContainerRef}
              className="relative"
              onMouseEnter={() => setMenuOpen(true)}
              onMouseLeave={() => setMenuOpen(false)}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen(!menuOpen);
                }}
                id="header-menu-btn"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all duration-300 relative ${
                  menuOpen 
                    ? "bg-primary/10 border-primary text-primary shadow-lg shadow-primary/10" 
                    : "bg-secondary/60 border-border/60 text-foreground hover:bg-secondary hover:border-muted-foreground/30"
                }`}
              >
                <span className="text-sm">☰</span>
                <span>{language === "uz" ? "Menyu" : language === "ru" ? "Меню" : "Menu"}</span>
                <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-300 ${menuOpen ? "rotate-180" : ""}`} />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute left-0 top-full mt-2 w-[340px] max-h-[82vh] overflow-y-auto bg-card/95 border border-border/80 rounded-2xl shadow-2xl p-2.5 glass-strong z-50 flex flex-col gap-1 outline-none"
                    style={{ boxShadow: "0 20px 45px rgba(0, 153, 255, 0.16), 0 0 20px rgba(0, 153, 255, 0.05)" }}
                  >
                    {/* Catalog section */}
                    <div className="px-2 pt-1 pb-1 text-[10px] font-black uppercase tracking-wider text-muted-foreground/70">
                      {language === "uz" ? "Katalog & Yechimlar" : language === "ru" ? "Каталог и решения" : "Catalog & Systems"}
                    </div>

                    {catalogLinks.map((link) => {
                      const Icon = link.icon!;
                      const active = location.pathname === link.path || (link.path.includes('?') && location.pathname + location.search === link.path);
                      return (
                        <Link
                          key={link.path}
                          to={link.path}
                          onClick={() => setMenuOpen(false)}
                          className={`flex items-center gap-3 p-2 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                            active 
                              ? "bg-primary/15 text-primary" 
                              : "text-foreground hover:bg-secondary/60"
                          }`}
                        >
                          <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors duration-200 ${
                            active
                              ? "bg-primary/25 border-primary/40 text-primary"
                              : "bg-secondary border-border/60 text-muted-foreground group-hover:bg-primary/15 group-hover:border-primary/20 group-hover:text-primary"
                          }`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="block text-xs font-bold leading-tight group-hover:text-primary transition-colors">
                                {getLabel(link)}
                              </span>
                              {link.badge && (
                                <span className="text-[9px] font-black px-1.5 py-0.2 rounded-full bg-primary/20 text-primary border border-primary/30 uppercase tracking-wider">
                                  {link.badge}
                                </span>
                              )}
                            </div>
                            {link.uzDesc && (
                              <span className="block text-[10px] text-muted-foreground/80 mt-0.5 leading-tight truncate">
                                {getDesc(link)}
                              </span>
                            )}
                          </div>
                        </Link>
                      );
                    })}

                    <div className="h-px bg-border/50 my-1 mx-2" />

                    {/* Tools section */}
                    <div className="px-2 pt-1 pb-1 text-[10px] font-black uppercase tracking-wider text-muted-foreground/70">
                      {language === "uz" ? "Asboblar & Xizmatlar" : language === "ru" ? "Инструменты и сервисы" : "Tools & Services"}
                    </div>

                    {toolsLinks.map((link) => {
                      const Icon = link.icon!;
                      const active = location.pathname === link.path;
                      return (
                        <Link
                          key={link.path}
                          to={link.path}
                          onClick={() => setMenuOpen(false)}
                          className={`flex items-center gap-3 p-2 rounded-xl transition-all duration-200 group relative overflow-hidden ${
                            active 
                              ? "bg-primary/15 text-primary" 
                              : "text-foreground hover:bg-secondary/60"
                          }`}
                        >
                          <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border transition-colors duration-200 ${
                            active
                              ? "bg-primary/25 border-primary/40 text-primary"
                              : "bg-secondary border-border/60 text-muted-foreground group-hover:bg-primary/15 group-hover:border-primary/20 group-hover:text-primary"
                          }`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="block text-xs font-bold leading-tight group-hover:text-primary transition-colors">
                              {getLabel(link)}
                            </span>
                            {link.uzDesc && (
                              <span className="block text-[10px] text-muted-foreground/80 mt-0.5 leading-tight truncate">
                                {getDesc(link)}
                              </span>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Search Bar with live suggestions */}
            <div ref={searchContainerRef} className="relative flex-1 max-w-[280px] mx-2">
              <div className="flex items-center gap-2 bg-secondary/60 rounded-xl px-3 py-2 border border-border/50 focus-within:border-primary/40 focus-within:shadow-[0_0_15px_rgba(0,180,216,0.15)] transition-all">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input
                  value={search}
                  onChange={handleSearchChange}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder={t("nav.search")}
                  className="bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none w-full font-medium"
                />
              </div>

              <AnimatePresence>
                {showSuggestions && suggestions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className="absolute left-0 right-0 top-full mt-2 w-[300px] bg-card/95 border border-border/80 rounded-2xl shadow-2xl overflow-hidden glass-strong z-50 p-2 flex flex-col gap-1 max-h-[380px] overflow-y-auto"
                    style={{ boxShadow: "0 20px 40px rgba(0, 153, 255, 0.15), 0 0 20px rgba(0, 153, 255, 0.05)" }}
                  >
                    {suggestions.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleSuggestionClick(item)}
                        className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-primary/5 text-left transition-all duration-200 group relative"
                      >
                        <div className="flex flex-col min-w-0 pr-2">
                          <span className="text-[11px] font-bold text-foreground group-hover:text-primary transition-colors truncate">
                            {item.title}
                          </span>
                          <span className="text-[9px] text-muted-foreground mt-0.5 truncate">
                            {item.subtitle}
                          </span>
                        </div>
                        <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full shrink-0 uppercase tracking-wide border ${
                          item.type === "game" 
                            ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                            : item.type === "component"
                            ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                            : item.type === "secondhand"
                            ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        }`}>
                          {item.type === "game" ? "Game" : item.type === "component" ? "Part" : item.type === "secondhand" ? "Used" : "Job"}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right actions: Location Selector, Wishlist, Cart, Language Switcher, User Auth, Mobile menu trigger */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Separate My Wishlist Button ❤️ */}
            <Link
              to="/wishlist"
              id="header-wishlist-btn"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border text-xs font-bold transition-all duration-300 shrink-0 group relative ${
                location.pathname === "/wishlist"
                  ? "bg-rose-500/15 border-rose-500/40 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.15)]"
                  : "bg-secondary/50 hover:bg-secondary border-border/80 hover:border-rose-500/40 text-foreground"
              }`}
              title={language === "uz" ? "Mening istaklarim" : language === "ru" ? "Мои желания" : "My Wishlist"}
            >
              <div className="relative flex items-center justify-center">
                <Heart
                  className={`h-4 w-4 text-rose-500 transition-transform group-hover:scale-110 ${
                    totalWishlist > 0 ? "fill-rose-500" : ""
                  }`}
                />
                {totalWishlist > 0 && (
                  <span className="absolute -top-2 -right-2 h-4 min-w-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-md">
                    {totalWishlist}
                  </span>
                )}
              </div>
              <span className="hidden md:inline font-bold">
                {language === "uz" ? "Istaklar" : language === "ru" ? "Желания" : "Wishlist"}
              </span>
            </Link>

            {/* Separate Shopping Cart Button 🛒 */}
            <Link
              to="/cart"
              id="header-cart-btn"
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border text-xs font-bold transition-all duration-300 shrink-0 group relative ${
                location.pathname === "/cart"
                  ? "bg-primary/15 border-primary/40 text-primary shadow-[0_0_15px_rgba(0,180,216,0.15)]"
                  : "bg-secondary/50 hover:bg-secondary border-border/80 hover:border-primary/40 text-foreground"
              }`}
              title={language === "uz" ? "Savat" : language === "ru" ? "Корзина" : "Cart"}
            >
              <div className="relative flex items-center justify-center">
                <ShoppingCart className="h-4 w-4 text-primary transition-transform group-hover:scale-110" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 h-4 min-w-[16px] px-1 rounded-full bg-primary text-primary-foreground text-[9px] font-black flex items-center justify-center shadow-md">
                    {totalItems}
                  </span>
                )}
              </div>
              <span className="hidden md:inline font-bold">
                {language === "uz" ? "Savat" : language === "ru" ? "Корзина" : "Cart"}
              </span>
            </Link>

            {/* Location Selector Button */}
            <button
              onClick={openLocationModal}
              id="header-location-btn"
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-secondary/50 hover:bg-secondary border border-border/80 hover:border-primary/40 text-foreground text-xs font-semibold transition-all duration-300 shrink-0 group relative overflow-hidden"
            >
              <MapPin className="h-4 w-4 text-primary group-hover:scale-110 transition-transform shrink-0" />
              <div className="hidden lg:flex flex-col text-left max-w-[110px] xl:max-w-[140px]">
                <span className="text-[9px] text-muted-foreground font-semibold leading-none truncate">
                  {language === "uz" ? "Joylashuv" : language === "ru" ? "Регион" : "Location"}
                </span>
                <span className="text-[11px] font-bold text-foreground group-hover:text-primary transition-colors leading-tight mt-0.5 truncate">
                  {selectedRegion}
                </span>
              </div>
            </button>

            {/* Language Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center justify-center p-2 rounded-xl text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors overflow-hidden relative">
                  <div className="absolute inset-0 w-full h-full pointer-events-none rounded-xl" style={{ boxShadow: 'inset 0 0 10px rgba(0, 153, 255, 0.2)' }} />
                  <img 
                    src={languageDetails[language].flag} 
                    alt={languageDetails[language].name} 
                    className="w-5 object-cover rounded shadow-[0_0_8px_rgba(0,153,255,0.6)]" 
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-background/95 backdrop-blur-xl border-border/50 min-w-[120px]">
                {(Object.keys(languageDetails) as Language[]).map((lang) => {
                  const isActive = language === lang;
                  const detail = languageDetails[lang];
                  return (
                    <DropdownMenuItem 
                      key={lang} 
                      onClick={() => setLanguage(lang)}
                      className={`flex items-center gap-3 cursor-pointer py-2.5 px-3 rounded-lg transition-all ${isActive ? 'bg-primary/20 text-foreground' : 'text-muted-foreground'}`}
                    >
                      <img 
                        src={detail.flag} 
                        alt={detail.name} 
                        className={`w-5 rounded transition-all duration-300 ${isActive ? 'shadow-[0_0_10px_rgba(0,255,255,0.8)] scale-110' : 'opacity-70'}`} 
                      />
                      <span className={`text-[13px] font-medium ${isActive ? 'text-foreground' : ''}`}>{detail.name}</span>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Auth / Account button */}
            {user ? (() => {
              const displayName = profile?.full_name || user?.displayName || user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || user?.phone || t("nav.account");
              const avatarUrl = user?.photoURL || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;
              return (
                <Link
                  to="/account"
                  id="header-user-profile"
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-secondary/50 hover:bg-secondary border border-border/80 text-foreground text-xs font-bold hover:border-primary/30 transition-all duration-300 shrink-0 group relative overflow-hidden"
                >
                  <span className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <div className="relative h-7 w-7 rounded-lg overflow-hidden shrink-0 border border-border/60 group-hover:border-primary/50 transition-colors flex items-center justify-center bg-gradient-to-br from-primary to-accent text-primary-foreground font-black text-xs shadow-inner">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
                    ) : (
                      <span>{displayName.charAt(0).toUpperCase()}</span>
                    )}
                  </div>

                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-[9px] text-muted-foreground font-semibold leading-none">{t("nav.account")}</span>
                    <span className="text-[11px] font-bold text-foreground group-hover:text-primary transition-colors leading-tight mt-0.5 truncate max-w-[80px]">
                      {displayName}
                    </span>
                  </div>
                </Link>
              );
            })() : (
              <button
                onClick={() => setAuthOpen(true)}
                id="header-login-btn"
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 transition-colors shrink-0"
              >
                <LogIn className="h-4 w-4" />
                <span>{t("nav.login")}</span>
              </button>
            )}

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl text-muted-foreground hover:text-foreground transition-colors"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-border/50 overflow-hidden bg-background/95 backdrop-blur-xl"
            >
              <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
                {/* Search Bar for Mobile */}
                <div className="relative">
                  <div className="flex items-center gap-2 bg-secondary/60 rounded-xl px-3 py-2 border border-border/50">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <input
                      value={search}
                      onChange={handleSearchChange}
                      placeholder={t("nav.search")}
                      className="bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none w-full font-medium"
                    />
                  </div>
                  {suggestions.length > 0 && (
                    <div className="mt-2 bg-card/90 border border-border rounded-xl p-1.5 flex flex-col gap-1 max-h-[250px] overflow-y-auto">
                      {suggestions.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setMobileOpen(false);
                            handleSuggestionClick(item);
                          }}
                          className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-primary/5 text-left text-xs font-semibold"
                        >
                          <span className="truncate pr-2 text-foreground">{item.title}</span>
                          <span className="text-[8px] font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary shrink-0 uppercase">{item.type}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Cart & Wishlist Mobile Quick Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/cart"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                      location.pathname === "/cart"
                        ? "bg-primary/15 border-primary/40 text-primary"
                        : "border-border bg-secondary/40 text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-primary" />
                      <span>{language === "uz" ? "Savat" : language === "ru" ? "Корзина" : "Cart"}</span>
                    </div>
                    {totalItems > 0 && (
                      <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-black flex items-center justify-center">
                        {totalItems}
                      </span>
                    )}
                  </Link>

                  <Link
                    to="/wishlist"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                      location.pathname === "/wishlist"
                        ? "bg-rose-500/15 border-rose-500/40 text-rose-500"
                        : "border-border bg-secondary/40 text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
                      <span>{language === "uz" ? "Istaklar" : language === "ru" ? "Желания" : "Wishlist"}</span>
                    </div>
                    {totalWishlist > 0 && (
                      <span className="h-5 min-w-[20px] px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center">
                        {totalWishlist}
                      </span>
                    )}
                  </Link>
                </div>

                {/* Home Link for Mobile */}
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    location.pathname === "/"
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <Home className="h-4 w-4 shrink-0" />
                  <span>{language === "uz" ? "Bosh sahifa" : language === "ru" ? "Главная" : "Home"}</span>
                </Link>

                {/* Catalog items */}
                <div className="space-y-1">
                  <div className="text-[10px] font-black tracking-widest text-muted-foreground uppercase px-4 pb-2 border-b border-border/30 mb-2">
                    {language === "uz" ? "Katalog & Yechimlar" : language === "ru" ? "Каталог и решения" : "Catalog & Systems"}
                  </div>
                  {catalogLinks.map((link) => {
                    const Icon = link.icon!;
                    const active = location.pathname === link.path || (link.path.includes('?') && location.pathname + location.search === link.path);
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                          active
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="h-4 w-4 shrink-0 text-primary" />
                          <span>{getLabel(link)}</span>
                        </div>
                        {link.badge && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-primary/20 text-primary border border-primary/30 uppercase">
                            {link.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>

                {/* Tools & Services items */}
                <div className="space-y-1">
                  <div className="text-[10px] font-black tracking-widest text-muted-foreground uppercase px-4 pb-2 border-b border-border/30 mb-2">
                    {language === "uz" ? "Asboblar & Xizmatlar" : language === "ru" ? "Инструменты и сервисы" : "Tools & Services"}
                  </div>
                  {toolsLinks.map((link) => {
                    const Icon = link.icon!;
                    const active = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                          active
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0 text-primary" />
                        <span>{getLabel(link)}</span>
                      </Link>
                    );
                  })}
                </div>

                {/* Theme, Location and Chats */}
                <div className="space-y-1 pt-2 border-t border-border/30">
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      openLocationModal();
                    }}
                    className="flex w-full items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span>{language === "uz" ? "Joylashuv" : language === "ru" ? "Регион" : "Location"}</span>
                    </div>
                    <span className="text-xs font-bold text-primary truncate max-w-[130px]">
                      {selectedRegion}
                    </span>
                  </button>

                  <button
                    onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                    className="flex w-full items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                  >
                    {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                    <span>{theme === "dark" ? t("theme.light") : t("theme.dark")}</span>
                  </button>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      handleOpenChats();
                    }}
                    className="flex w-full items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors text-muted-foreground hover:text-foreground hover:bg-secondary/50 relative"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>{language === "uz" ? "Suhbatlar" : language === "ru" ? "Сообщения" : "Chats"}</span>
                    {unreadChats > 0 && (
                      <span className="ml-auto h-5 min-w-[20px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-black flex items-center justify-center shadow-lg shadow-primary/20">
                        {unreadChats}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="relative">{children}</main>

      <footer className="border-t border-border/50 py-12 mt-24">
        <div className="container">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Cpu className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-display text-sm font-bold tracking-wide text-muted-foreground">{t("footer.title")}</span>
            </div>
            <p className="text-xs text-muted-foreground">{t("footer.desc")}</p>
          </div>
        </div>
      </footer>

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
      <LocationModal />
      <ChatDrawer />
      
      {/* Delivery Information Modal */}
      <Dialog open={deliveryOpen} onOpenChange={setDeliveryOpen}>
        <DialogContent className="sm:max-w-md border-border bg-card shadow-2xl glass-strong">
          <DialogHeader className="border-b border-border/40 pb-3 flex flex-row items-center gap-2">
            <div className="h-9 w-9 bg-primary/15 rounded-xl flex items-center justify-center">
              <Truck className="h-5 w-5 text-primary" />
            </div>
            <DialogTitle className="text-base font-bold text-foreground">
              {language === "uz" ? "Yetkazib berish xizmati" : language === "ru" ? "Служба доставки" : "Delivery Information"}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-2.5 text-xs text-muted-foreground leading-relaxed">
            {/* Active User Location Estimate Card */}
            <div className="p-3.5 rounded-xl bg-primary/10 border border-primary/30 flex items-center justify-between gap-3 shadow-inner">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center shrink-0">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider block">
                    {language === "uz" ? "Sizning joylashuvingiz:" : "Your Location:"}
                  </span>
                  <span className="font-bold text-xs text-foreground block">
                    {selectedRegion}, {selectedCity}
                  </span>
                  <span className="text-[11px] text-primary font-semibold block mt-0.5">
                    {deliveryCost === 0 ? (language === "uz" ? "Yetkazib berish: Bepul" : "Free Delivery") : `Yetkazib berish: ${deliveryCost.toLocaleString("uz-UZ")} so'm`} ({estimatedDays})
                  </span>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDeliveryOpen(false);
                  openLocationModal();
                }}
                className="h-8 text-[11px] font-bold rounded-lg border-primary/40 text-primary hover:bg-primary/20 shrink-0"
              >
                {language === "uz" ? "O'zgartirish" : "Change"}
              </Button>
            </div>
            {language === "uz" ? (
              <>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">1. Toshkent shahri bo'ylab yetkazib berish</h4>
                  <p>Yandex Taxi yoki shaxsiy kurer orqali tezkor (1-3 soat ichida) yetkazib beriladi. Yetkazib berish narxi masofaga qarab 30 000 so'mdan boshlanadi.</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">2. Viloyatlar bo'ylab kurerlik xizmati</h4>
                  <p>BTS, Fargo kabi professional pochta xizmatlari orqali 24-48 soat ichida uyingizgacha yetkazib beriladi. To'lovlar xavfsiz holda rasmiylashtiriladi.</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">3. Xavfsizlik qoidalari</h4>
                  <p className="text-amber-400 font-medium flex gap-1.5 items-start bg-amber-500/5 border border-amber-500/10 p-2.5 rounded-xl">
                    <Info className="h-4 w-4 shrink-0 mt-0.5" />
                    Firibgarlardan ehtiyot bo'ling! Mahsulotni kurer oldida ochib, tekshirib, butunligiga ishonch hosil qilgachgina to'lovni amalga oshiring.
                  </p>
                </div>
              </>
            ) : language === "ru" ? (
              <>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">1. Доставка по городу Ташкент</h4>
                  <p>Быстрая доставка через Яндекс Такси или собственного курьера в течение 1-3 часов. Стоимость доставки начинается от 30 000 сум в зависимости от расстояния.</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">2. Доставка в регионы Узбекистана</h4>
                  <p>Доставка до двери в течение 24-48 часов через профессиональные почтовые службы, такие как BTS или Fargo.</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">3. Правила безопасности</h4>
                  <p className="text-amber-400 font-medium flex gap-1.5 items-start bg-amber-500/5 border border-amber-500/10 p-2.5 rounded-xl">
                    <Info className="h-4 w-4 shrink-0 mt-0.5" />
                    Остерегайтесь мошенников! Вскрывайте посылку в присутствии курьера, проверяйте работоспособность и оплачивайте только после подтверждения целостности.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">1. Express Delivery in Tashkent</h4>
                  <p>Delivered via Yandex Taxi or personal courier within 1-3 hours. Delivery prices start from 30,000 UZS depending on the distance.</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">2. Regional Shipping</h4>
                  <p>Shipped directly to your doorstep within 24-48 hours using professional delivery networks like BTS or Fargo.</p>
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-foreground">3. Safety Advice</h4>
                  <p className="text-amber-400 font-medium flex gap-1.5 items-start bg-amber-500/5 border border-amber-500/10 p-2.5 rounded-xl">
                    <Info className="h-4 w-4 shrink-0 mt-0.5" />
                    Beware of scammers! Open and inspect your package in front of the courier and verify its condition before making any payments.
                  </p>
                </div>
              </>
            )}
          </div>
          
          <Button onClick={() => setDeliveryOpen(false)} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold mt-2.5 rounded-xl">
            {language === "uz" ? "Yopish" : language === "ru" ? "Закрыть" : "Close"}
          </Button>
        </DialogContent>
      </Dialog>

      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
      <ChatDrawer />
    </div>
  );
}
