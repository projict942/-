import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/lib/products";

export type CartLine = { product: Product; size: string; quantity: number };
type CartState = {
  items: CartLine[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (product: Product, size: string) => void;
  removeItem: (productId: string, size: string) => void;
  setQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(persist((set) => ({
  items: [],
  drawerOpen: false,
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  addItem: (product, size) => set((state) => {
    const existing = state.items.find((item) => item.product.id === product.id && item.size === size);
    return { drawerOpen: true, items: existing
      ? state.items.map((item) => item.product.id === product.id && item.size === size ? { ...item, quantity: item.quantity + 1 } : item)
      : [...state.items, { product, size, quantity: 1 }] };
  }),
  removeItem: (productId, size) => set((state) => ({ items: state.items.filter((item) => item.product.id !== productId || item.size !== size) })),
  setQuantity: (productId, size, quantity) => set((state) => ({ items: quantity <= 0
    ? state.items.filter((item) => item.product.id !== productId || item.size !== size)
    : state.items.map((item) => item.product.id === productId && item.size === size ? { ...item, quantity } : item) })),
  clearCart: () => set({ items: [] }),
}), { name: "mada-cart" }));