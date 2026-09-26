"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Plus, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice, type Product } from "@/lib/products";

export function ProductDetails({ product, related }: { product: Product; related: Product[] }) {
  const [size, setSize] = useState(product.sizes[0]);
  const gallery = product.gallery?.length ? product.gallery : [product.image];
  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const addToCart = () => {
    addItem(product, size);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <main className="product-page section-wrap">
      <div className="breadcrumbs"><Link href="/">الرئيسية</Link><span>/</span><Link href="/shop">المجموعة</Link><span>/</span><span>{product.name}</span></div>
      <div className="detail-layout">
        <div className="detail-gallery">
          <button className="detail-image" type="button" onClick={() => setZoomOpen(true)} aria-label="تكبير صورة المنتج">
            <Image src={activeImage} alt={product.imageAlt} fill loading="eager" sizes="(max-width: 700px) 100vw, 55vw" />
            <span>اضغطي للتكبير</span>
          </button>
          {gallery.length > 1 && <div className="gallery-thumbs" aria-label="صور المنتج">{gallery.map((image, index) => <button className={activeImage === image ? "thumb-active" : ""} type="button" key={image} onClick={() => setActiveImage(image)} aria-label={`عرض الصورة ${index + 1}`} aria-pressed={activeImage === image}><Image src={image} alt="" fill sizes="76px" /></button>)}</div>}
        </div>
        <section className="detail-info" aria-labelledby="product-title">
          <span className="eyebrow">{product.category} · مَدى</span>
          <h1 id="product-title">{product.name}</h1>
          <div className="detail-price">{product.oldPrice && <span className="old-price">{formatPrice(product.oldPrice)}</span>}<span className={product.oldPrice ? "sale-price" : ""}>{formatPrice(product.price)}</span><span className="currency-note">شامل الضريبة</span></div>
          <p className="detail-description">قطعة أساسية صُممت لتنسجم مع إيقاع يومك. خامة مختارة بعناية وقصّة تمنحك حرية الحركة من الصباح حتى المساء.</p>
          <div className="detail-option">
            <div className="option-heading"><span>اللون</span><span>{product.color}</span></div>
            <button className="color-swatch" type="button" aria-label={`اللون ${product.color}`} title={product.color}><i style={{ backgroundColor: product.color === "أسود" ? "#242421" : product.color === "كونياك" ? "#9a6847" : product.color === "فحمي" ? "#55534f" : "#d8d2c6" }} /></button>
          </div>
          <div className="detail-option">
            <div className="option-heading"><span>المقاس</span><button type="button" className="size-guide">دليل المقاسات</button></div>
            <div className="detail-sizes">{product.sizes.map((item) => <button key={item} type="button" className={size === item ? "selected-size" : ""} aria-pressed={size === item} onClick={() => setSize(item)}>{item}</button>)}</div>
          </div>
          <motion.button className={`add-to-cart ${added ? "added" : ""}`} type="button" onClick={addToCart} whileTap={{ scale: 0.98 }}>
            <AnimatePresence mode="wait" initial={false}>{added ? <motion.span key="added" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}><Check size={17} /> أُضيفت إلى الحقيبة</motion.span> : <motion.span key="add" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><span>أضيفي إلى الحقيبة</span><span>{formatPrice(product.price)}</span></motion.span>}</AnimatePresence>
          </motion.button>
          <div className="product-promises"><span>توصيل مجاني فوق ٣٬٥٠٠ ج.م</span><span>استبدال خلال ١٤ يوماً</span><span>دفع آمن عند الاستلام</span></div>
          <details className="detail-accordion"><summary>التفاصيل والعناية <Plus size={15} /></summary><p>خامة مختارة بعناية. يُرجى مراجعة ملصق العناية الداخلي قبل الغسيل. صُنع بعناية ليبقى معك طويلاً.</p></details>
          <details className="detail-accordion"><summary>التوصيل والاستبدال <Plus size={15} /></summary><p>يُجهّز طلبك خلال يوم إلى يومي عمل. التوصيل متاح إلى جميع محافظات مصر، ويمكن الاستبدال خلال ١٤ يوماً من الاستلام.</p></details>
        </section>
      </div>
      <section className="related-section">
        <div className="section-heading"><div><span className="eyebrow">تكمّلها قطع أخرى</span><h2>اختيارات قريبة.</h2></div><Link className="text-link" href="/shop">كل المنتجات <ArrowLeft size={16} /></Link></div>
        <div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div>
      </section>
      <AnimatePresence>{zoomOpen && <motion.div className="zoom-overlay" role="dialog" aria-modal="true" aria-label={`صورة ${product.name}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setZoomOpen(false)}><button type="button" onClick={() => setZoomOpen(false)} aria-label="إغلاق الصورة"><X size={22} /></button><motion.div className="zoom-image" initial={{ scale: .96 }} animate={{ scale: 1 }} exit={{ scale: .96 }} onClick={(event) => event.stopPropagation()}><Image src={activeImage} alt={product.imageAlt} fill sizes="95vw" /></motion.div></motion.div>}</AnimatePresence>
    </main>
  );
}