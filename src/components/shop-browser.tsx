"use client";

import { useMemo, useState } from "react";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/products";

const categories = ["الكل", "نساء", "رجال", "إكسسوارات"] as const;
const sizes = ["S", "M", "L", "XL"];
const pageSize = 6;

export function ShopBrowser({ initialCategory, products }: { initialCategory: string; products: Product[] }) {
  const [category, setCategory] = useState(initialCategory);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const colors = Array.from(new Set(products.map((product) => product.color)));

  const filteredProducts = useMemo(() => {
    const matched = products.filter((product) =>
      (category === "الكل" || product.category === category) &&
      product.price <= maxPrice &&
      (!size || product.sizes.includes(size)) &&
      (!color || product.color === color),
    );
    if (sort === "price-asc") matched.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") matched.sort((a, b) => b.price - a.price);
    if (sort === "newest") matched.reverse();
    return matched;
  }, [category, color, maxPrice, products, size, sort]);

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const visibleProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);
  const changeCategory = (value: string) => { setCategory(value); setPage(1); };
  const clearFilters = () => { setCategory("الكل"); setSize(""); setColor(""); setMaxPrice(5000); setPage(1); };

  return (
    <main className="shop-page section-wrap">
      <div className="shop-intro">
        <span className="eyebrow">مَدى · المجموعة الكاملة</span>
        <h1>ارتدي ما يشبهك.</h1>
        <p>اختيارات يومية، بخامات مختارة وقصّات تدوم.</p>
      </div>
      <div className="shop-toolbar">
        <button className="filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen} type="button"><SlidersHorizontal size={16} /> التصفية <ChevronDown size={15} /></button>
        <span className="results-count">{filteredProducts.length} قطع</span>
        <label className="sort-control">ترتيب حسب
          <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
            <option value="featured">الاختيارات</option><option value="newest">الأحدث</option><option value="price-asc">السعر: الأقل</option><option value="price-desc">السعر: الأعلى</option>
          </select>
        </label>
      </div>
      <div className={`shop-layout ${filtersOpen ? "filters-visible" : ""}`}>
        <aside className="shop-filters" aria-label="خيارات التصفية">
          <div className="filter-title"><span>تصفية النتائج</span><button type="button" onClick={clearFilters}>مسح الكل</button><button className="filter-close" type="button" onClick={() => setFiltersOpen(false)} aria-label="إغلاق الفلاتر"><X size={18} /></button></div>
          <fieldset><legend>الفئة</legend>{categories.map((item) => <label className="filter-option" key={item}><input type="radio" name="category" checked={category === item} onChange={() => changeCategory(item)} /><span>{item}</span></label>)}</fieldset>
          <fieldset><legend>المقاس</legend><div className="size-options"><button type="button" className={!size ? "size-active" : ""} onClick={() => { setSize(""); setPage(1); }}>الكل</button>{sizes.map((item) => <button type="button" className={size === item ? "size-active" : ""} key={item} onClick={() => { setSize(size === item ? "" : item); setPage(1); }}>{item}</button>)}</div></fieldset>
          <fieldset><legend>اللون</legend><div className="color-filter-options"><button type="button" className={!color ? "color-filter-active" : ""} onClick={() => { setColor(""); setPage(1); }}>الكل</button>{colors.map((item) => <button type="button" key={item} className={color === item ? "color-filter-active" : ""} onClick={() => { setColor(color === item ? "" : item); setPage(1); }}><i style={{ backgroundColor: item === "أسود" ? "#242421" : item === "كونياك" ? "#9a6847" : item === "فحمي" ? "#55534f" : "#d8d2c6" }} />{item}</button>)}</div></fieldset>
          <fieldset><legend>السعر الأقصى</legend><div className="price-slider"><input type="range" min="500" max="5000" step="250" value={maxPrice} onChange={(event) => { setMaxPrice(Number(event.target.value)); setPage(1); }} aria-label="السعر الأقصى" /><span>حتى {new Intl.NumberFormat("ar-EG").format(maxPrice)} ج.م</span></div></fieldset>
        </aside>
        <div className="shop-results">
          {visibleProducts.length ? <div className="product-grid">{visibleProducts.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 2} />)}</div> : <div className="empty-results"><p>لا توجد قطع تطابق اختياراتك.</p><button className="button button-dark" onClick={clearFilters} type="button">مسح الفلاتر</button></div>}
          {pageCount > 1 && <nav className="pagination" aria-label="صفحات المنتجات">{Array.from({ length: pageCount }, (_, index) => <button key={index + 1} type="button" className={page === index + 1 ? "page-active" : ""} onClick={() => { setPage(index + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}>{index + 1}</button>)}</nav>}
        </div>
      </div>
      <div className={`mobile-filter-overlay ${filtersOpen ? "overlay-visible" : ""}`} onClick={() => setFiltersOpen(false)} aria-hidden="true" />
    </main>
  );
}