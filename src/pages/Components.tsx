import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Truck } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { products, categories, Category } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Components() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get("cat") as Category) || "all";
  const [activeCat, setActiveCat] = useState<string>(initialCat);
  const [deliveryOnly, setDeliveryOnly] = useState(false);

  const filtered = products
    .filter((p) => activeCat === "all" || p.category === activeCat)
    .filter((p) => !deliveryOnly || p.delivery);

  const handleCat = (cat: string) => {
    setActiveCat(cat);
    if (cat === "all") searchParams.delete("cat");
    else searchParams.set("cat", cat);
    setSearchParams(searchParams);
  };

  return (
    <div className="container py-8">
      <h1 className="font-display text-2xl font-bold text-foreground mb-6">{t("comps.title")}</h1>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        <button
          onClick={() => handleCat("all")}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            activeCat === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
          }`}
        >
          {t("comps.all")}
        </button>
        {categories.map((c) => (
          <button
            key={c.key}
            onClick={() => handleCat(c.key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              activeCat === c.key ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {c.icon} {t(c.labelKey as any)}
          </button>
        ))}
        <button
          onClick={() => setDeliveryOnly(!deliveryOnly)}
          className={`ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            deliveryOnly ? "bg-success/20 text-success" : "bg-secondary text-muted-foreground"
          }`}
        >
          <Truck className="h-3.5 w-3.5" />
          {t("card.delivery")}
        </button>
      </div>

      {/* Grid */}
      <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </motion.div>

      {filtered.length === 0 && (
        <p className="text-center text-muted-foreground py-16">{t("detail.not_found")}</p>
      )}
    </div>
  );
}
