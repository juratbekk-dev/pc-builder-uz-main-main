import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Cpu, Gamepad2, Wrench, BarChart3, ChevronRight, Sparkles } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { products, gameRequirements, formatPrice } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";
import LiveWallpaper from "@/components/LiveWallpaper";


const features = [
  { icon: Cpu, titleKey: "index.features.comp.title", descKey: "index.features.comp.desc", link: "/components", color: "from-primary/20 to-primary/5" },
  { icon: Wrench, titleKey: "index.features.build.title", descKey: "index.features.build.desc", link: "/builder", color: "from-accent/20 to-accent/5" },
  { icon: Gamepad2, titleKey: "index.features.games.title", descKey: "index.features.games.desc", link: "/games", color: "from-warning/20 to-warning/5" },
  { icon: BarChart3, titleKey: "index.features.compare.title", descKey: "index.features.compare.desc", link: "/compare", color: "from-success/20 to-success/5" },
] as const;

const fadeUp = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-50px" },
  transition: { duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] as const },
};

export default function Index() {
  const { t, language } = useLanguage();
  const popularGpus = products.filter((p) => p.category === "gpu").slice(0, 4);
  const popularCpus = products.filter((p) => p.category === "cpu").slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-animated-gradient">
        <LiveWallpaper />

        <div className="container relative z-10 py-24 md:py-40 text-center">
          <motion.div {...fadeUp}>
            <Link
              to="/recommendations"
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-8 hover:bg-primary/20 transition-all cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t("index.badge")} • {language === "uz" ? "Aqlli tanlov tizimi →" : language === "ru" ? "Умный подбор ПК →" : "Smart Recommender →"}</span>
            </Link>

            <h1 className="text-4xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
              <span className="text-gradient-white">{t("index.hero.title1")}</span>
              <br />
              <span className="text-gradient-cyan">{t("index.hero.title2")}</span>
            </h1>

            <p className="text-muted-foreground text-base md:text-lg max-w-lg mx-auto mb-12 leading-relaxed">
              {t("index.hero.desc")}
            </p>

            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/recommendations"
                className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-6 py-3 text-sm font-bold transition-all duration-300 hover:shadow-[0_0_20px_hsl(var(--primary)/0.4)] hover:-translate-y-1 active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4" />
                <span>{language === "uz" ? "Aqlli Tavsiya (Maqsad bo'yicha)" : language === "ru" ? "Умный подбор под задачи" : "Smart PC Recommendations"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/builder"
                className="inline-flex items-center gap-2 rounded-xl bg-secondary text-secondary-foreground px-6 py-3 text-sm font-semibold border border-border transition-all duration-300 hover:bg-secondary/80 hover:border-primary/40 hover:shadow-[0_0_15px_hsl(var(--primary)/0.15)] hover:-translate-y-1"
              >
                <Wrench className="h-4 w-4" />
                {t("index.hero.btn_build")}
              </Link>
              <Link
                to="/components"
                className="inline-flex items-center gap-2 rounded-xl bg-secondary text-secondary-foreground px-6 py-3 text-sm font-medium border border-border transition-all duration-300 hover:bg-secondary/80 hover:border-primary/40 hover:shadow-[0_0_15px_hsl(var(--primary)/0.15)] hover:-translate-y-1"
              >
                {t("index.hero.btn_components")}
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="container pb-4">
          <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        </div>
      </section>

      {/* Features */}
      <section className="container py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {features.map((f, i) => (
            <motion.div
              key={f.link}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.6 }}
              whileHover={{ scale: 1.03 }}
            >
              <Link
                to={f.link}
                className="group flex flex-col gap-3 p-5 rounded-2xl border border-border bg-card transition-all duration-500 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/[0.04]"
              >
                <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center`}>
                  <f.icon className="h-5 w-5 text-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-foreground mb-0.5">{t(f.titleKey as any)}</h3>
                  <p className="text-xs text-muted-foreground">{t(f.descKey as any)}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all duration-300 mt-auto" />
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Popular GPUs */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground">{t("index.gpus.title")}</h2>
            <p className="text-sm text-muted-foreground mt-1">{t("index.gpus.desc")}</p>
          </div>
          <Link to="/components?cat=gpu" className="text-sm text-primary flex items-center gap-1 hover:gap-2 transition-all font-medium">
            {t("index.see_all")} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {popularGpus.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* Popular CPUs */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground">{t("index.cpus.title")}</h2>
            <p className="text-sm text-muted-foreground mt-1">{t("index.cpus.desc")}</p>
          </div>
          <Link to="/components?cat=cpu" className="text-sm text-primary flex items-center gap-1 hover:gap-2 transition-all font-medium">
            {t("index.see_all")} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {popularCpus.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </section>

      {/* Games */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-xl md:text-2xl font-bold text-foreground">{t("index.games.title")}</h2>
            <p className="text-sm text-muted-foreground mt-1">{t("index.games.desc")}</p>
          </div>
          <Link to="/games" className="text-sm text-primary flex items-center gap-1 hover:gap-2 transition-all font-medium">
            {t("index.see_all")} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {gameRequirements.map((g, i) => (
            <motion.div
              key={g.game}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: i * 0.06, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
            >
              <Link
                to="/games"
                className="group block card-premium overflow-hidden"
              >
                <div className="aspect-[4/3] bg-secondary/50 overflow-hidden relative">
                  <img src={g.image} alt={g.game} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="font-semibold text-sm text-foreground mb-0.5">{g.game}</h3>
                    <p className="text-[11px] text-muted-foreground">
                      {t("index.from")} <span className="text-primary font-display font-bold">{formatPrice(g.minimumCost, t)}</span>
                    </p>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
