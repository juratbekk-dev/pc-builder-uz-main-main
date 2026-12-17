import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Calendar, Truck, Phone, ChevronLeft, Edit, Trash2, ArrowLeft, User, ShieldCheck, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useLocationContext } from "@/contexts/LocationContext";
import { getUsedProductById, deleteUsedProduct, UsedProduct, startConversation } from "@/data/usedProducts";
import { formatPrice } from "@/data/products";
import ListingFormModal from "@/components/ListingFormModal";
import AuthModal from "@/components/AuthModal";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function UsedProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState<UsedProduct | undefined>(undefined);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const handleStartChat = () => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    if (!product) return;
    
    try {
      const buyerName = user.email ? user.email.split("@")[0] : "Xaridor";
      const convo = startConversation(product.id, user.id, buyerName);
      
      window.dispatchEvent(
        new CustomEvent("pc_builder_open_chat", {
          detail: { convoId: convo.id, productId: product.id }
        })
      );
    } catch (e: any) {
      toast.error(e.message || "Xatolik yuz berdi");
    }
  };

  useEffect(() => {
    if (id) {
      loadProduct(id);
    }
  }, [id]);

  const loadProduct = (productId: string) => {
    const prod = getUsedProductById(productId);
    setProduct(prod);
    setActiveImageIdx(0);
    setShowPhone(false);
  };

  const handleDelete = () => {
    if (product) {
      const deleted = deleteUsedProduct(product.id);
      if (deleted) {
        toast.success(t("used.delete_success"));
        navigate("/used-pcs");
      } else {
        toast.error(t("acc.error"));
      }
    }
  };

  if (!product) {
    return (
      <div className="container py-20 text-center">
        <h2 className="text-xl font-bold text-foreground mb-3">{t("detail.not_found")}</h2>
        <Link to="/used-pcs">
          <Button variant="outline" className="border-border">
            <ChevronLeft className="h-4 w-4 mr-1" /> {t("detail.back")}
          </Button>
        </Link>
      </div>
    );
  }

  const isOwner = user && user.id === product.sellerId;

  const conditionLabels: Record<string, { labelKey: string; color: string; bg: string }> = {
    excellent: { labelKey: "used.excellent", color: "text-emerald-400 border-emerald-500/30", bg: "bg-emerald-500/10" },
    good: { labelKey: "used.good", color: "text-sky-400 border-sky-500/30", bg: "bg-sky-500/10" },
    fair: { labelKey: "used.fair", color: "text-amber-400 border-amber-500/30", bg: "bg-amber-500/10" },
  };

  const condDetails = conditionLabels[product.condition] || conditionLabels.good;

  return (
    <div className="container py-8 max-w-6xl">
      {/* Breadcrumbs / Back button */}
      <div className="mb-6">
        <Link
          to="/used-pcs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          {t("detail.back")}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Media Gallery, Info, Specs */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Image Showcase */}
          <div className="space-y-3">
            <div className="aspect-[16/10] bg-secondary/20 rounded-2xl border border-border overflow-hidden relative">
              <img
                src={product.images[activeImageIdx]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 bg-amber-500 text-black text-xs font-black tracking-widest px-3 py-1 rounded-full uppercase shadow-lg shadow-amber-500/20">
                {t("used.label")}
              </div>
            </div>

            {/* Thumbnails list if there are multiple images */}
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-16 w-24 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                      activeImageIdx === idx ? "border-primary scale-[0.98]" : "border-border hover:border-muted-foreground/50"
                    }`}
                  >
                    <img src={img} alt={`${product.title} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Header & Info */}
          <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${condDetails.color} ${condDetails.bg}`}>
                {t(condDetails.labelKey as any)}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-secondary/80 px-2.5 py-0.5 rounded border border-border/50">
                {product.brand}
              </span>
              {product.type && (
                <span className="text-xs font-semibold text-muted-foreground bg-secondary/80 px-2.5 py-0.5 rounded border border-border/50">
                  {product.type === "pc" ? t("used.pc") : t("used.laptop")}
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-foreground leading-snug">
              {product.title}
            </h1>

            {/* Location, Posting Date, Delivery */}
            <div className="flex flex-wrap items-center gap-y-2 gap-x-4 border-t border-b border-border/50 py-3 text-xs text-muted-foreground font-medium">
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                {product.city}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4 shrink-0" />
                {t("used.post_date")}: {product.createdAt}
              </span>
              <span className="flex items-center gap-1">
                <Truck className="h-4 w-4 shrink-0 text-primary" />
                {product.delivery ? t("used.delivery_avail") : t("used.delivery_not_avail")}
              </span>
            </div>

            {/* Description */}
            <div className="space-y-2.5 pt-1">
              <h2 className="text-base font-bold text-foreground">{t("used.desc")}</h2>
              <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          </div>

          {/* Specifications Table */}
          {Object.keys(product.specs).length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              <h2 className="text-base font-bold text-foreground">{t("used.specs")}</h2>
              <div className="border border-border/80 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <tbody>
                    {Object.entries(product.specs).map(([key, value], idx) => (
                      <tr
                        key={key}
                        className={`border-b border-border/50 last:border-0 transition-colors hover:bg-secondary/20 ${
                          idx % 2 === 0 ? "bg-secondary/10" : ""
                        }`}
                      >
                        <td className="px-4 py-3 font-semibold text-muted-foreground w-1/3 border-r border-border/50">
                          {key}
                        </td>
                        <td className="px-4 py-3 text-foreground font-medium">
                          {value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Price and Contact Information */}
        <div className="space-y-6">
          
          {/* Price & Action Sticky Card */}
          <div className="rounded-2xl border border-border bg-card p-6 space-y-6 lg:sticky lg:top-24 shadow-md">
            <div>
              <span className="text-xs text-muted-foreground block mb-1">E'lon narxi (Price)</span>
              <span className="font-display text-2xl sm:text-3xl font-black text-gradient-cyan">
                {formatPrice(product.price, t)}
              </span>
            </div>

            {/* Seller Details */}
            <div className="border-t border-border pt-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 shrink-0">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Sotuvchi (Seller)</span>
                  <span className="font-bold text-foreground text-sm">{product.sellerName}</span>
                </div>
              </div>

              {/* Security Banner */}
              <div className="flex gap-2.5 items-start bg-secondary/40 border border-border/60 p-3 rounded-xl text-xs text-muted-foreground leading-relaxed">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Firibgarlikdan ehtiyot bo'ling! Mahsulotni ko'rib, tekshirib olmaguningizcha oldindan pul o'tkazmang.
                </span>
              </div>

              {/* Show Phone / Contact button */}
              {!isOwner ? (
                <div className="flex gap-2.5 pt-1">
                  {showPhone ? (
                    <Button
                      asChild
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-bold py-6 rounded-xl text-xs sm:text-sm"
                    >
                      <a href={`tel:${product.sellerPhone}`} className="flex items-center justify-center">
                        <Phone className="h-4 w-4 mr-1.5 animate-bounce shrink-0" />
                        <span className="truncate">{product.sellerPhone}</span>
                      </a>
                    </Button>
                  ) : (
                    <Button
                      onClick={() => setShowPhone(true)}
                      className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-bold py-6 rounded-xl shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 text-xs sm:text-sm"
                    >
                      <Phone className="h-4 w-4 mr-1.5 stroke-[2.5] shrink-0" />
                      {t("used.show_phone")}
                    </Button>
                  )}
                  <Button
                    onClick={handleStartChat}
                    className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" />
                    Chat
                  </Button>
                </div>
              ) : (
                /* Edit & Delete actions for listing owner */
                <div className="space-y-3 pt-2">
                  <div className="text-xs text-center text-primary font-semibold tracking-wider bg-primary/5 border border-primary/25 rounded-lg py-1.5">
                    BU SIZNING E'LONINGIZ
                  </div>
                  <Button
                    onClick={() => setEditOpen(true)}
                    variant="outline"
                    className="w-full border-border hover:border-primary/40 hover:bg-primary/5 text-foreground py-5 rounded-xl flex items-center justify-center gap-2 font-semibold"
                  >
                    <Edit className="h-4 w-4" />
                    {t("used.edit_listing")}
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="ghost"
                        className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 py-5 rounded-xl flex items-center justify-center gap-2 font-semibold"
                      >
                        <Trash2 className="h-4 w-4" />
                        O'chirish (Delete)
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="bg-card border-border">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-foreground">E'lonni o'chirish</AlertDialogTitle>
                        <AlertDialogDescription className="text-muted-foreground text-sm">
                          {t("used.delete_confirm")} Bu amalni ortga qaytarib bo'lmaydi.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter className="gap-2">
                        <AlertDialogCancel className="bg-transparent border-border">Bekor qilish</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                          O'chirish
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form Modal */}
      <ListingFormModal
        open={editOpen}
        onOpenChange={setEditOpen}
        listing={product}
        onSuccess={() => {
          if (id) {
            loadProduct(id);
          }
        }}
      />

      <AuthModal
        open={authOpen}
        onOpenChange={setAuthOpen}
      />
    </div>
  );
}
