export default function ShopLoading() {
  return (
    <main className="shop-page section-wrap" aria-busy="true" aria-label="جاري تحميل المنتجات">
      <div className="skeleton-block skeleton-kicker" />
      <div className="skeleton-block skeleton-title" />
      <div className="shop-toolbar"><div className="skeleton-block skeleton-filter" /><div className="skeleton-block skeleton-filter" /></div>
      <div className="product-grid">{Array.from({ length: 8 }, (_, index) => <div className="skeleton-product" key={index}><div className="skeleton-block skeleton-image" /><div className="skeleton-block skeleton-line" /><div className="skeleton-block skeleton-line short" /></div>)}</div>
    </main>
  );
}