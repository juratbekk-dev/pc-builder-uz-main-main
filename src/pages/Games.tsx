import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Gamepad2 } from "lucide-react";
import { gameRequirements, getProductById, formatPrice } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";

const tiers = [
  { key: "minimum", labelKey: "games.min", color: "text-warning" },
  { key: "recommended", labelKey: "games.rec", color: "text-primary" },
  { key: "ultra", labelKey: "games.ultra", color: "text-accent" },
] as const;

export default function Games() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const gameParam = searchParams.get("game");
  const selected = gameRequirements.find((g) => g.game === gameParam)?.game || gameRequirements[0].game;
  
  const setSelected = (gameName: string) => {
    setSearchParams({ game: gameName });
  };

  const game = gameRequirements.find((g) => g.game === selected)!;

  return (
    <div className="container py-8">
      <h1 className="font-display text-2xl font-bold text-foreground mb-2">{t("games.title")}</h1>
      <p className="text-muted-foreground text-sm mb-8">{t("games.subtitle")}</p>

      {/* Game picker */}
      <div className="flex flex-wrap gap-3 mb-8">
        {gameRequirements.map((g) => (
          <button
            key={g.game}
            onClick={() => setSelected(g.game)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${
              selected === g.game
                ? "border-primary bg-primary/10 text-primary glow-cyan"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            {g.game}
          </button>
        ))}
      </div>

      {/* Tiers */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selected}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="grid md:grid-cols-3 gap-6"
        >
          {tiers.map((tier) => {
            const ids = game[tier.key] as string[];
            const cost = game[`${tier.key}Cost` as keyof typeof game] as number;
            const parts = ids.map(getProductById).filter(Boolean);

            return (
              <div
                key={tier.key}
                className="rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30"
              >
                <h3 className={`font-display text-lg font-bold mb-1 ${tier.color}`}>{t(tier.labelKey as any)}</h3>
                <p className="font-display text-2xl font-bold text-foreground mb-4">{formatPrice(cost, t)}</p>

                <div className="space-y-2">
                  {parts.map((p) =>
                    p ? (
                      <div key={p.id} className="flex justify-between text-sm py-2 px-3 rounded-lg bg-secondary/50">
                        <span className="text-foreground">{p.name}</span>
                        <span className="text-muted-foreground">{formatPrice(p.price, t)}</span>
                      </div>
                    ) : null
                  )}
                </div>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
