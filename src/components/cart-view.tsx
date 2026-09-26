"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/products";

export function CartView() {
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= 3500 ? 0 : 90;

  if (!items.length) return (
    <main className="cart-page section-wrap empty-cart"><span className="eyebrow">حقيبتك</span><h1>لا شيء هنا بعد.</h1><p>القطع التي تختارينها ستجد مكانها هنا.</p><Link className="button button-dark" href="/shop">اكتشفي المجموعة <ArrowLeft size={16} /></Link></main>
  );

  return (
    <main className="cart-page section-wrap">
      <div className="cart-heading"><div><span className="eyebrow">خطوة أقرب</span><h1>حقيبة التسوق</h1></div><span>{items.reduce((count, item) => count + item.quantity, 0)} قطع</span></div>
      <div className="cart-layout">
        <div className="cart-items">{items.map((item) => <article className="cart-item" key={`${item.product.id}-${item.size}`}>
          <Link className="cart-image" href={`/products/${item.product.slug}`}><Image src={item.product.image} alt={item.product.imageAlt} fill sizes="120px" /></Link>
          <div className="cart-item-info"><span className="product-category">{item.product.category}</span><Link href={`/products/${item.product.slug}`} className="cart-item-name">{item.product.name}</Link><span className="cart-meta">اللون: {item.product.color} <span>·</span> المقاس: {item.size}</span><div className="quantity-control"><button type="button" onClick={() => setQuantity(item.product.id, item.size, item.quantity - 1)} aria-label="تقليل الكمية"><Minus size={13} /></button><span>{item.quantity}</span><button type="button" onClick={() => setQuantity(item.product.id, item.size, item.quantity + 1)} aria-label="زيادة الكمية"><Plus size={13} /></button></div></div>
          <div className="cart-item-end"><span>{formatPrice(item.product.price * item.quantity)}</span><button type="button" onClick={() => removeItem(item.product.id, item.size)} aria-label={`حذف ${item.product.name}`}><Trash2 size={16} /></button></div>
        </article>)}</div>
        <aside className="order-summary"><h2>ملخص الطلب</h2><div><span>المجموع الفرعي</span><span>{formatPrice(subtotal)}</span></div><div><span>التوصيل</span><span>{shipping === 0 ? "مجاناً" : formatPrice(shipping)}</span></div><div className="summary-total"><span>الإجمالي</span><span>{formatPrice(subtotal + shipping)}</span></div><Link className="button button-dark checkout-link" href="/checkout">إتمام الطلب <ArrowLeft size={16} /></Link><p>الأسعار بالجنيه المصري، وشاملة الضرائب.</p></aside>
      </div>
    </main>
  );
}