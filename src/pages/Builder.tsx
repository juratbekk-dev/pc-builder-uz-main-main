import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, CheckCircle2, AlertTriangle, XCircle, ChevronDown, Lightbulb, Zap, Cpu, HardDrive, CircuitBoard, Monitor, Box, ShoppingCart } from "lucide-react";
import { products, categories, Category, Product, formatPrice } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import PaymentModal from "@/components/PaymentModal";

type BuildSlot = { category: Category; product: Product | null };

type CompatStatus = "ok" | "warning" | "error";
interface CompatCheck {
  status: CompatStatus;
  title: string;
  message: string;
  suggestion?: string;
}

const initialBuild: BuildSlot[] = [
  { category: "cpu", product: null },
  { category: "gpu", product: null },
  { category: "ram", product: null },
  { category: "ssd", product: null },
  { category: "motherboard", product: null },
  { category: "psu", product: null },
  { category: "case", product: null },
];

const categoryIcons: Partial<Record<Category, React.ReactNode>> = {
  cpu: <Cpu className="h-5 w-5" />,
  gpu: <Monitor className="h-5 w-5" />,
  ram: <CircuitBoard className="h-5 w-5" />,
  ssd: <HardDrive className="h-5 w-5" />,
  motherboard: <CircuitBoard className="h-5 w-5" />,
  psu: <Zap className="h-5 w-5" />,
  case: <Box className="h-5 w-5" />,
};

function runCompatibilityChecks(build: BuildSlot[], t: any): CompatCheck[] {
  const checks: CompatCheck[] = [];
  const get = (cat: Category) => build.find((s) => s.category === cat)?.product;

  const cpu = get("cpu");
  const mobo = get("motherboard");
  const ram = get("ram");
  const gpu = get("gpu");
  const psu = get("psu");
  const pcCase = get("case");

  if (cpu && mobo) {
    const cpuSocket = cpu.specs["Soket"];
    const moboSocket = mobo.specs["Soket"];
    if (cpuSocket && moboSocket) {
      if (cpuSocket === moboSocket) {
        checks.push({ status: "ok", title: t("compat.cpu_mobo.title"), message: t("compat.cpu_mobo.ok", { cpuSocket }) });
      } else {
        const suggestedMobo = products.find((p) => p.category === "motherboard" && p.specs["Soket"] === cpuSocket);
        checks.push({
          status: "error",
          title: t("compat.cpu_mobo.err_title"),
          message: t("compat.cpu_mobo.err_msg", { cpuSocket, moboSocket }),
          suggestion: suggestedMobo ? t("compat.cpu_mobo.err_sug_1", { name: suggestedMobo.name, cpuSocket }) : t("compat.cpu_mobo.err_sug_2", { cpuSocket }),
        });
      }
    }
  }

  if (ram && mobo) {
    const ramType = ram.specs["Turi"]; 
    const moboRamType = mobo.specs["RAM turi"]; 
    if (ramType && moboRamType) {
      if (ramType === moboRamType) {
        checks.push({ status: "ok", title: t("compat.ram.title"), message: t("compat.ram.ok", { ramType }) });
      } else {
        const suggestedRam = products.find((p) => p.category === "ram" && p.specs["Turi"] === moboRamType);
        checks.push({
          status: "error",
          title: t("compat.ram.err_title"),
          message: t("compat.ram.err_msg", { moboRamType, ramType }),
          suggestion: suggestedRam ? t("compat.ram.err_sug_1", { name: suggestedRam.name, moboRamType }) : t("compat.ram.err_sug_2", { moboRamType }),
        });
      }
    }
  }

  if (psu && (cpu || gpu)) {
    const psuWatt = parseInt(psu.specs["Quvvat"]) || 0;
    const cpuTdp = cpu ? parseInt(cpu.specs["TDP"]) || 0 : 0;
    const gpuTdp = gpu ? parseInt(gpu.specs["TDP"]) || 0 : 0;
    const totalTdp = cpuTdp + gpuTdp;
    const recommended = Math.ceil(totalTdp * 1.25); 

    if (psuWatt >= recommended) {
      checks.push({
        status: "ok",
        title: t("compat.psu.title"),
        message: t("compat.psu.ok", { psuWatt, totalTdp, recommended }),
      });
    } else if (psuWatt >= totalTdp) {
      checks.push({
        status: "warning",
        title: t("compat.psu.warn_title"),
        message: t("compat.psu.warn_msg", { totalTdp, psuWatt, recommended }),
        suggestion: t("compat.psu.warn_sug", { recommended }),
      });
    } else {
      const suggestedPsu = products.find((p) => p.category === "psu" && parseInt(p.specs["Quvvat"]) >= recommended);
      checks.push({
        status: "error",
        title: t("compat.psu.err_title"),
        message: t("compat.psu.err_msg", { totalTdp, psuWatt }),
        suggestion: suggestedPsu ? t("compat.psu.err_sug_1", { name: suggestedPsu.name, watt: suggestedPsu.specs["Quvvat"] }) : t("compat.psu.err_sug_2", { recommended }),
      });
    }
  }

  if (gpu && pcCase) {
    const caseMaxGpu = parseInt(pcCase.specs["GPU maks uzunligi"]) || 999;
    const gpuLength = gpu.specs["TDP"] && parseInt(gpu.specs["TDP"]) > 300 ? 350 : gpu.specs["TDP"] && parseInt(gpu.specs["TDP"]) > 200 ? 310 : 260;
    if (gpuLength <= caseMaxGpu) {
      checks.push({
        status: "ok",
        title: t("compat.gpu_case.title"),
        message: t("compat.gpu_case.ok", { caseMaxGpu }),
      });
    } else {
      checks.push({
        status: "warning",
        title: t("compat.gpu_case.warn_title"),
        message: t("compat.gpu_case.warn_msg", { caseMaxGpu }),
        suggestion: t("compat.gpu_case.warn_sug"),
      });
    }
  }

  if (mobo && pcCase) {
    const moboForm = mobo.specs["Form faktor"]; 
    const caseSupports = pcCase.specs["Ona plata"] || ""; 
    if (moboForm && caseSupports) {
      if (caseSupports.includes(moboForm)) {
        checks.push({ status: "ok", title: t("compat.mobo_case.title"), message: t("compat.mobo_case.ok", { moboForm }) });
      } else {
        checks.push({
          status: "error",
          title: t("compat.mobo_case.err_title"),
          message: t("compat.mobo_case.err_msg", { moboForm, caseSupports }),
          suggestion: t("compat.mobo_case.err_sug", { moboForm }),
        });
      }
    }
  }

  return checks;
}

export default function Builder() {
  const { t, language } = useLanguage();
  const [build, setBuild] = useState<BuildSlot[]>(initialBuild);
  const [openSlot, setOpenSlot] = useState<Category | null>(null);
  const [orderOpen, setOrderOpen] = useState(false);

  const total = build.reduce((sum, s) => sum + (s.product?.price || 0), 0);
  const filledCount = build.filter((s) => s.product).length;
  const checks = useMemo(() => runCompatibilityChecks(build, t), [build, t]);

  const errorCount = checks.filter((c) => c.status === "error").length;
  const warnCount = checks.filter((c) => c.status === "warning").length;
  const okCount = checks.filter((c) => c.status === "ok").length;

  const selectProduct = (cat: Category, product: Product) => {
    setBuild((prev) => prev.map((s) => (s.category === cat ? { ...s, product } : s)));
    setOpenSlot(null);
  };

  const removeProduct = (cat: Category) => {
    setBuild((prev) => prev.map((s) => (s.category === cat ? { ...s, product: null } : s)));
  };

  const getCatLabel = (cat: Category) => {
    const c = categories.find((c) => c.key === cat);
    return c ? t(c.labelKey as any) : cat;
  }

  const statusIcon = (status: CompatStatus) => {
    if (status === "ok") return <CheckCircle2 className="h-4 w-4 text-success shrink-0" />;
    if (status === "warning") return <AlertTriangle className="h-4 w-4 text-warning shrink-0" />;
    return <XCircle className="h-4 w-4 text-destructive shrink-0" />;
  };

  const statusBg = (status: CompatStatus) => {
    if (status === "ok") return "bg-success/10 border-success/20";
    if (status === "warning") return "bg-warning/10 border-warning/20";
    return "bg-destructive/10 border-destructive/20";
  };

  return (
    <div className="container py-8 max-w-6xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gradient-cyan mb-2">{t("builder.title")}</h1>
        <p className="text-muted-foreground">{t("builder.subtitle")}</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Slots */}
        <div className="lg:col-span-2 space-y-3">
          {build.map((slot, i) => (
            <motion.div
              key={slot.category}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-2xl border border-border bg-card overflow-hidden"
            >
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${slot.product ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`}>
                    {categoryIcons[slot.category]}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{getCatLabel(slot.category)}</p>
                    {slot.product ? (
                      <p className="font-medium text-sm text-foreground">{slot.product.name}</p>
                    ) : (
                      <p className="text-sm text-muted-foreground/60 italic">{t("builder.choose")}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {slot.product && (
                    <>
                      <span className="font-display text-sm font-bold text-primary">{formatPrice(slot.product.price, t)}</span>
                      <button onClick={() => removeProduct(slot.category)} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setOpenSlot(openSlot === slot.category ? null : slot.category)}
                    className={`p-2 rounded-xl transition-all duration-200 ${
                      openSlot === slot.category
                        ? "bg-primary text-primary-foreground rotate-45"
                        : "bg-secondary text-secondary-foreground hover:bg-primary/10 hover:text-primary"
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Product picker */}
              <AnimatePresence>
                {openSlot === slot.category && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-border"
                  >
                    <div className="p-3 space-y-1.5">
                      {products
                        .filter((p) => p.category === slot.category)
                        .map((p) => (
                          <button
                            key={p.id}
                            onClick={() => selectProduct(slot.category, p)}
                            className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 text-left ${
                              slot.product?.id === p.id
                                ? "bg-primary/10 border border-primary/30"
                                : "bg-secondary/50 hover:bg-primary/5 border border-transparent"
                            }`}
                          >
                            <div>
                              <span className="text-sm font-medium text-foreground">{p.name}</span>
                              {p.specs["Soket"] && (
                                <span className="ml-2 text-xs text-muted-foreground">({p.specs["Soket"]})</span>
                              )}
                              {p.specs["Turi"] && p.category === "ram" && (
                                <span className="ml-2 text-xs text-muted-foreground">({p.specs["Turi"]})</span>
                              )}
                              {p.specs["Quvvat"] && (
                                <span className="ml-2 text-xs text-muted-foreground">({p.specs["Quvvat"]})</span>
                              )}
                            </div>
                            <span className="text-sm font-bold text-primary">{formatPrice(p.price, t)}</span>
                          </button>
                        ))}
                      {products.filter((p) => p.category === slot.category).length === 0 && (
                        <p className="text-sm text-muted-foreground text-center py-4">{t("builder.no_products")}</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Summary + Compatibility */}
        <div className="lg:col-span-1 space-y-4">
          {/* Price Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="sticky top-20 space-y-4"
          >
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-display text-lg font-bold text-foreground mb-4">{t("builder.summary")}</h2>

              <div className="space-y-2 mb-4">
                {build.filter((s) => s.product).map((s) => (
                  <div key={s.category} className="flex justify-between text-sm">
                    <span className="text-muted-foreground truncate mr-2">{s.product!.name}</span>
                    <span className="text-foreground font-medium shrink-0">{formatPrice(s.product!.price, t)}</span>
                  </div>
                ))}
                {filledCount === 0 && (
                  <p className="text-sm text-muted-foreground/60 text-center py-2">{t("builder.not_selected")}</p>
                )}
              </div>

              <div className="border-t border-border pt-4">
                <div className="flex justify-between items-baseline">
                  <span className="font-semibold text-foreground">Jami</span>
                  <span className="font-display text-2xl font-bold text-gradient-cyan">{formatPrice(total, t)}</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-primary rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${(filledCount / 7) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">{filledCount}/7</span>
                </div>

                {filledCount > 0 && (
                  <Button
                    onClick={() => setOrderOpen(true)}
                    className="w-full mt-4 font-bold gap-2 text-xs h-10 bg-gradient-to-r from-primary to-accent hover:opacity-95 shadow-md shadow-primary/20"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {language === "uz"
                      ? "Yig'ilgan PC ni sotib olish"
                      : language === "ru"
                      ? "Купить собранный ПК"
                      : "Checkout This PC Build"}
                  </Button>
                )}
              </div>
            </div>

            {/* Compatibility Panel */}
            {checks.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-bold text-foreground">{t("builder.compat")}</h2>
                  <div className="flex items-center gap-1.5">
                    {okCount > 0 && (
                      <span className="flex items-center gap-1 text-xs font-medium text-success bg-success/10 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="h-3 w-3" /> {okCount}
                      </span>
                    )}
                    {warnCount > 0 && (
                      <span className="flex items-center gap-1 text-xs font-medium text-warning bg-warning/10 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="h-3 w-3" /> {warnCount}
                      </span>
                    )}
                    {errorCount > 0 && (
                      <span className="flex items-center gap-1 text-xs font-medium text-destructive bg-destructive/10 px-2 py-0.5 rounded-full">
                        <XCircle className="h-3 w-3" /> {errorCount}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {checks.map((check, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className={`p-3 rounded-xl border ${statusBg(check.status)}`}
                    >
                      <div className="flex items-start gap-2">
                        <div className="mt-0.5">{statusIcon(check.status)}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground">{check.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{check.message}</p>
                          {check.suggestion && (
                            <div className="flex items-start gap-1.5 mt-2 pt-2 border-t border-border/50">
                              <Lightbulb className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                              <p className="text-xs text-primary">{check.suggestion}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Empty state for compatibility */}
            {filledCount < 2 && (
              <div className="rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center">
                <CircuitBoard className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">{t("builder.min2")}</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {orderOpen && (
        <PaymentModal
          open={orderOpen}
          onOpenChange={setOrderOpen}
          product={{
            id: "custom-builder-pc",
            name: `Custom PC Build (${filledCount} components)`,
            price: total,
            category: "case",
            image: "/image.webp",
            rating: 5.0,
            reviewsCount: 1,
            stores: [{ name: "PC Build UZ", price: total, inStock: true, delivery: true }],
            specs: {},
          }}
          builderItems={build.filter((s) => s.product).map((s) => ({ name: s.product!.name, price: s.product!.price }))}
        />
      )}
    </div>
  );
}
