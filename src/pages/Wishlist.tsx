import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  PackageOpen,
  Check,
  Star,
  Truck,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatPrice } from "@/data/products";

export default function Wishlist() {
  const { items, totalWishlist, removeFromWishlist, clearWishlist, moveAllToCart } = useWishlist();
  const { addToCart, isInCart } = useCart();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="container py-8 max-w-6xl">
      {/* Top Breadcrumb & Action bar */}
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/components"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {language === "uz"
            ? "Barcha komponentlar"
            : language === "ru"
            ? "Все комплектующие"
            : "All Components"}
        </Link>

        {items.length > 0 && (
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              variant="outline"
              onClick={moveAllToCart}
              className="text-xs font-bold gap-1.5 border-primary/30 text-primary hover:bg-primary/10 h-8"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              {language === "uz"
                ? "Barchasini savatga qo'shish"
                : language === "ru"
                ? "Переместить все в корзину"
                : "Move All to Cart"}
            </Button>

            <button
              onClick={clearWishlist}
              className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {language === "uz" ? "Tozalash" : language === "ru" ? "Очистить" : "Clear"}
            </button>
          </div>
        )}
      </div>

      {/* Page Heading */}
      <div className="flex items-center gap-3 mb-8">
        <div className="h-12 w-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500 shadow-inner">
          <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground flex items-center gap-2">
            <span>
              {language === "uz"
                ? "Mening istaklarim"
                : language === "ru"
                ? "Мои желания"
                : "My Wishlist"}
            </span>
            {totalWishlist > 0 && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold">
                {totalWishlist} {language === "uz" ? "ta saqlangan" : language === "ru" ? "сохранено" : "saved"}
              </span>
            )}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {language === "uz"
              ? "O'zingizga yoqqan mahsulotlarni saqlab qo'ying va xohlagan vaqtda savatga o'tkazing."
              : language === "ru"
              ? "Сохраняйте понравившиеся товары и добавляйте их в корзину в любое время."
              : "Save your favorite hardware and gaming gear to buy whenever you're ready."}
          </p>
        </div>
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 text-center max-w-lg mx-auto space-y-5 my-12"
        >
          <div className="h-24 w-24 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto text-rose-500">
            <Heart className="h-12 w-12" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-foreground">
              {language === "uz"
                ? "Istaklar ro'yxati hozircha bo'sh"
                : language === "ru"
                ? "В списке желаний пока ничего нет"
                : "Your Wishlist is Empty"}
            </h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              {language === "uz"
                ? "Mahsulotlar kartasidagi yurakcha ❤️ tugmasini bosish orqali yoqqan komponentlarni saqlang."
                : language === "ru"
                ? "Нажимайте на иконку сердечка ❤️ на карточках товаров, чтобы сохранить их сюда."
                : "Tap the heart icon on any product card or detail page to save it for later."}
            </p>
          </div>

          <div className="pt-2">
            <Button
              size="lg"
              onClick={() => navigate("/components")}
              className="font-bold gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-95 shadow-lg shadow-primary/20"
            >
              <Sparkles className="h-4 w-4" />
              {language === "uz"
                ? "Mahsulotlarni ko'rish"
                : language === "ru"
                ? "Смотреть каталог"
                : "Explore Products"}
            </Button>
          </div>
        </motion.div>
      ) : (
        /* Wishlist Grid of Products */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          <AnimatePresence>
            {items.map((product, idx) => {
              const inCart = isInCart(product.id);
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: idx * 0.04 }}
                  className="rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 flex flex-col justify-between group relative"
                >
                  {/* Remove from Wishlist absolute button */}
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(product.id)}
                    className="absolute top-2.5 right-2.5 z-20 h-8 w-8 rounded-full bg-background/80 backdrop-blur-md border border-border flex items-center justify-center text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-md"
                    title={language === "uz" ? "O'chirish" : language === "ru" ? "Удалить" : "Remove"}
                  >
                    <Heart className="h-4 w-4 fill-rose-500 group-hover:scale-110" />
                  </button>

                  {/* Thumbnail */}
                  <Link to={`/product/${product.id}`} className="block relative aspect-[4/3] bg-secondary/30 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {product.delivery && (
                      <div className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 backdrop-blur-sm text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                        <Truck className="h-3 w-3" />
                        Tezkor yetkazish
                      </div>
                    )}
                  </Link>

                  {/* Content */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                          {product.category}
                        </span>
                        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          <span>{product.rating}</span>
                        </div>
                      </div>

                      <Link
                        to={`/product/${product.id}`}
                        className="font-bold text-sm text-foreground hover:text-primary transition-colors line-clamp-2"
                      >
                        {product.name}
                      </Link>

                      <div className="mt-2">
                        <span className="font-display text-base font-extrabold text-gradient-cyan block">
                          {formatPrice(product.price, t)}
                        </span>
                        <span className="text-[11px] text-emerald-400 font-semibold block mt-0.5">
                          ✓ {language === "uz" ? "Sotuvda mavjud" : language === "ru" ? "В наличии" : "In Stock"}
                        </span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-2 border-t border-border/50 flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => addToCart(product, 1)}
                        className={`flex-1 text-xs font-bold gap-1.5 h-9 transition-all ${
                          inCart
                            ? "bg-secondary text-primary border border-primary/40 hover:bg-secondary/80"
                            : "bg-primary text-primary-foreground hover:bg-primary/90"
                        }`}
                      >
                        {inCart ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            {language === "uz" ? "Savatda bor" : language === "ru" ? "В корзине" : "In Cart"}
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-3.5 w-3.5" />
                            {language === "uz" ? "Savatga" : language === "ru" ? "В корзину" : "Add to Cart"}
                          </>
                        )}
                      </Button>

                      <button
                        type="button"
                        onClick={() => removeFromWishlist(product.id)}
                        className="h-9 w-9 rounded-xl border border-border hover:border-destructive/40 hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center transition-all shrink-0"
                        title={language === "uz" ? "Ro'yxatdan o'chirish" : language === "ru" ? "Удалить из списка" : "Remove"}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
