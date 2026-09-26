export type Product = {
  id: string;
  slug: string;
  name: string;
  category: "نساء" | "رجال" | "إكسسوارات";
  price: number;
  oldPrice?: number;
  image: string;
  gallery?: string[];
  imageAlt: string;
  badge?: string;
  sizes: string[];
  color: string;
};

export const products: Product[] = [
  { id: "10000000-0000-4000-8000-000000000001", slug: "linen-wrap-shirt", name: "قميص كتان بقصّة ملتفة", category: "نساء", price: 1890, image: "https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=85", gallery: ["https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=85", "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85"], imageAlt: "إطلالة كتان بلون عاجي بتصميم معاصر", badge: "الأكثر طلباً", sizes: ["S", "M", "L"], color: "عاجي" },
  { id: "10000000-0000-4000-8000-000000000002", slug: "sculpted-black-dress", name: "فستان أسود بخطوط منحوتة", category: "نساء", price: 3250, image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=85", gallery: ["https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=900&q=85", "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85"], imageAlt: "فستان أسود أنيق بقصّة منحوتة", sizes: ["S", "M", "L"], color: "أسود" },
  { id: "10000000-0000-4000-8000-000000000003", slug: "relaxed-cotton-shirt", name: "قميص قطن بقصّة مريحة", category: "رجال", price: 2150, image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85", gallery: ["https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=85", "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85"], imageAlt: "قميص رجالي قطني بقصّة واسعة", badge: "وصل حديثاً", sizes: ["M", "L", "XL"], color: "أبيض طباشيري" },
  { id: "10000000-0000-4000-8000-000000000004", slug: "soft-structure-blazer", name: "جاكيت بقصّة ناعمة", category: "نساء", price: 3890, image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85", gallery: ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85", "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=900&q=85"], imageAlt: "جاكيت نسائي بخامة ناعمة وقصّة متوازنة", sizes: ["S", "M", "L"], color: "رمادي حجري" },
  { id: "10000000-0000-4000-8000-000000000005", slug: "everyday-leather-bag", name: "حقيبة جلد يومية", category: "إكسسوارات", price: 2790, oldPrice: 3290, image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85", gallery: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85", "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85"], imageAlt: "حقيبة جلد بنية بتصميم يومي أنيق", badge: "خصم ١٥٪", sizes: ["قياس موحد"], color: "كونياك" },
  { id: "10000000-0000-4000-8000-000000000006", slug: "wide-leg-trousers", name: "بنطال واسع من مزيج الصوف", category: "رجال", price: 2490, image: "https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=900&q=85", gallery: ["https://images.unsplash.com/photo-1517438476312-10d79c077509?auto=format&fit=crop&w=900&q=85", "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=85"], imageAlt: "بنطال واسع بقصّة كلاسيكية", sizes: ["M", "L", "XL"], color: "فحمي" },
  { id: "10000000-0000-4000-8000-000000000007", slug: "draped-midi-skirt", name: "تنورة ميدي بانسياب هادئ", category: "نساء", price: 2290, image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=900&q=85", gallery: ["https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=900&q=85", "https://images.unsplash.com/photo-1577900232427-18219b9166a0?auto=format&fit=crop&w=900&q=85"], imageAlt: "تنورة ميدي بانسيابية بلون محايد", sizes: ["S", "M", "L"], color: "أسود" },
  { id: "10000000-0000-4000-8000-000000000008", slug: "minimal-leather-belt", name: "حزام جلد بخط نظيف", category: "إكسسوارات", price: 990, image: "https://images.unsplash.com/photo-1624222247344-550fb8c828c3?auto=format&fit=crop&w=900&q=85", gallery: ["https://images.unsplash.com/photo-1624222247344-550fb8c828c3?auto=format&fit=crop&w=900&q=85", "https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?auto=format&fit=crop&w=900&q=85"], imageAlt: "حزام جلد أسود بإبزيم معدني بسيط", sizes: ["S", "M", "L"], color: "أسود" },
];

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP", maximumFractionDigits: 0 }).format(price);