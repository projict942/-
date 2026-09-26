import type { Metadata } from "next";
import { ShopBrowser } from "@/components/shop-browser";
import { getStoreProducts } from "@/lib/storefront-data";

export const metadata: Metadata = { title: "تسوّقي المجموعة", description: "اكتشفي قطع مَدى اليومية للنساء والرجال والإكسسوارات." };

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const products = await getStoreProducts();
  return <ShopBrowser initialCategory={category ?? "الكل"} products={products} />;
}