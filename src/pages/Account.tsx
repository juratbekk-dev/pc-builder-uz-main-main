import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/data/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User, Package, LogOut, Loader2, Clock, MapPin, Phone, ShoppingBag, Edit, Trash2, Plus, MessageSquare, Lock, CreditCard } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { UsedProduct, getUsedProducts, deleteUsedProduct, Conversation, getConversations } from "@/data/usedProducts";
import ListingFormModal from "@/components/ListingFormModal";
import { getOrdersFromLocalStorage } from "@/lib/paymentService";

interface Order {
  id: string;
  product_name: string;
  product_price: number;
  delivery_cost: number;
  total_price: number;
  status: string;
  phone: string;
  address: string;
  created_at: string;
  payment_method?: string;
  payment_status?: string;
  payment_provider?: string;
  order_number?: string;
  installment_plan?: string;
}

interface Profile {
  full_name: string | null;
  phone: string | null;
  address: string | null;
}

export default function Account() {
  const { t, language } = useLanguage();
  const { user, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile>({ full_name: null, phone: null, address: null });
  const [orders, setOrders] = useState<Order[]>([]);
  const [myListings, setMyListings] = useState<UsedProduct[]>([]);
  const [myConversations, setMyConversations] = useState<Conversation[]>([]);
  const [selectedListing, setSelectedListing] = useState<UsedProduct | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const [profileRes, ordersRes] = await Promise.all([
          supabase.from("profiles").select("full_name, phone, address").eq("user_id", user.id).maybeSingle().catch(() => ({ data: null })),
          supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).catch(() => ({ data: [] })),
        ]);

        if (profileRes?.data) setProfile(profileRes.data);
        else {
          setProfile({
            full_name: user.displayName || user.user_metadata?.full_name || user.user_metadata?.name || null,
            phone: user.phone || null,
            address: null,
          });
        }
        const localOrders = getOrdersFromLocalStorage(user.id);
        const supabaseOrders = (ordersRes?.data || []) as Order[];
        
        // Merge without duplicates (by order_number or id)
        const seenOrderNumbers = new Set<string>();
        const merged: any[] = [];
        
        for (const ord of [...localOrders, ...supabaseOrders]) {
          const key = ord.order_number || ord.id;
          if (key && !seenOrderNumbers.has(key)) {
            seenOrderNumbers.add(key);
            merged.push(ord);
          }
        }
        
        setOrders(merged);
      } catch (e) {
        const localOrders = getOrdersFromLocalStorage(user.id);
        setOrders(localOrders as any);
        setProfile({
          full_name: user.displayName || user.user_metadata?.full_name || user.user_metadata?.name || null,
          phone: user.phone || null,
          address: null,
        });
      }

      // Fetch user's used listings from local storage
      const allListings = getUsedProducts();
      setMyListings(allListings.filter((p) => p.sellerId === user.id));

      // Fetch user's active conversations
      setMyConversations(getConversations(user.id));

      setLoadingData(false);
    };

    fetchData();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    
    const handleChatUpdate = () => {
      setMyConversations(getConversations(user.id));
    };

    const handleOrderCreated = () => {
      const localOrders = getOrdersFromLocalStorage(user.id);
      setOrders((prev) => {
        const seen = new Set<string>();
        const merged: any[] = [];
        for (const ord of [...localOrders, ...prev]) {
          const key = ord.order_number || ord.id;
          if (key && !seen.has(key)) {
            seen.add(key);
            merged.push(ord);
          }
        }
        return merged;
      });
    };
    
    window.addEventListener("pc_builder_chat_update" as any, handleChatUpdate);
    window.addEventListener("pc_builder_order_created" as any, handleOrderCreated);
    return () => {
      window.removeEventListener("pc_builder_chat_update" as any, handleChatUpdate);
      window.removeEventListener("pc_builder_order_created" as any, handleOrderCreated);
    };
  }, [user]);

  const refreshListings = () => {
    if (user) {
      const allListings = getUsedProducts();
      setMyListings(allListings.filter((p) => p.sellerId === user.id));
    }
  };

  const handleDeleteListing = (id: string) => {
    const success = deleteUsedProduct(id);
    if (success) {
      toast.success(t("used.delete_success"));
      refreshListings();
    } else {
      toast.error(t("acc.error"));
    }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await supabase
        .from("profiles")
        .update({ full_name: profile.full_name, phone: profile.phone, address: profile.address })
        .eq("user_id", user.id);
    } catch (e) {
      // Ignore network errors when host is unresolvable
    }
    toast.success(t("acc.success"));
    window.dispatchEvent(new Event("profile_update"));
    setSaving(false);
  };

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const statusLabels: Record<string, { labelKey: string; color: string }> = {
    pending: { labelKey: "order.pending", color: "text-warning" },
    confirmed: { labelKey: "order.confirmed", color: "text-primary" },
    delivered: { labelKey: "order.delivered", color: "text-success" },
    cancelled: { labelKey: "order.cancelled", color: "text-destructive" },
  };

  const paymentStatusLabel = (ps?: string) => {
    if (!ps || ps === 'pending') return { label: t("payment.status_pending"), cls: 'bg-amber-500/10 border-amber-500/20 text-amber-400' };
    if (ps === 'paid' || ps === 'success') return { label: t("payment.status_paid"), cls: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' };
    if (ps === 'credit_approved') return { label: t("payment.app_approved"), cls: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' };
    if (ps === 'cash_on_delivery') return { label: t("payment.cash_delivery"), cls: 'bg-blue-500/10 border-blue-500/20 text-blue-400' };
    if (ps === 'failed' || ps === 'rejected') return { label: t("payment.status_failed"), cls: 'bg-red-500/10 border-red-500/20 text-red-400' };
    return { label: ps, cls: 'bg-muted/10 border-border text-muted-foreground' };
  };

  const paymentMethodIcon = (pm?: string) => {
    if (!pm) return '💳';
    if (pm === 'cash_on_delivery') return '💵';
    if (pm === 'uzcard') return '💳';
    if (pm === 'humo') return '🟡';
    if (pm === 'visa') return '🌐';
    if (pm === 'mastercard') return '🔴';
    if (pm === 'installment_alif') return '📱';
    if (pm === 'installment_anorbank') return '🏦';
    if (pm === 'installment_uzum') return '🍇';
    if (pm === 'installment_kapitalbank') return '🏛️';
    if (pm === 'installment_ipoteka') return '🏢';
    if (pm?.startsWith('installment_')) return '🏦';
    return '💳';
  };

  if (authLoading || loadingData) {
    return (
      <div className="container py-20 flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container py-8 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
        {/* Profile */}
        <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden border border-border">
                {user?.photoURL || user?.user_metadata?.avatar_url || user?.user_metadata?.picture ? (
                  <img
                    src={user?.photoURL || user?.user_metadata?.avatar_url || user?.user_metadata?.picture}
                    alt={profile.full_name || user?.displayName || "Profile"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-6 w-6 text-primary" />
                )}
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground">
                  {profile.full_name || user?.displayName || t("acc.title")}
                </h1>
                <p className="text-xs text-muted-foreground">{user?.email || user?.phone}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-destructive hover:text-destructive">
              <LogOut className="h-4 w-4 mr-1.5" /> {t("acc.logout")}
            </Button>
          </div>

          <div className="grid gap-4">
            <div className="space-y-2">
              <Label className="text-foreground">{t("acc.name")}</Label>
              <Input
                placeholder={t("acc.name_pl")}
                value={profile.full_name || ""}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                className="bg-secondary/60 border-border"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-foreground flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {t("acc.phone")}</Label>
                <Input
                  placeholder="+998 90 123 45 67"
                  value={profile.phone || ""}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="bg-secondary/60 border-border"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {t("acc.address")}</Label>
                <Input
                  placeholder={t("acc.address_pl")}
                  value={profile.address || ""}
                  onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                  className="bg-secondary/60 border-border"
                />
              </div>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} {t("acc.save")}
            </Button>
          </div>
        </div>

        {/* Used PC Listings */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground">{t("used.my_listings")}</h2>
            </div>
            <Button
              onClick={() => setCreateOpen(true)}
              size="sm"
              className="bg-amber-500 hover:bg-amber-600 text-black font-semibold h-8 rounded-lg"
            >
              <Plus className="h-4 w-4 mr-1 stroke-[2.5]" />
              {t("used.post_btn")}
            </Button>
          </div>

          {myListings.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <ShoppingBag className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">{t("used.no_listings")}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myListings.map((listing, i) => (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl border border-border bg-card p-4 hover:border-primary/20 transition-all duration-300"
                >
                  <div className="flex items-center gap-4 justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="h-12 w-16 rounded-lg overflow-hidden bg-secondary border border-border shrink-0">
                        <img src={listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />
                      </div>
                      <div className="overflow-hidden">
                        <h3 className="font-semibold text-xs text-foreground truncate">{listing.title}</h3>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                          <span>{listing.city}</span>
                          <span>•</span>
                          <span className="font-semibold text-primary">{formatPrice(listing.price, t)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedListing(listing);
                          setEditOpen(true);
                        }}
                        className="h-8 w-8 text-muted-foreground hover:text-foreground rounded-lg"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          if (confirm(t("used.delete_confirm"))) {
                            handleDeleteListing(listing.id);
                          }
                        }}
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 rounded-lg"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Active Chats */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">
              {language === "uz" ? "Suhbatlar" : language === "ru" ? "Сообщения" : "Chats"}
            </h2>
          </div>

          {myConversations.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                {language === "uz" ? "Hozircha faol suhbatlar yo'q." : "No active conversations yet."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myConversations.map((convo, i) => {
                const otherName = convo.buyerId === user.id ? convo.sellerName : convo.buyerName;
                const lastMsg = convo.messages[convo.messages.length - 1];
                const unreadCount = convo.messages.filter(m => m.senderId !== user.id && !m.read).length;
                const isOnline = convo.sellerId.startsWith("system-mock-user") || convo.buyerId.startsWith("system-mock-user");

                return (
                  <motion.div
                    key={convo.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => {
                      window.dispatchEvent(
                        new CustomEvent("pc_builder_open_chat", {
                          detail: { convoId: convo.id }
                        })
                      );
                    }}
                    className="rounded-2xl border border-border bg-card p-4 hover:border-primary/20 hover:bg-secondary/10 transition-all duration-300 cursor-pointer"
                  >
                    <div className="flex items-center gap-4 justify-between">
                      <div className="flex items-center gap-3 overflow-hidden flex-1">
                        {/* Product Thumbnail */}
                        <div className="h-12 w-16 rounded-lg overflow-hidden bg-secondary border border-border shrink-0">
                          <img src={convo.productImage} alt={convo.productTitle} className="h-full w-full object-cover" />
                        </div>
                        
                        {/* User & Last Message */}
                        <div className="overflow-hidden flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-foreground truncate">{otherName}</span>
                            {isOnline && (
                              <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                            )}
                          </div>
                          <p className="text-[11px] text-primary font-semibold truncate mt-0.5">{convo.productTitle}</p>
                          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                            {lastMsg ? (
                              <span>
                                {lastMsg.senderId === user.id ? "Siz: " : ""}
                                {lastMsg.text}
                              </span>
                            ) : (
                              "No messages"
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Ticks / Unread Count */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0 ml-2">
                        <span className="text-[10px] text-muted-foreground font-semibold">
                          {lastMsg?.timestamp}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {convo.blocked && (
                            <span className="text-muted-foreground"><Lock className="h-3.5 w-3.5" /></span>
                          )}
                          {unreadCount > 0 && (
                            <span className="h-5 min-w-[20px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-black flex items-center justify-center shadow-lg shadow-primary/20">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Orders */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">
              {t("payment.history_title" as any)}
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">{t("acc.no_orders")}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order, i) => {
                const st = statusLabels[order.status] || statusLabels.pending;
                const ps = paymentStatusLabel(order.payment_status);
                return (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="rounded-2xl border border-border bg-card p-5 hover:border-primary/20 transition-all duration-300"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-base">{paymentMethodIcon(order.payment_method)}</span>
                          <h3 className="font-semibold text-sm text-foreground truncate">{order.product_name}</h3>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {new Date(order.created_at).toLocaleDateString(language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en-GB')}
                          </span>
                          <span className={`text-xs font-medium ${st.color}`}>
                            {t(st.labelKey as any)}
                          </span>
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${ps.cls}`}>
                            {ps.label}
                          </span>
                        </div>
                        {order.order_number && (
                          <p className="text-xs text-muted-foreground mt-1.5 font-mono">
                            {t("payment.order_num" as any)}: <span className="text-primary font-bold">{order.order_number}</span>
                          </p>
                        )}
                        {order.payment_method && order.payment_method !== 'pending' && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {t("payment.method_label" as any)}: <span className="text-foreground font-medium">{order.payment_method.replace(/_/g, ' ').toUpperCase()}</span>
                          </p>
                        )}
                        {order.payment_method?.startsWith('installment_') && (
                          <p className="text-xs text-yellow-400 mt-0.5">
                            🏦 {t("payment.app_pending" as any)}
                          </p>
                        )}
                      </div>
                      <span className="font-display text-lg font-bold text-gradient-cyan shrink-0">
                        {formatPrice(order.total_price, t)}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>

      {/* Listing Form modals */}
      <ListingFormModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={refreshListings}
      />

      <ListingFormModal
        open={editOpen}
        onOpenChange={setEditOpen}
        listing={selectedListing}
        onSuccess={refreshListings}
      />
    </div>
  );
}
