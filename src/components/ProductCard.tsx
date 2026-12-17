import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Truck, Star, Heart, ShoppingCart, Check } from "lucide-react";
import { Product, formatPrice } from "@/data/products";
import { useLanguage } from "@/contexts/LanguageContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCart } from "@/contexts/CartContext";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { t } = useLanguage();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart, isInCart } = useCart();

  const isLiked = isInWishlist(product.id);
  const inCart = isInCart(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ delay: index * 0.06, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="h-full"
    >
      <Link
        to={`/product/${product.id}`}
        className="group block card-premium overflow-hidden h-full flex flex-col justify-between relative"
      >
        <div className="aspect-[4/3] bg-secondary/50 overflow-hidden relative">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-60" />

          {/* Heart / Wishlist Like Button */}
          <button
            type="button"
            aria-label="Wishlist"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product);
            }}
            className={`absolute top-2.5 left-2.5 z-20 h-8 w-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all shadow-md active:scale-90 ${
              isLiked
                ? "bg-rose-500/20 text-rose-500 border border-rose-500/50 shadow-rose-500/10"
                : "bg-background/80 text-foreground/80 hover:text-rose-500 hover:bg-background border border-border/80"
            }`}
          >
            <Heart
              className={`h-4 w-4 transition-transform duration-300 ${
                isLiked ? "fill-rose-500 text-rose-500 scale-110" : ""
              }`}
            />
          </button>

          {/* Delivery Badge */}
          {product.delivery && (
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 px-2 py-1 rounded-lg bg-success/20 backdrop-blur-sm text-success text-[10px] font-semibold border border-success/20">
              <Truck className="h-3 w-3" />
              {t("card.delivery")}
            </div>
          )}
        </div>

        <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors duration-300">
              {product.name}
            </h3>
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3 w-3 ${
                      i < Math.floor(product.rating) ? "fill-warning text-warning" : "fill-muted text-muted"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-muted-foreground">{product.rating}</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/50 mt-auto">
            <div>
              <span className="font-display text-sm font-bold text-gradient-cyan block leading-tight">
                {formatPrice(product.price, t)}
              </span>
              <span className="text-[10px] text-muted-foreground block mt-0.5">
                {product.stores[0]?.name}
              </span>
            </div>

            {/* Quick Add to Cart button */}
            <button
              type="button"
              aria-label="Add to cart"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                addToCart(product, 1);
              }}
              className={`h-8 w-8 rounded-xl flex items-center justify-center transition-all shadow-sm active:scale-95 ${
                inCart
                  ? "bg-primary text-primary-foreground shadow-primary/20"
                  : "bg-secondary/70 hover:bg-primary hover:text-primary-foreground text-muted-foreground border border-border/80"
              }`}
              title={inCart ? "In cart" : "Add to cart"}
            >
              {inCart ? <Check className="h-4 w-4 stroke-[2.5]" /> : <ShoppingCart className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
