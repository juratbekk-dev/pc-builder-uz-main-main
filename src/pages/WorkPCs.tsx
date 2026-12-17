import { useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatPrice } from "@/data/products";
import { Cpu, MemoryStick, HardDrive, Monitor, Briefcase, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import PaymentModal from "@/components/PaymentModal";

interface Category {
  id: string;
  catKey: string;
  descKey: string;
  labelKey: string;
  labelColor: string;
  labelBg: string;
  pcName: string;
  price: number;
  cpu: string;
  ram: string;
  ssd: string;
  isLaptop?: boolean;
}

const workPcsData: Category[] = [
  {
    id: "student",
    catKey: "work.cat.student",
    descKey: "work.desc.student",
    labelKey: "work.label.budget",
    labelColor: "text-success",
    labelBg: "bg-success/10 border-success/20",
    pcName: "HP ProBook / Lenovo ThinkPad",
    price: 3500000,
    cpu: "Core i3 / i5 (8th+ Gen)",
    ram: "8GB DDR4",
    ssd: "256GB SSD",
    isLaptop: true,
  },
  {
    id: "office",
    catKey: "work.cat.office",
    descKey: "work.desc.office",
    labelKey: "work.label.budget",
    labelColor: "text-primary",
    labelBg: "bg-primary/10 border-primary/20",
    pcName: "Asus / Acer Office Desktop",
    price: 2800000,
    cpu: "Intel Core i3-10100",
    ram: "8GB DDR4",
    ssd: "256GB NVMe SSD",
    isLaptop: false,
  },
  {
    id: "programmer",
    catKey: "work.cat.programmer",
    descKey: "work.desc.programmer",
    labelKey: "work.label.mid",
    labelColor: "text-warning",
    labelBg: "bg-warning/10 border-warning/20",
    pcName: "Dev Workstation Base",
    price: 6500000,
    cpu: "AMD Ryzen 5 5600G",
    ram: "16GB DDR4",
    ssd: "512GB NVMe SSD",
    isLaptop: false,
  },
  {
    id: "designer",
    catKey: "work.cat.designer",
    descKey: "work.desc.designer",
    labelKey: "work.label.mid",
    labelColor: "text-accent",
    labelBg: "bg-accent/10 border-accent/20",
    pcName: "Creator Studio Build",
    price: 8500000,
    cpu: "Intel Core i5-12400F",
    ram: "16GB / 32GB DDR4",
    ssd: "512GB M.2 SSD",
    isLaptop: false,
  }
];

export default function WorkPCs() {
  const { t, language } = useLanguage();
  const [selectedPc, setSelectedPc] = useState<Category | null>(null);

  return (
    <div className="container py-8">
      {/* Header section */}
      <div className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 text-primary mb-6"
        >
          <Briefcase className="h-8 w-8" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4"
        >
          {t("work.title")}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-muted-foreground max-w-xl mx-auto"
        >
          {t("work.subtitle")} — {t("work.cheap_best")}
        </motion.p>
      </div>

      {/* Grid of Work PCs */}
      <div className="grid md:grid-cols-2 gap-6">
        {workPcsData.map((pc, i) => (
          <motion.div
            key={pc.id}
            id={pc.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i + 0.3 }}
            className="group relative rounded-2xl border border-border bg-card p-6 overflow-hidden transition-all hover:border-primary/50 scroll-mt-20"
          >
            {/* Background Glow */}
            <div className="absolute -inset-10 bg-gradient-to-r from-primary/0 via-primary/5 to-primary/0 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-700 pointer-events-none" />

            {/* Top Label & Category */}
            <div className="flex items-start justify-between mb-6 relative">
              <div>
                <h3 className="font-display text-2xl font-bold text-foreground mb-1">
                  {t(pc.catKey as any)}
                </h3>
                <p className="text-sm text-muted-foreground">{t(pc.descKey as any)}</p>
              </div>
              <div className={`px-3 py-1 rounded-full border text-xs font-semibold ${pc.labelColor} ${pc.labelBg}`}>
                {t(pc.labelKey as any)}
              </div>
            </div>

            {/* Recommended PC Highlights */}
            <div className="rounded-xl border border-border/50 bg-secondary/30 p-5 mb-5 relative">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Monitor className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">
                    {t("work.recommended")}
                  </div>
                  <div className="font-bold text-foreground">{pc.pcName}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-card/60 border border-border/30">
                  <Cpu className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium text-foreground">{pc.cpu}</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-card/60 border border-border/30">
                  <MemoryStick className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium text-foreground">{pc.ram}</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-lg bg-card/60 border border-border/30">
                  <HardDrive className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs font-medium text-foreground">{pc.ssd}</span>
                </div>
              </div>
            </div>

            {/* Footer with Price & Buy Button */}
            <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/40 relative">
              <div>
                <div className="text-[11px] text-muted-foreground mb-0.5">{t("work.label.budget")}</div>
                <div className="font-display text-xl font-bold text-gradient-cyan">
                  {formatPrice(pc.price, t)}
                </div>
              </div>

              <Button
                size="sm"
                onClick={() => setSelectedPc(pc)}
                className="font-bold gap-1.5 text-xs bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                {language === "uz" ? "Sotib olish" : language === "ru" ? "Купить" : "Buy Now"}
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      {selectedPc && (
        <PaymentModal
          open={!!selectedPc}
          onOpenChange={(open) => !open && setSelectedPc(null)}
          product={{
            id: `work-pc-${selectedPc.id}`,
            name: selectedPc.pcName,
            price: selectedPc.price,
            category: "case",
            image: "/image.webp",
            rating: 4.9,
            reviewsCount: 18,
            stores: [{ name: "PC Build UZ Store", price: selectedPc.price, inStock: true, delivery: true }],
            specs: {
              CPU: selectedPc.cpu,
              RAM: selectedPc.ram,
              Storage: selectedPc.ssd,
            },
          }}
        />
      )}
    </div>
  );
}
