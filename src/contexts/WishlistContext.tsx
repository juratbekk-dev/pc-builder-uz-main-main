import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { Product, products, getProductById } from "@/data/products";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { useCart } from "@/contexts/CartContext";

interface WishlistContextType {
  items: Product[];
  totalWishlist: number;
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  moveAllToCart: () => void;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const GUEST_WISHLIST_KEY = "pc_builder_wishlist_guest";
const getUserWishlistKey = (userId: string) => `pc_builder_wishlist_${userId}`;

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { addToCart } = useCart();
  const [items, setItems] = useState<Product[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Sync with product catalog to ensure freshest pricing and details
  const syncWithProductCatalog = (rawIds: string[]): Product[] => {
    const uniqueIds = Array.from(new Set(rawIds));
    return uniqueIds
      .map((id) => getProductById(id) || products.find((p) => p.id === id))
      .filter((p): p is Product => p !== undefined);
  };

  // 1. Initial Load & Sync on Auth State Change
  useEffect(() => {
    try {
      const guestRaw = localStorage.getItem(GUEST_WISHLIST_KEY);
      const guestIds: string[] = guestRaw ? JSON.parse(guestRaw) : [];

      if (user) {
        // Authenticated user
        const userRaw = localStorage.getItem(getUserWishlistKey(user.id));
        let userIds: string[] = userRaw ? JSON.parse(userRaw) : [];

        // Check remote metadata backup
        const metaWishlist = user.user_metadata?.wishlist;
        if (Array.isArray(metaWishlist) && userIds.length === 0) {
          userIds = metaWishlist;
        }

        // Merge guest items avoiding duplicates
        if (guestIds.length > 0) {
          const combined = Array.from(new Set([...userIds, ...guestIds]));
          userIds = combined;
          localStorage.removeItem(GUEST_WISHLIST_KEY);
        }

        const synced = syncWithProductCatalog(userIds);
        setItems(synced);
      } else {
        // Guest user
        const synced = syncWithProductCatalog(guestIds);
        setItems(synced);
      }
    } catch (err) {
      console.error("Failed to load wishlist from storage:", err);
    } finally {
      setIsInitialized(true);
    }
  }, [user]);

  // 2. Persist to storage & remote user profile
  useEffect(() => {
    if (!isInitialized) return;

    const ids = items.map((i) => i.id);
    try {
      if (user) {
        const key = getUserWishlistKey(user.id);
        localStorage.setItem(key, JSON.stringify(ids));

        // Sync to Supabase user metadata
        supabase.auth.updateUser({
          data: { wishlist: ids },
        }).catch(() => {});
      } else {
        localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(ids));
      }
    } catch (err) {
      console.error("Failed to persist wishlist to storage:", err);
    }
  }, [items, user, isInitialized]);

  const totalWishlist = useMemo(() => items.length, [items]);

  const isInWishlist = useCallback(
    (productId: string) => {
      return items.some((item) => item.id === productId);
    },
    [items]
  );

  const addToWishlist = useCallback(
    (product: Product) => {
      setItems((prev) => {
        if (prev.some((p) => p.id === product.id)) return prev;
        toast.success(
          language === "uz"
            ? `${product.name} istaklar ro'yxatiga saqlandi`
            : language === "ru"
            ? `${product.name} добавлен в избранное`
            : `${product.name} added to wishlist`
        );
        return [...prev, product];
      });
    },
    [language]
  );

  const removeFromWishlist = useCallback(
    (productId: string) => {
      setItems((prev) => {
        const itemToRemove = prev.find((p) => p.id === productId);
        if (itemToRemove) {
          toast.info(
            language === "uz"
              ? `${itemToRemove.name} istaklar ro'yxatidan o'chirildi`
              : language === "ru"
              ? `${itemToRemove.name} удален из избранного`
              : `${itemToRemove.name} removed from wishlist`
          );
        }
        return prev.filter((p) => p.id !== productId);
      });
    },
    [language]
  );

  const toggleWishlist = useCallback(
    (product: Product) => {
      if (isInWishlist(product.id)) {
        removeFromWishlist(product.id);
      } else {
        addToWishlist(product);
      }
    },
    [isInWishlist, removeFromWishlist, addToWishlist]
  );

  const clearWishlist = useCallback(() => {
    setItems([]);
  }, []);

  const moveAllToCart = useCallback(() => {
    if (items.length === 0) return;

    items.forEach((product) => {
      addToCart(product, 1);
    });

    toast.success(
      language === "uz"
        ? `Barcha ${items.length} ta mahsulot savatga o'tkazildi`
        : language === "ru"
        ? `Все ${items.length} товаров перемещены в корзину`
        : `Moved all ${items.length} items to cart`
    );
  }, [items, addToCart, language]);

  return (
    <WishlistContext.Provider
      value={{
        items,
        totalWishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
        moveAllToCart,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
