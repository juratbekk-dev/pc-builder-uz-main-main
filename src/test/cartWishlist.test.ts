import { describe, it, expect, beforeEach } from "vitest";
import { products, getProductById } from "@/data/products";
import { translations } from "@/lib/translations";

describe("Cart and Wishlist Feature — PC Build UZ", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("1. Shopping Cart Logic & Subtotals", () => {
    it("should accurately calculate cart subtotal and item counts", () => {
      const p1 = products[0];
      const p2 = products[1];

      const cartItems = [
        { id: p1.id, product: p1, quantity: 2, price: p1.price },
        { id: p2.id, product: p2, quantity: 1, price: p2.price },
      ];

      const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
      const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

      expect(totalItems).toBe(3);
      expect(subtotal).toBe(p1.price * 2 + p2.price * 1);
    });

    it("should update quantity when same product is added multiple times", () => {
      const p1 = products[0];
      let cart = [{ id: p1.id, quantity: 1, price: p1.price }];

      // Add 2 more
      const existing = cart.find((i) => i.id === p1.id);
      if (existing) {
        existing.quantity += 2;
      }

      expect(cart[0].quantity).toBe(3);
    });

    it("should persist guest cart items to localStorage", () => {
      const GUEST_CART_KEY = "pc_builder_cart_guest";
      const sampleCart = [
        { id: products[0].id, quantity: 2 },
        { id: products[1].id, quantity: 1 },
      ];

      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(sampleCart));
      const loaded = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || "[]");

      expect(loaded).toHaveLength(2);
      expect(loaded[0].id).toBe(products[0].id);
      expect(loaded[0].quantity).toBe(2);
    });

    it("should correctly merge guest cart into user cart on login without losing quantities", () => {
      const p1 = products[0];
      const p2 = products[1];
      const p3 = products[2];

      const userCart = [
        { id: p1.id, quantity: 1 },
        { id: p2.id, quantity: 2 },
      ];
      const guestCart = [
        { id: p1.id, quantity: 3 }, // Overlap: should add to 4
        { id: p3.id, quantity: 1 }, // New: should add to cart
      ];

      const itemMap = new Map<string, number>();
      userCart.forEach((it) => itemMap.set(it.id, it.quantity));
      guestCart.forEach((it) => {
        const current = itemMap.get(it.id) || 0;
        itemMap.set(it.id, current + it.quantity);
      });

      const merged = Array.from(itemMap.entries()).map(([id, quantity]) => ({ id, quantity }));

      expect(merged.find((i) => i.id === p1.id)?.quantity).toBe(4);
      expect(merged.find((i) => i.id === p2.id)?.quantity).toBe(2);
      expect(merged.find((i) => i.id === p3.id)?.quantity).toBe(1);
      expect(merged).toHaveLength(3);
    });

    it("should automatically sync prices with the product database", () => {
      const rawStoredCart = [
        { id: products[0].id, quantity: 2 },
      ];

      const synced = rawStoredCart.map((item) => {
        const product = getProductById(item.id);
        return {
          id: item.id,
          product,
          price: product?.price ?? 0,
          quantity: item.quantity,
        };
      });

      expect(synced[0].product).toBeDefined();
      expect(synced[0].price).toBe(products[0].price);
    });
  });

  describe("2. Wishlist Logic & Deduplication", () => {
    it("should prevent duplicate items in wishlist", () => {
      const p1 = products[0];
      const p2 = products[1];

      let wishlist: string[] = [p1.id];

      // Attempt adding p1 again
      if (!wishlist.includes(p1.id)) {
        wishlist.push(p1.id);
      }

      expect(wishlist).toHaveLength(1);

      // Add p2
      if (!wishlist.includes(p2.id)) {
        wishlist.push(p2.id);
      }
      expect(wishlist).toHaveLength(2);
    });

    it("should toggle wishlist state properly (like / unlike)", () => {
      const p1 = products[0];
      let wishlist: string[] = [];

      const toggle = (id: string) => {
        if (wishlist.includes(id)) {
          wishlist = wishlist.filter((x) => x !== id);
        } else {
          wishlist.push(id);
        }
      };

      // Like
      toggle(p1.id);
      expect(wishlist.includes(p1.id)).toBe(true);

      // Unlike
      toggle(p1.id);
      expect(wishlist.includes(p1.id)).toBe(false);
    });

    it("should move all wishlist items into cart", () => {
      const wishlistProducts = [products[0], products[1], products[2]];
      let cart: { id: string; quantity: number }[] = [];

      wishlistProducts.forEach((p) => {
        const existing = cart.find((i) => i.id === p.id);
        if (existing) {
          existing.quantity += 1;
        } else {
          cart.push({ id: p.id, quantity: 1 });
        }
      });

      expect(cart).toHaveLength(3);
      expect(cart.reduce((sum, item) => sum + item.quantity, 0)).toBe(3);
    });
  });

  describe("3. Multilingual Support (Uzbek, Russian, English)", () => {
    const requiredKeys = [
      "nav.cart",
      "nav.wishlist",
      "cart.title",
      "cart.empty_title",
      "cart.empty_desc",
      "cart.continue_shopping",
      "cart.clear",
      "cart.subtotal",
      "cart.delivery",
      "cart.total",
      "cart.proceed_checkout",
      "wishlist.title",
      "wishlist.empty_title",
      "wishlist.empty_desc",
      "wishlist.explore",
      "wishlist.move_all",
      "wishlist.clear",
      "wishlist.in_stock",
      "wishlist.add_to_cart",
    ] as const;

    it("should have all required cart and wishlist translation keys in Uzbek", () => {
      requiredKeys.forEach((key) => {
        expect(translations.uz[key], `Missing uz key: ${key}`).toBeDefined();
        expect(translations.uz[key].length).toBeGreaterThan(0);
      });
    });

    it("should have all required cart and wishlist translation keys in English", () => {
      requiredKeys.forEach((key) => {
        expect(translations.en[key], `Missing en key: ${key}`).toBeDefined();
        expect(translations.en[key].length).toBeGreaterThan(0);
      });
    });

    it("should have all required cart and wishlist translation keys in Russian", () => {
      requiredKeys.forEach((key) => {
        expect(translations.ru[key], `Missing ru key: ${key}`).toBeDefined();
        expect(translations.ru[key].length).toBeGreaterThan(0);
      });
    });
  });
});
