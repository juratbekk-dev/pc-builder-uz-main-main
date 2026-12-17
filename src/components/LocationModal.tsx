import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocationContext } from "@/contexts/LocationContext";
import { uzbekistanRegions, RegionData } from "@/data/locations";
import { MapPin, Search, ChevronRight, ArrowLeft, Check, Truck, Clock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

export default function LocationModal() {
  const { isModalOpen, setIsModalOpen, selectedRegion, selectedCity, setLocation } = useLocationContext();
  const { language } = useLanguage();

  const [step, setStep] = useState<"region" | "district">("region");
  const [tempRegion, setTempRegion] = useState<RegionData>(uzbekistanRegions[0]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (isModalOpen) {
      setStep("region");
      setSearch("");
      const current = uzbekistanRegions.find((r) => r.name === selectedRegion) || uzbekistanRegions[0];
      setTempRegion(current);
    }
  }, [isModalOpen, selectedRegion]);

  const handleSelectRegion = (region: RegionData) => {
    setTempRegion(region);
    setSearch("");
    setStep("district");
  };

  const handleSelectDistrict = (district: string) => {
    setLocation(tempRegion.name, district);
    setIsModalOpen(false);
  };

  const filteredRegions = uzbekistanRegions.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredDistricts = tempRegion.districts.filter((d) =>
    d.toLowerCase().includes(search.toLowerCase())
  );

  const formatCost = (cost: number) => {
    if (cost === 0) return language === "uz" ? "Bepul" : language === "ru" ? "Бесплатно" : "Free";
    return `${cost.toLocaleString("uz-UZ")} so'm`;
  };

  return (
    <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
      <DialogContent className="sm:max-w-lg border-border/80 bg-card/95 backdrop-blur-2xl shadow-2xl rounded-2xl glass-strong glow-cyan p-0 overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 pb-4 border-b border-border/50 bg-gradient-to-r from-primary/10 via-accent/5 to-transparent">
          <div className="flex items-center gap-3">
            {step === "district" && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setStep("region");
                  setSearch("");
                }}
                className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <div className="h-10 w-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0 shadow-lg shadow-primary/10">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-2">
                {step === "region"
                  ? (language === "uz" ? "Joylashuvni tanlang" : language === "ru" ? "Выберите регион" : "Select Location")
                  : `${tempRegion.name}`}
              </DialogTitle>
              <p className="text-xs text-muted-foreground mt-0.5">
                {step === "region"
                  ? (language === "uz" ? "1-qadam: Viloyatni tanlang" : language === "ru" ? "Шаг 1: Выберите область" : "Step 1: Select Region")
                  : (language === "uz" ? "2-qadam: Shahar yoki tumaningizni tanlang" : language === "ru" ? "Шаг 2: Выберите город или район" : "Step 2: Select City/District")}
              </p>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                step === "region"
                  ? (language === "uz" ? "Viloyat nomini qidirish..." : language === "ru" ? "Поиск области..." : "Search region...")
                  : (language === "uz" ? "Shahar yoki tuman qidirish..." : language === "ru" ? "Поиск города/района..." : "Search city/district...")
              }
              className="pl-9 bg-secondary/60 border-border/80 focus:border-primary/50 text-xs rounded-xl h-9"
            />
          </div>
        </div>

        {/* Content list with smooth step transitions */}
        <div className="p-4 max-h-[380px] overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            {step === "region" ? (
              <motion.div
                key="regions-list"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.15 }}
                className="space-y-1.5"
              >
                {filteredRegions.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-8">
                    {language === "uz" ? "Viloyat topilmadi" : "Region not found"}
                  </p>
                ) : (
                  filteredRegions.map((reg) => {
                    const isSelected = selectedRegion === reg.name;
                    return (
                      <button
                        key={reg.id}
                        onClick={() => handleSelectRegion(reg)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all duration-200 group ${
                          isSelected
                            ? "bg-primary/15 border-primary/40 text-foreground shadow-[0_0_15px_rgba(0,180,216,0.15)]"
                            : "bg-secondary/30 border-border/50 text-foreground hover:bg-secondary/70 hover:border-border"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                            isSelected ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground group-hover:text-foreground"
                          }`}>
                            <MapPin className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-bold text-xs text-foreground block group-hover:text-primary transition-colors">
                              {reg.name}
                            </span>
                            <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-0.5">
                              <span className="flex items-center gap-1">
                                <Truck className="h-3 w-3 text-primary" />
                                {formatCost(reg.deliveryCost)}
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3 text-accent" />
                                {reg.estimatedDays}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isSelected && (
                            <span className="h-5 w-5 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </button>
                    );
                  })
                )}
              </motion.div>
            ) : (
              <motion.div
                key="districts-list"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.15 }}
                className="space-y-1.5"
              >
                {filteredDistricts.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-8">
                    {language === "uz" ? "Shahar yoki tuman topilmadi" : "District not found"}
                  </p>
                ) : (
                  filteredDistricts.map((dist) => {
                    const isSelected = selectedRegion === tempRegion.name && selectedCity === dist;
                    return (
                      <button
                        key={dist}
                        onClick={() => handleSelectDistrict(dist)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all duration-200 group ${
                          isSelected
                            ? "bg-primary/15 border-primary/40 text-foreground shadow-[0_0_15px_rgba(0,180,216,0.15)]"
                            : "bg-secondary/30 border-border/50 text-foreground hover:bg-secondary/70 hover:border-border"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                            isSelected ? "bg-primary text-primary-foreground" : "bg-secondary/80 text-muted-foreground group-hover:text-primary"
                          }`}>
                            <MapPin className="h-3.5 w-3.5" />
                          </div>
                          <span className="font-semibold text-xs text-foreground group-hover:text-primary transition-colors">
                            {dist}
                          </span>
                        </div>

                        {isSelected && (
                          <span className="h-5 w-5 rounded-full bg-primary/20 text-primary flex items-center justify-center">
                            <Check className="h-3 w-3" />
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer info */}
        <div className="p-4 bg-secondary/30 border-t border-border/50 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {language === "uz" ? "Joriy joylashuv:" : language === "ru" ? "Текущий регион:" : "Current:"}{" "}
            <strong className="text-foreground">{selectedRegion}, {selectedCity}</strong>
          </span>
          {step === "district" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setStep("region")}
              className="text-xs text-primary hover:text-primary/80 h-7"
            >
              {language === "uz" ? "Viloyatni almashtirish" : "Change Region"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
