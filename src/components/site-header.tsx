"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { CartDrawer } from "@/components/cart-drawer";
import { useCartStore } from "@/lib/cart-store";

const links = [
  { href: "/shop", label: "تسوّق الكل" },
  { href: "/shop?category=نساء", label: "نساء" },
  { href: "/shop?category=رجال", label: "رجال" },
  { href: "/shop?category=إكسسوارات", label: "إكسسوارات" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const count = useCartStore((state) => state.items.reduce((total, item) => total + item.quantity, 0));
  return (
    <>
      <div className="announcement-bar">توصيل مجاني للطلبات فوق ٣٬٥٠٠ جنيه <span>·</span> صُنع ليبقى</div>
      <header className="site-header">
        <nav className="nav-inner" aria-label="التنقل الرئيسي">
          <button className="icon-button menu-trigger" type="button" aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="desktop-links">{links.map((link) => <Link href={link.href} key={link.href}>{link.label}</Link>)}</div>
          <Link className="wordmark" href="/" aria-label="مدى، الصفحة الرئيسية">مَدى<span>®</span></Link>
          <div className="nav-actions">
            <Link className="icon-button search-trigger" href="/shop" aria-label="البحث عن المنتجات"><Search size={19} strokeWidth={1.6} /></Link>
            <Link className="cart-link" href="/cart" aria-label={`حقيبة التسوق، ${count} منتجات`}>
              <ShoppingBag size={19} strokeWidth={1.6} /><span className="cart-label">الحقيبة</span><span className="cart-count">{count}</span>
            </Link>
          </div>
        </nav>
      </header>
      <div className={`mobile-menu ${menuOpen ? "mobile-menu-open" : ""}`} aria-hidden={!menuOpen}>
        {links.map((link, index) => <Link href={link.href} key={link.href} style={{ transitionDelay: menuOpen ? `${index * 55}ms` : "0ms" }} onClick={() => setMenuOpen(false)}><span>0{index + 1}</span>{link.label}</Link>)}
        <Link href="/account" onClick={() => setMenuOpen(false)}>حسابي</Link>
      </div>
      <CartDrawer />
    </>
  );
}