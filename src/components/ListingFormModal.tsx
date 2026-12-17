import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { UsedProduct } from "@/data/usedProducts";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface ListingFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listing?: UsedProduct;
  onSuccess: () => void;
}

const CITIES = [
  "Toshkent",
  "Samarqand",
  "Buxoro",
  "Farg'ona",
  "Andijon",
  "Namangan",
  "Qashqadaryo",
  "Surxondaryo",
  "Xorazm",
  "Jizzax",
  "Sirdaryo",
  "Navoiy",
  "Qoraqalpog'iston"
];

export default function ListingFormModal({ open, onOpenChange, listing, onSuccess }: ListingFormModalProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"pc" | "laptop">("pc");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState<"excellent" | "good" | "fair">("good");
  const [city, setCity] = useState("Toshkent");
  const [delivery, setDelivery] = useState(false);
  const [description, setDescription] = useState("");
  const [images, setImages] = useState("");
  const [specsStr, setSpecsStr] = useState("");
  const [sellerName, setSellerName] = useState("");
  const [sellerPhone, setSellerPhone] = useState("");

  // Initialize fields on open or change in listing
  useEffect(() => {
    if (open) {
      if (listing) {
        setTitle(listing.title);
        setType(listing.type);
        setBrand(listing.brand);
        setPrice(listing.price.toString());
        setCondition(listing.condition);
        setCity(listing.city);
        setDelivery(listing.delivery);
        setDescription(listing.description);
        setImages(listing.images.join(", "));
        
        // Convert specs record to string
        const specsFormatted = Object.entries(listing.specs)
          .map(([k, v]) => `${k}: ${v}`)
          .join(", ");
        setSpecsStr(specsFormatted);
        setSellerName(listing.sellerName);
        setSellerPhone(listing.sellerPhone);
      } else {
        // Clear all fields for new post
        setTitle("");
        setType("pc");
        setBrand("");
        setPrice("");
        setCondition("good");
        setCity("Toshkent");
        setDelivery(false);
        setDescription("");
        setImages("");
        setSpecsStr("");
        setSellerName("");
        setSellerPhone("");

        // Attempt to prefill from user profile
        if (user) {
          const fetchUserProfile = async () => {
            const { data } = await supabase
              .from("profiles")
              .select("full_name, phone")
              .eq("user_id", user.id)
              .single();
            if (data) {
              if (data.full_name) setSellerName(data.full_name);
              if (data.phone) setSellerPhone(data.phone);
            }
          };
          fetchUserProfile();
        }
      }
    }
  }, [open, listing, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error(t("auth.error"));
      return;
    }

    if (!title || !brand || !price || !description || !sellerName || !sellerPhone) {
      toast.error("Iltimos, barcha majburiy maydonlarni to'ldiring");
      return;
    }

    setLoading(true);

    // Parse specifications string to Record
    const specsRecord: Record<string, string> = {};
    if (specsStr.trim()) {
      specsStr.split(",").forEach((part) => {
        const colonIndex = part.indexOf(":");
        if (colonIndex > -1) {
          const key = part.slice(0, colonIndex).trim();
          const val = part.slice(colonIndex + 1).trim();
          if (key && val) {
            specsRecord[key] = val;
          }
        }
      });
    }

    // Parse image URLs
    let parsedImages: string[] = [];
    if (images.trim()) {
      parsedImages = images
        .split(",")
        .map((img) => img.trim())
        .filter((img) => img.length > 0);
    }

    // Safe fallbacks for images to keep aesthetics high
    if (parsedImages.length === 0) {
      if (type === "pc") {
        parsedImages = ["/used_gaming_pc.png"];
      } else {
        parsedImages = ["/used_gaming_laptop.png"];
      }
    }

    const payload = {
      title,
      type,
      brand,
      price: Number(price),
      condition,
      city,
      delivery,
      description,
      images: parsedImages,
      specs: specsRecord,
      sellerName,
      sellerPhone,
      sellerId: user.id,
    };

    try {
      const { getUsedProducts, saveUsedProducts } = await import("@/data/usedProducts");
      const products = getUsedProducts();

      if (listing) {
        // Edit flow
        const idx = products.findIndex((p) => p.id === listing.id);
        if (idx > -1) {
          products[idx] = {
            ...products[idx],
            ...payload,
          };
          saveUsedProducts(products);
          toast.success(t("used.save_success"));
        }
      } else {
        // Create flow
        const newProduct = {
          ...payload,
          id: `used-${Date.now()}`,
          createdAt: new Date().toISOString().split("T")[0],
        };
        products.unshift(newProduct);
        saveUsedProducts(products);
        toast.success(t("used.save_success"));
      }

      onSuccess();
      onOpenChange(false);
    } catch (err) {
      toast.error(t("acc.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl border-border bg-card max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-foreground">
            {listing ? t("used.edit_listing") : t("used.create_listing")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Title */}
            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-foreground">Sarlavha (Title) *</Label>
              <Input
                placeholder="Masalan: Ultra Gaming PC RTX 4060, MacBook Air..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="bg-secondary/60 border-border"
              />
            </div>

            {/* Type */}
            <div className="space-y-1.5">
              <Label className="text-foreground">{t("used.type_label")} *</Label>
              <Select value={type} onValueChange={(val: any) => setType(val)}>
                <SelectTrigger className="bg-secondary/60 border-border">
                  <SelectValue placeholder={t("used.type")} />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="pc">{t("used.pc")}</SelectItem>
                  <SelectItem value="laptop">{t("used.laptop")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Brand */}
            <div className="space-y-1.5">
              <Label className="text-foreground">{t("used.brand_label")} *</Label>
              <Input
                placeholder="Masalan: HP, ASUS, Apple, Custom..."
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
                className="bg-secondary/60 border-border"
              />
            </div>

            {/* Price */}
            <div className="space-y-1.5">
              <Label className="text-foreground">{t("used.price_label")} *</Label>
              <Input
                type="number"
                placeholder="Narxi so'mda"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                min="0"
                className="bg-secondary/60 border-border"
              />
            </div>

            {/* Condition */}
            <div className="space-y-1.5">
              <Label className="text-foreground">{t("used.condition_label")} *</Label>
              <Select value={condition} onValueChange={(val: any) => setCondition(val)}>
                <SelectTrigger className="bg-secondary/60 border-border">
                  <SelectValue placeholder={t("used.condition")} />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="excellent">{t("used.excellent")}</SelectItem>
                  <SelectItem value="good">{t("used.good")}</SelectItem>
                  <SelectItem value="fair">{t("used.fair")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* City */}
            <div className="space-y-1.5">
              <Label className="text-foreground">{t("used.city_label")} *</Label>
              <Select value={city} onValueChange={(val) => setCity(val)}>
                <SelectTrigger className="bg-secondary/60 border-border">
                  <SelectValue placeholder={t("used.city")} />
                </SelectTrigger>
                <SelectContent className="bg-card border-border max-h-[200px] overflow-y-auto">
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Delivery Switch */}
            <div className="flex items-center justify-between border border-border bg-secondary/30 rounded-xl p-3">
              <div className="space-y-0.5">
                <Label className="text-foreground">{t("used.delivery_label")}</Label>
                <p className="text-xs text-muted-foreground">Yetkazib berish xizmati bormi?</p>
              </div>
              <Switch checked={delivery} onCheckedChange={setDelivery} />
            </div>

            {/* Image URLs */}
            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-foreground">Rasm URL manzillari (Image URLs)</Label>
              <Input
                placeholder="https://image-link.com/photo.jpg, https://image-link.com/photo2.jpg (Vergul bilan ajrating)"
                value={images}
                onChange={(e) => setImages(e.target.value)}
                className="bg-secondary/60 border-border"
              />
              <p className="text-[11px] text-muted-foreground">
                Bo'sh qoldirsangiz, kompyuter/noutbuk turi bo'yicha chiroyli avtomatik mock rasm o'rnatiladi.
              </p>
            </div>

            {/* Specs String */}
            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-foreground">{t("used.specs_label")}</Label>
              <Input
                placeholder={t("used.specs_placeholder")}
                value={specsStr}
                onChange={(e) => setSpecsStr(e.target.value)}
                className="bg-secondary/60 border-border"
              />
              <p className="text-[11px] text-muted-foreground">{t("used.specs_help")}</p>
            </div>

            {/* Description */}
            <div className="space-y-1.5 md:col-span-2">
              <Label className="text-foreground">{t("used.description_label")} *</Label>
              <Textarea
                placeholder="Mahsulot holati, foydalanilgan muddati, kamchiliklari yoki afzalliklari haqida batafsil yozing..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={4}
                className="bg-secondary/60 border-border resize-none"
              />
            </div>

            {/* Seller Contact Info */}
            <div className="space-y-1.5 md:col-span-2 border-t border-border pt-4 mt-2">
              <h3 className="font-semibold text-sm text-foreground mb-2">Aloqa ma'lumotlari (Contact Info)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-foreground">{t("used.seller_name_label")} *</Label>
                  <Input
                    placeholder="Ismingiz"
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    required
                    className="bg-secondary/60 border-border"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-foreground">{t("used.phone_label")} *</Label>
                  <Input
                    placeholder="Masalan: +998 90 123 45 67"
                    value={sellerPhone}
                    onChange={(e) => setSellerPhone(e.target.value)}
                    required
                    className="bg-secondary/60 border-border"
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="border-t border-border pt-4 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="bg-transparent border-border"
            >
              Bekor qilish
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin mr-1.5" />}
              {listing ? t("acc.save") : t("used.post_btn")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
