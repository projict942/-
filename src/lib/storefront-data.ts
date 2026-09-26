import { createSupabaseServerClient } from "@/lib/supabase/server";
import { products as fallbackProducts, type Product } from "@/lib/products";

export async function getStoreProducts(): Promise<Product[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackProducts;

  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, price, compare_at_price, images, sizes, colors, stock, is_featured, categories(name)")
    .gt("stock", 0)
    .order("created_at", { ascending: false });

  if (error) return fallbackProducts;

  return data.map((row) => {
    const categoryRecord = Array.isArray(row.categories) ? row.categories[0] : row.categories;
    const categoryName = categoryRecord?.name;
    const category: Product["category"] = categoryName === "رجال" || categoryName === "إكسسوارات" ? categoryName : "نساء";
    const fallback = fallbackProducts.find((product) => product.slug === row.slug);
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      category,
      price: Number(row.price),
      oldPrice: row.compare_at_price ? Number(row.compare_at_price) : undefined,
      image: row.images?.[0] ?? fallback?.image ?? "",
      gallery: row.images?.length ? row.images : fallback?.gallery,
      imageAlt: row.name,
      badge: row.is_featured ? "اختيار مَدى" : undefined,
      sizes: row.sizes ?? [],
      color: row.colors?.[0] ?? "",
    };
  });
}