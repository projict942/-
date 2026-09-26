import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpLeft } from "lucide-react";
import AnimatedLogo from "@/components/animated-logo";
import { MotionReveal } from "@/components/motion-reveal";
import { NewsletterForm } from "@/components/newsletter-form";
import { ProductCard } from "@/components/product-card";
import { getStoreProducts } from "@/lib/storefront-data";

const categories = [
  { name: "النساء", href: "/shop?category=نساء", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85", alt: "أزياء نسائية معاصرة بإطلالات يومية", number: "01" },
  { name: "الرجال", href: "/shop?category=رجال", image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=1000&q=85", alt: "إطلالة رجالية بتفاصيل هادئة", number: "02" },
  { name: "الإكسسوارات", href: "/shop?category=إكسسوارات", image: "https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1000&q=85", alt: "تفاصيل إكسسوارات جلدية أنيقة", number: "03" },
];

export default async function Home() {
  const products = await getStoreProducts();
  const featured = products.filter((product) => product.badge).slice(0, 4);
  const featuredProducts = featured.length ? featured : products.slice(0, 4);
  const featuredIds = new Set(featuredProducts.map((product) => product.id));
  const newArrivals = products.filter((product) => !featuredIds.has(product.id)).slice(0, 4);

  return (
    <main id="top">
      <section className="hero" aria-labelledby="hero-title">
        <Image src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=2200&q=90" alt="إطلالة عصرية من مجموعة مَدى الجديدة" fill priority sizes="100vw" className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="eyebrow hero-eyebrow">مجموعة خريف / شتاء ٢٠٢٦</span>
          <h1 id="hero-title">أقلّ،<br />لكن أقرب إليك.</h1>
          <p>ملابس يومية، بتفاصيل تستحق أن تبقى.</p>
          <Link className="button button-light" href="/shop">اكتشفي المجموعة <ArrowLeft size={17} /></Link>
        </div>
        <span className="hero-index">القاهرة · ٣٠° ٠٢′ شمالاً</span>
        <a className="hero-scroll" href="#featured">اكتشفي مَدى <span /></a>
      </section>

      <section className="intro-section section-wrap" aria-label="عن مَدى">
        <MotionReveal className="intro-copy">
          <span className="eyebrow">ارتدي ما يشبهك</span>
          <p>قطع قليلة. اختيارات أذكى.<br />وأيام أكثر خفة.</p>
        </MotionReveal>
        <MotionReveal delay={0.12} className="intro-note">
          <span className="intro-mark">مَ</span>
          <p>نؤمن أن ما ترتدينه كل يوم، يستحق أن يُصنع بعناية. خامات طبيعية، قصّات واضحة، وتفاصيل لا تحتاج إلى لفت الانتباه.</p>
          <Link href="/shop">تعرّفي على مَدى <ArrowUpLeft size={15} /></Link>
        </MotionReveal>
      </section>

      <section className="section-wrap product-section" id="featured">
        <div className="section-heading">
          <MotionReveal><span className="eyebrow">اختيارات مَدى</span><h2>قطع تستحق مكانها.</h2></MotionReveal>
          <Link href="/shop" className="text-link">كل المنتجات <ArrowLeft size={16} /></Link>
        </div>
        <div className="product-grid">
          {featuredProducts.map((product, index) => <MotionReveal key={product.id} delay={index * 0.08}><ProductCard product={product} /></MotionReveal>)}
        </div>
      </section>

      <section className="category-section section-wrap">
        <div className="section-heading"><MotionReveal><span className="eyebrow">اختاري مسارك</span><h2>لكل يوم، مساحة.</h2></MotionReveal></div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <MotionReveal key={category.name} delay={index * 0.1} className="category-tile">
              <Link href={category.href}>
                <div className="category-image-wrap"><Image src={category.image} alt={category.alt} fill sizes="(max-width: 700px) 100vw, 33vw" /></div>
                <span className="category-number">{category.number}</span>
                <span className="category-name">{category.name}<ArrowUpLeft size={17} /></span>
              </Link>
            </MotionReveal>
          ))}
        </div>
      </section>

      <section className="new-arrivals-section">
        <div className="section-wrap">
          <div className="section-heading">
            <MotionReveal><span className="eyebrow">وصلت للتو</span><h2>أشياء جديدة،<br className="mobile-break" /> بروح مَدى.</h2></MotionReveal>
            <Link href="/shop?sort=newest" className="text-link">تسوّقي الجديد <ArrowLeft size={16} /></Link>
          </div>
          <div className="product-grid">
            {newArrivals.map((product, index) => <MotionReveal key={product.id} delay={index * 0.08}><ProductCard product={product} /></MotionReveal>)}
          </div>
        </div>
      </section>

      <section className="newsletter-section">
        <MotionReveal className="newsletter-inner">
          <span className="eyebrow">رسالة على مهل</span>
          <h2>أخبري بريدك<br />بأن ينتظر شيئاً جميلاً.</h2>
          <p>مجموعات جديدة، ملاحظات صغيرة، ومن دون ضجيج.</p>
          <NewsletterForm />
        </MotionReveal>
        <span className="newsletter-ornament" aria-hidden="true">مَدى</span>
      </section>

      <footer className="site-footer">
        <div className="footer-main section-wrap">
          <div className="footer-brand">
            <Link className="wordmark footer-wordmark" href="/">مَدى<span>®</span></Link>
            <p>اختيارات أقل.<br />حياة أكثر.</p>
          </div>
          <div className="footer-column"><span>تسوّقي</span><Link href="/shop">كل المنتجات</Link><Link href="/shop?category=نساء">نساء</Link><Link href="/shop?category=رجال">رجال</Link></div>
          <div className="footer-column"><span>مَدى</span><Link href="/account">حسابي</Link><Link href="/cart">حقيبة التسوق</Link><a href="mailto:hello@mada-studio.com">تواصلي معنا</a></div>
          <a className="back-to-top" href="#top" aria-label="العودة إلى الأعلى"><ArrowUpLeft size={19} /></a>
        </div>
        <div className="footer-bottom section-wrap">
          <div className="footer-bottom-brand-wrap">
            <a className="footer-dev-link" href="https://esslam.dev" target="_blank" rel="noreferrer" aria-label="زيارة موقع Esslam.dev">
              <AnimatedLogo />
              <span>Esslam.dev</span>
            </a>
            <span>© ٢٠٢٦ مَدى. صُنع بعناية في القاهرة.</span>
          </div>
          <div className="footer-bottom-links"><a href="#privacy">الخصوصية</a><a href="#instagram">إنستغرام</a></div>
          <span>جنيه مصري · EGP</span>
        </div>
      </footer>
    </main>
  );
}