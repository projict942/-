"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Minus, Plus, Trash2, X } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/products";

export function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const drawerOpen = useCartStore((state) => state.drawerOpen);
  const setDrawerOpen = useCartStore((state) => state.setDrawerOpen);
  const removeItem = useCartStore((state) => state.removeItem);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  useEffect(() => {
    if (!drawerOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [drawerOpen, setDrawerOpen]);

  return (
    <AnimatePresence>
      {drawerOpen && <>
        <motion.button className="cart-drawer-backdrop" type="button" aria-label="إغلاق حقيبة التسوق" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)} />
        <motion.aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ duration: .3, ease: [0.22, 1, 0.36, 1] }}>
          <header className="cart-drawer-header"><div><span className="eyebrow">اختيار جميل</span><h2 id="cart-drawer-title">أُضيفت إلى حقيبتك</h2></div><button type="button" onClick={() => setDrawerOpen(false)} aria-label="إغلاق"><X size={20} /></button></header>
          <div className="cart-drawer-items">{items.map((item) => <article className="drawer-item" key={`${item.product.id}-${item.size}`}>
            <div className="drawer-item-image"><Image src={item.product.image} alt={item.product.imageAlt} fill sizes="90px" /></div>
            <div className="drawer-item-info"><Link href={`/products/${item.product.slug}`} onClick={() => setDrawerOpen(false)}>{item.product.name}</Link><span>{item.product.color} · {item.size}</span><strong>{formatPrice(item.product.price * item.quantity)}</strong><div className="quantity-control"><button type="button" onClick={() => setQuantity(item.product.id, item.size, item.quantity - 1)} aria-label="تقليل الكمية"><Minus size={12} /></button><span>{item.quantity}</span><button type="button" onClick={() => setQuantity(item.product.id, item.size, item.quantity + 1)} aria-label="زيادة الكمية"><Plus size={12} /></button></div></div>
            <button className="drawer-remove" type="button" onClick={() => removeItem(item.product.id, item.size)} aria-label={`حذف ${item.product.name}`}><Trash2 size={15} /></button>
          </article>)}</div>
          <div className="cart-drawer-footer"><div className="drawer-subtotal"><span>المجموع الفرعي</span><strong>{formatPrice(subtotal)}</strong></div><span className="drawer-shipping">التوصيل يُحتسب عند إتمام الطلب</span><Link className="button button-dark drawer-checkout" href="/checkout" onClick={() => setDrawerOpen(false)}>إتمام الطلب <ArrowLeft size={16} /></Link><Link className="drawer-cart-link" href="/cart" onClick={() => setDrawerOpen(false)}>عرض الحقيبة</Link></div>
        </motion.aside>
      </>}
    </AnimatePresence>
  );
}