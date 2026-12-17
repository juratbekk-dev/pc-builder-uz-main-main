import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Truck,
  CreditCard,
  Building2,
  PackageOpen,
  MapPin,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { formatPrice } from "@/data/products";
import PaymentModal from "@/components/PaymentModal";

export default function Cart() {
  const { items, totalItems, subtotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { t, language } = useLanguage();
  const navigate = useNavigate();
  const { deliveryCost, selectedRegion, selectedCity, openLocationModal } = useLocationContext();

  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // Delivery calculation
  const delivery = deliveryCost ?? 30_000;
  const grandTotal = subtotal + (items.length > 0 ? delivery : 0);

  return (
    <div className="container py-8 max-w-6xl">
      {/* Breadcrumb / Back button */}
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/components"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {language === "uz"
            ? "Xaridni davom ettirish"
            : language === "ru"
            ? "Продолжить покупки"
            : "Continue Shopping"}
        </Link>

        {items.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {language === "uz"
              ? "Savatni tozalash"
              : language === "ru"
              ? "Очистить корзину"
              : "Clear Cart"}
          </button>
        )}
      </div>

      {/* Page Heading */}
      <div className="flex items-center gap-3 mb-8">
        <div className="h-12 w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-inner">
          <ShoppingCart className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground flex items-center gap-2">
            <span>{language === "uz" ? "Xaridlar savati" : language === "ru" ? "Корзина покупок" : "Shopping Cart"}</span>
            {totalItems > 0 && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30 font-bold">
                {totalItems} {language === "uz" ? "dona" : language === "ru" ? "товаров" : "items"}
              </span>
            )}
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {language === "uz"
              ? "PC Build UZ — Kafolatlangan va xavfsiz to'lovli yetkazib berish"
              : language === "ru"
              ? "PC Build UZ — Быстрая доставка с гарантией и рассрочкой"
              : "PC Build UZ — Official components with warranty & flexible checkout"}
          </p>
        </div>
      </div>

      {/* Empty Cart State */}
      {items.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-dashed border-border/80 bg-card/60 p-12 text-center max-w-lg mx-auto space-y-5 my-12"
        >
          <div className="h-24 w-24 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary relative">
            <PackageOpen className="h-12 w-12" />
            <span className="absolute -top-1 -right-1 h-7 w-7 rounded-full bg-secondary border border-border flex items-center justify-center text-xs">
              0
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-foreground">
              {language === "uz"
                ? "Savat hozircha bo'sh"
                : language === "ru"
                ? "Ваша корзина пуста"
                : "Your Cart is Empty"}
            </h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              {language === "uz"
                ? "Kompyuter komponentlari va qismlarini tanlang, savatga qo'shing va qulay to'lov bilan buyurtma bering."
                : language === "ru"
                ? "Выберите комплектующие, добавьте в корзину и оформите заказ в рассрочку или картой."
                : "Explore our collection of genuine computer hardware, gaming rigs, and components."}
            </p>
          </div>

          <div className="pt-2">
            <Button
              size="lg"
              onClick={() => navigate("/components")}
              className="font-bold gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-95 shadow-lg shadow-primary/20"
            >
              <ShoppingCart className="h-4 w-4" />
              {language === "uz"
                ? "Xarid qilishni boshlash"
                : language === "ru"
                ? "Начать покупки"
                : "Start Shopping"}
            </Button>
          </div>
        </motion.div>
      ) : (
        /* Cart Layout: Items List (Left) + Order Summary Sidebar (Right) */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Items List (2 columns on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map((item, idx) => {
                const itemSubtotal = item.price * item.quantity;
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: idx * 0.05 }}
                    className="rounded-2xl border border-border bg-card p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-primary/30 transition-all duration-300 group"
                  >
                    {/* Product Image & Info */}
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <Link
                        to={`/product/${item.product.id}`}
                        className="h-20 w-20 sm:h-24 sm:w-24 rounded-xl bg-secondary/40 border border-border overflow-hidden shrink-0 relative group-hover:border-primary/40 transition-colors"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </Link>

                      <div className="min-w-0 flex-1 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary px-2 py-0.5 rounded bg-primary/10 inline-block">
                          {item.product.category}
                        </span>
                        <Link
                          to={`/product/${item.product.id}`}
                          className="block font-bold text-sm text-foreground hover:text-primary transition-colors line-clamp-2"
                        >
                          {item.product.name}
                        </Link>
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                          <span>{formatPrice(item.price, t)} / dona</span>
                          {item.product.delivery && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-400 flex items-center gap-1 text-[11px]">
                                <Truck className="h-3 w-3" /> Tezkor yetkazish
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quantity Stepper & Subtotal Action */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-border/50 shrink-0">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-border rounded-xl bg-secondary/40 p-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-card transition-colors disabled:opacity-30"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-bold text-xs w-8 text-center text-foreground">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="h-7 w-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Subtotal */}
                      <div className="text-right min-w-[110px]">
                        <span className="text-[10px] text-muted-foreground block leading-none">
                          {language === "uz" ? "Oraliq summa" : language === "ru" ? "Сумма" : "Subtotal"}
                        </span>
                        <span className="font-display text-base font-extrabold text-gradient-cyan mt-1 block">
                          {formatPrice(itemSubtotal, t)}
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="h-8 w-8 rounded-xl border border-border/60 hover:border-destructive/40 hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center transition-all shrink-0"
                        title={language === "uz" ? "O'chirish" : language === "ru" ? "Удалить" : "Remove"}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Delivery address banner */}
            <div className="rounded-2xl border border-border bg-secondary/30 p-4 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-bold text-foreground">
                    {language === "uz" ? "Yetkazish manzili" : language === "ru" ? "Адрес доставки" : "Delivery Destination"}
                  </p>
                  <p className="text-muted-foreground">
                    {selectedRegion}, {selectedCity}
                  </p>
                </div>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={openLocationModal}
                className="text-xs border-primary/30 text-primary hover:bg-primary/10 h-8"
              >
                {language === "uz" ? "O'zgartirish" : language === "ru" ? "Изменить" : "Change"}
              </Button>
            </div>
          </div>

          {/* Order Summary Sidebar (1 column on lg) */}
          <div className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-border bg-card p-6 space-y-5 shadow-xl">
              <h3 className="font-display text-base font-bold text-foreground pb-3 border-b border-border/60 uppercase tracking-wider flex items-center justify-between">
                <span>{language === "uz" ? "Buyurtma hisobi" : language === "ru" ? "Детали заказа" : "Order Summary"}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {totalItems} {language === "uz" ? "dona" : language === "ru" ? "товаров" : "items"}
                </span>
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-muted-foreground">
                  <span>{language === "uz" ? "Mahsulotlar narxi" : language === "ru" ? "Сумма товаров" : "Products Subtotal"}</span>
                  <span className="font-semibold text-foreground">{formatPrice(subtotal, t)}</span>
                </div>

                <div className="flex justify-between text-muted-foreground">
                  <span>{language === "uz" ? "Yetkazib berish" : language === "ru" ? "Доставка" : "Delivery Fee"}</span>
                  <span className="font-semibold text-foreground">
                    {delivery === 0
                      ? (language === "uz" ? "Bepul" : language === "ru" ? "Бесплатно" : "Free")
                      : formatPrice(delivery, t)}
                  </span>
                </div>

                <div className="flex justify-between items-baseline pt-3 border-t border-border/60">
                  <span className="font-bold text-sm text-foreground">
                    {language === "uz" ? "Jami to'lov" : language === "ru" ? "Итого к оплате" : "Grand Total"}
                  </span>
                  <span className="font-display text-2xl font-extrabold text-gradient-cyan">
                    {formatPrice(grandTotal, t)}
                  </span>
                </div>
              </div>

              {/* Payment Methods Available Highlights */}
              <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-3 text-[11px] space-y-1.5">
                <p className="font-bold text-foreground flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5 text-primary" />
                  <span>{language === "uz" ? "To'lov usullari:" : language === "ru" ? "Способы оплаты:" : "Payment Options:"}</span>
                </p>
                <p className="text-muted-foreground">
                  • 💳 Uzcard, Humo, Visa, Mastercard (Click / Payme)
                </p>
                <p className="text-muted-foreground">
                  {language === "uz"
                    ? "• 🏦 Bo'lib to'lash (Alif Nasiya, Anorbank, Uzum)"
                    : language === "ru"
                    ? "• 🏦 Рассрочка (Alif Nasiya, Anorbank, Uzum)"
                    : "• 🏦 Installments (Alif Nasiya, Anorbank, Uzum)"}
                </p>
              </div>

              {/* Proceed to Checkout Button */}
              <Button
                size="lg"
                onClick={() => setCheckoutOpen(true)}
                className="w-full text-sm font-bold gap-2 h-12 bg-gradient-to-r from-primary to-accent hover:opacity-95 shadow-xl shadow-primary/20"
              >
                <span>{language === "uz" ? "Buyurtmani rasmiylashtirish" : language === "ru" ? "Оформить заказ" : "Proceed to Checkout"}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>

              <div className="space-y-1 pt-1 text-[11px] text-muted-foreground text-center">
                <p className="flex items-center justify-center gap-1 text-emerald-400 font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>
                    {language === "uz"
                      ? "100% Xavfsiz xarid va rasmiy kafolat"
                      : language === "ru"
                      ? "100% Безопасная оплата и официальная гарантия"
                      : "100% Secure Checkout & Official Warranty"}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal integration for Cart with Card / Installment selection */}
      {checkoutOpen && items.length > 0 && (
        <PaymentModal
          open={checkoutOpen}
          onOpenChange={setCheckoutOpen}
          cartItems={items.map((i) => ({ product: i.product, quantity: i.quantity }))}
          onSuccess={() => {
            clearCart();
          }}
        />
      )}
    </div>
  );
}
