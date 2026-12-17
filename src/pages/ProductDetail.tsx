import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Truck, Star, MapPin, Clock, ShieldCheck, ShoppingCart, Heart, Plus, Minus, Check } from "lucide-react";
import { getProductById, formatPrice, specToKey } from "@/data/products";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";
import { Button } from "@/components/ui/button";
import AuthModal from "@/components/AuthModal";
import OrderModal from "@/components/OrderModal";

export default function ProductDetail() {
  const { id } = useParams();
  const product = getProductById(id || "");
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { selectedRegion, selectedCity, openLocationModal, deliveryCost, estimatedDays } = useLocationContext();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart, isInCart } = useCart();
  const [detailQty, setDetailQty] = useState(1);
  const [authOpen, setAuthOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);

  if (!product) {
    return (
      <div className="container py-20 text-center">
        <p className="text-muted-foreground mb-4">{t("detail.not_found")}</p>
        <Link to="/components" className="text-primary hover:underline">{t("detail.back_comp")}</Link>
      </div>
    );
  }

  const cheapest = Math.min(...product.stores.map((s) => s.price));

  const handleBuy = () => {
    if (!user) {
      setAuthOpen(true);
    } else {
      setOrderOpen(true);
    }
  };

  return (
    <div className="container py-8 max-w-5xl">
      <Link to="/components" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8">
        <ArrowLeft className="h-4 w-4" /> {t("detail.back")}
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="rounded-2xl border border-border bg-card overflow-hidden relative group">
          <img src={product.image} alt={product.name} className="w-full aspect-square object-cover transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-card/40 to-transparent pointer-events-none" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.6 }} className="flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[11px] font-semibold uppercase tracking-wider">{product.category}</span>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`h-3.5 w-3.5 ${i < Math.floor(product.rating) ? "fill-warning text-warning" : "fill-muted text-muted"}`} />
              ))}
              <span className="text-xs text-muted-foreground ml-1">{product.rating}</span>
            </div>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2 leading-tight">{product.name}</h1>
          <p className="font-display text-2xl font-bold text-gradient-cyan mb-6">{formatPrice(product.price, t)}</p>

          {/* Location Delivery Estimator */}
          <div className="rounded-2xl border border-border/80 bg-secondary/40 p-4 mb-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-primary/15 border border-primary/30 text-primary flex items-center justify-center shrink-0">
                <MapPin className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-foreground truncate">{selectedRegion}, {selectedCity}</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-0.5">
                  <span className="text-primary font-semibold">
                    {deliveryCost === 0 ? "Yetkazib berish: Bepul" : `${deliveryCost.toLocaleString("uz-UZ")} so'm`}
                  </span>
                  <span>•</span>
                  <span>{estimatedDays}</span>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={openLocationModal}
              className="text-xs font-bold h-8 rounded-lg border-primary/30 text-primary hover:bg-primary/10 shrink-0"
            >
              O'zgartirish
            </Button>
          </div>

          {/* Quantity + Add to Cart + Buy Now + Wishlist Row */}
          <div className="space-y-3 mb-6">
            <div className="flex items-center gap-3">
              {/* Quantity Selector */}
              <div className="flex items-center border border-border rounded-xl bg-secondary/50 p-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                  disabled={detailQty <= 1}
                  className="h-9 w-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-card transition-colors disabled:opacity-30"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-bold text-sm w-9 text-center text-foreground">
                  {detailQty}
                </span>
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => q + 1)}
                  className="h-9 w-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Add to Cart Button */}
              <Button
                onClick={() => addToCart(product, detailQty)}
                variant="outline"
                size="lg"
                className="flex-1 text-sm font-bold gap-2 border-primary/40 text-primary hover:bg-primary/10 h-11"
              >
                <ShoppingCart className="h-4 w-4" />
                {language === "uz" ? "Savatga qo'shish" : language === "ru" ? "В корзину" : "Add to Cart"}
              </Button>

              {/* Heart Wishlist Button */}
              <button
                type="button"
                aria-label="Wishlist"
                onClick={() => toggleWishlist(product)}
                className={`h-11 w-11 rounded-xl border flex items-center justify-center transition-all shrink-0 active:scale-90 ${
                  isInWishlist(product.id)
                    ? "border-rose-500/50 bg-rose-500/15 text-rose-500 shadow-md shadow-rose-500/10"
                    : "border-border bg-secondary/50 text-muted-foreground hover:text-rose-500 hover:border-rose-500/30"
                }`}
                title={isInWishlist(product.id) ? "In Wishlist" : "Add to Wishlist"}
              >
                <Heart className={`h-5 w-5 transition-transform ${isInWishlist(product.id) ? "fill-rose-500 text-rose-500 scale-110" : ""}`} />
              </button>
            </div>

            {/* Direct Buy Now button */}
            <Button
              onClick={handleBuy}
              size="lg"
              className="w-full text-sm font-bold gap-2 h-11 bg-gradient-to-r from-primary to-accent hover:opacity-95 shadow-lg shadow-primary/20"
            >
              <ShoppingCart className="h-4 w-4" />
              {t("detail.buy")} — {formatPrice(product.price * detailQty, t)}
            </Button>
          </div>

          {/* Specs */}
          <div className="rounded-2xl border border-border bg-secondary/30 p-5 mb-5">
            <h2 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-4">{t("detail.specs")}</h2>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm py-2 px-3 rounded-xl bg-card/60">
                  <span className="text-muted-foreground text-xs">{specToKey[k] ? t(specToKey[k]) : k}</span>
                  <span className="text-foreground font-medium text-xs">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {product.gamingFps && (
            <div className="rounded-2xl border border-border bg-secondary/30 p-5">
              <h2 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-4">{t("detail.fps")}</h2>
              <div className="space-y-3">
                {Object.entries(product.gamingFps).map(([game, fps]) => (
                  <div key={game}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-muted-foreground">{game}</span>
                      <span className="text-foreground font-semibold font-display">{fps} FPS</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, (fps / 300) * 100)}%` }}
                        transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Stores */}
      <div className="mt-12">
        <h2 className="font-display text-lg font-bold text-foreground mb-6">{t("detail.stores")}</h2>
        <div className="space-y-3">
          {product.stores.map((store, i) => (
            <motion.div
              key={store.name}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-5 transition-all ${
                store.price === cheapest ? "border-primary/30 bg-primary/[0.04] glow-cyan" : "border-border bg-card"
              }`}
            >
              <div>
                <div className="flex items-center gap-2.5 mb-1.5">
                  <span className="font-semibold text-foreground">{store.name}</span>
                  {store.price === cheapest && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-primary/15 text-primary">
                      <ShieldCheck className="h-3 w-3" /> {t("detail.cheapest")}
                    </span>
                  )}
                </div>
                {store.delivery && (
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1 text-success"><Truck className="h-3 w-3" /> {t("card.delivery")}</span>
                    {store.deliveryTime && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {store.deliveryTime}</span>}
                    {store.deliveryPrice !== undefined && <span>{store.deliveryPrice === 0 ? t("detail.free") : formatPrice(store.deliveryPrice, t)}</span>}
                    {store.regions && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {store.regions.join(", ")}</span>}
                  </div>
                )}
                {!store.delivery && <span className="text-xs text-muted-foreground">{t("detail.pickup_only")}</span>}
              </div>
              <span className="font-display text-xl font-bold text-gradient-cyan shrink-0">{formatPrice(store.price, t)}</span>
            </motion.div>
          ))}
        </div>
      </div>

      <AuthModal open={authOpen} onOpenChange={(open) => {
        setAuthOpen(open);
        if (!open && user) setOrderOpen(true);
      }} />
      <OrderModal open={orderOpen} onOpenChange={setOrderOpen} product={product} />
    </div>
  );
}
