"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice, type Product } from "@/lib/products";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);
  const quickAdd = () => {
    addItem(product, product.sizes[0]);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-image-link" aria-label={product.name}>
        <div className="product-image-frame">
          <Image src={product.image} alt={product.imageAlt} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="product-image" loading={priority ? "eager" : "lazy"} />
          {product.badge && <span className="product-badge">{product.badge}</span>}
        </div>
      </Link>
      <button className={`quick-add ${added ? "quick-add-done" : ""}`} onClick={quickAdd} type="button" aria-label={`إضافة ${product.name} إلى الحقيبة`}>
        {added ? <Check size={18} /> : <Plus size={18} />}
      </button>
      <div className="product-info">
        <div><span className="product-category">{product.category}</span><Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link></div>
        <div className="product-prices">{product.oldPrice && <span className="old-price">{formatPrice(product.oldPrice)}</span>}<span className={product.oldPrice ? "sale-price" : ""}>{formatPrice(product.price)}</span></div>
      </div>
      <span className="product-color"><i style={{ backgroundColor: product.color === "أسود" ? "#242421" : product.color === "كونياك" ? "#9a6847" : product.color === "فحمي" ? "#55534f" : "#d8d2c6" }} />{product.color}</span>
    </article>
  );
}