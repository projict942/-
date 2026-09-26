import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/product-details";
import { getStoreProducts } from "@/lib/storefront-data";

type ProductPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const products = await getStoreProducts();
  const product = products.find((item) => item.slug === slug);
  return product ? { title: product.name, description: `${product.name} من مجموعة مَدى. تصميم معاصر بخامات مختارة.` } : {};
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const products = await getStoreProducts();
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  return <ProductDetails key={product.id} product={product} related={products.filter((item) => item.id !== product.id).slice(0, 4)} />;
}