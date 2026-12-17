import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { Product, products, getProductById } from "@/data/products";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

export interface CartItem {
  id: string; // Product id
  product: Product;
  quantity: number;
  price: number;
  addedAt: string;
}

interface CartContextType {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  getItemQuantity: (productId: string) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_CART_KEY = "pc_builder_cart_guest";
const getUserCartKey = (userId: string) => `pc_builder_cart_${userId}`;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Helper to re-hydrate product details with current database to ensure fresh prices
  const syncWithProductDatabase = (rawItems: { id: string; quantity: number }[]): CartItem[] => {
    return rawItems
      .map((item) => {
        const freshProduct = getProductById(item.id) || products.find((p) => p.id === item.id);
        if (!freshProduct) return null;
        return {
          id: freshProduct.id,
          product: freshProduct,
          quantity: Math.max(1, item.quantity),
          price: freshProduct.price,
          addedAt: new Date().toISOString(),
        };
      })
      .filter((item): item is CartItem => item !== null);
  };

  // 1. Initial Load & Sync on Auth State Change
  useEffect(() => {
    try {
      const guestRaw = localStorage.getItem(GUEST_CART_KEY);
      const guestItems: { id: string; quantity: number }[] = guestRaw ? JSON.parse(guestRaw) : [];

      if (user) {
        // Authenticated user: load user's cart from localStorage
        const userRaw = localStorage.getItem(getUserCartKey(user.id));
        let userItems: { id: string; quantity: number }[] = userRaw ? JSON.parse(userRaw) : [];

        // Also check if remote user metadata has cart backup
        const metaCart = user.user_metadata?.cart;
        if (Array.isArray(metaCart) && userItems.length === 0) {
          userItems = metaCart;
        }

        // Merge guest items into user cart on login
        if (guestItems.length > 0) {
          const itemMap = new Map<string, number>();
          userItems.forEach((it) => itemMap.set(it.id, it.quantity));
          guestItems.forEach((it) => {
            const current = itemMap.get(it.id) || 0;
            itemMap.set(it.id, current + it.quantity);
          });

          userItems = Array.from(itemMap.entries()).map(([id, quantity]) => ({ id, quantity }));
          // Clear guest cart after merge
          localStorage.removeItem(GUEST_CART_KEY);
        }

        const synced = syncWithProductDatabase(userItems);
        setItems(synced);
      } else {
        // Guest user: load from guest storage
        const synced = syncWithProductDatabase(guestItems);
        setItems(synced);
      }
    } catch (err) {
      console.error("Failed to load cart from storage:", err);
    } finally {
      setIsInitialized(true);
    }
  }, [user]);

  // 2. Persist Cart changes to Storage & User Profile
  useEffect(() => {
    if (!isInitialized) return;

    const serializable = items.map((i) => ({ id: i.id, quantity: i.quantity }));
    try {
      if (user) {
        const key = getUserCartKey(user.id);
        localStorage.setItem(key, JSON.stringify(serializable));

        // Sync to Supabase user metadata asynchronously so it restores on other devices
        supabase.auth.updateUser({
          data: { cart: serializable },
        }).catch(() => {});
      } else {
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(serializable));
      }
    } catch (err) {
      console.error("Failed to persist cart to storage:", err);
    }
  }, [items, user, isInitialized]);

  // 3. Computed Totals
  const totalItems = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  }, [items]);

  // 4. Operations
  const addToCart = useCallback(
    (product: Product, quantity: number = 1) => {
      setItems((prev) => {
        const existingIdx = prev.findIndex((item) => item.id === product.id);
        if (existingIdx > -1) {
          const updated = [...prev];
          const newQty = updated[existingIdx].quantity + quantity;
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: newQty,
            price: product.price,
            product,
          };
          toast.success(
            language === "uz"
              ? `${product.name} savatdagi soni oshirildi (${newQty} ta)`
              : language === "ru"
              ? `Количество товара ${product.name} увеличено (${newQty})`
              : `Updated ${product.name} quantity to ${newQty}`
          );
          return updated;
        } else {
          toast.success(
            language === "uz"
              ? `${product.name} savatga qo'shildi`
              : language === "ru"
              ? `${product.name} добавлен в корзину`
              : `${product.name} added to cart`
          );
          return [
            ...prev,
            {
              id: product.id,
              product,
              quantity,
              price: product.price,
              addedAt: new Date().toISOString(),
            },
          ];
        }
      });
    },
    [language]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      setItems((prev) => {
        const itemToRemove = prev.find((i) => i.id === productId);
        if (itemToRemove) {
          toast.info(
            language === "uz"
              ? `${itemToRemove.product.name} savatdan o'chirildi`
              : language === "ru"
              ? `${itemToRemove.product.name} удален из корзины`
              : `${itemToRemove.product.name} removed from cart`
          );
        }
        return prev.filter((i) => i.id !== productId);
      });
    },
    [language]
  );

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity } : item))
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const isInCart = useCallback(
    (productId: string) => {
      return items.some((item) => item.id === productId);
    },
    [items]
  );

  const getItemQuantity = useCallback(
    (productId: string) => {
      const found = items.find((item) => item.id === productId);
      return found ? found.quantity : 0;
    },
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isInCart,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
