"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, ImagePlus, LayoutGrid, PackagePlus, Pencil, ShoppingBag, Sparkles, Tag, Trash2, X } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatPrice } from "@/lib/products";

type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  sizes: string[];
  colors: string[];
  category_id: string | null;
  is_featured: boolean;
};

type AdminOrder = {
  id: string;
  status: string;
  total: number;
  created_at: string;
};

type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
};

export function AdminDashboard() {
  const [tab, setTab] = useState<"overview" | "products" | "orders" | "categories">("overview");
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const supabase = createSupabaseBrowserClient();

  const categoryLookup = useMemo(
    () => Object.fromEntries(categories.map((category) => [category.id, category.name])),
    [categories],
  );

  useEffect(() => {
    if (!supabase) return;

    Promise.all([
      supabase.from("categories").select("id, name, slug, image_url, sort_order").order("sort_order", { ascending: true }),
      supabase.from("products").select("id, name, slug, description, price, stock, images, sizes, colors, category_id, is_featured").order("created_at", { ascending: false }),
      supabase.from("orders").select("id, status, total, created_at").order("created_at", { ascending: false }).limit(50),
    ]).then(([categoryResult, productResult, orderResult]) => {
      if (categoryResult.data) setCategories(categoryResult.data as AdminCategory[]);
      if (productResult.data) setProducts(productResult.data as AdminProduct[]);
      if (orderResult.data) setOrders(orderResult.data as AdminOrder[]);
      setLoading(false);
    });
  }, [supabase]);

  const getCategoryName = (categoryId: string | null) => categoryLookup[categoryId ?? ""] ?? "غير مصنّفة";

  const createProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;

    const formElement = event.currentTarget;
    setSaving(true);
    setMessage("");
    const form = new FormData(formElement);

    const name = String(form.get("name") ?? "").trim();
    const slug = String(form.get("slug") ?? "").trim();
    const categoryId = String(form.get("category") ?? "");
    const price = Number(form.get("price"));
    const stock = Number(form.get("stock"));
    const sizes = String(form.get("sizes") ?? "").split(",").map((size) => size.trim()).filter(Boolean);
    const colors = String(form.get("colors") ?? "").split(",").map((color) => color.trim()).filter(Boolean);
    const image = form.get("image");
    let imageUrl = String(form.get("image_url") ?? "").trim() || editingProduct?.images[0] || "";

    if (image instanceof File && image.size > 0) {
      const extension = image.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("product-images").upload(path, image, { contentType: image.type, upsert: false });
      if (uploadError) {
        setMessage("تعذّر رفع الصورة. تحققي من إعدادات Storage.");
        setSaving(false);
        return;
      }
      imageUrl = supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }

    const values = {
      slug,
      name,
      description: String(form.get("description") ?? ""),
      price,
      stock,
      sizes,
      colors,
      images: imageUrl ? [imageUrl] : [],
      category_id: categoryId || null,
      is_featured: form.get("featured") === "on",
    };

    const query = editingProduct
      ? supabase.from("products").update(values).eq("id", editingProduct.id)
      : supabase.from("products").insert(values);

    const { data, error } = await query.select("id, name, slug, description, price, stock, images, sizes, colors, category_id, is_featured").single();

    if (error) {
      setMessage("لم يُحفظ المنتج. تأكدي منSlug و البيانات المطلوبة.");
    } else {
      setMessage(editingProduct ? "تم تحديث المنتج." : "تمت إضافة المنتج.");
      setProducts((current) =>
        editingProduct
          ? current.map((product) => (product.id === editingProduct.id ? (data as AdminProduct) : product))
          : [data as AdminProduct, ...current],
      );
      setEditingProduct(null);
      formElement.reset();
    }

    setSaving(false);
  };

  const deleteProduct = async (productId: string) => {
    if (!supabase || !window.confirm("هل تريدين حذف هذا المنتج؟")) return;
    const { error } = await supabase.from("products").delete().eq("id", productId);

    if (error) setMessage("تعذّر حذف المنتج.");
    else setProducts((current) => current.filter((product) => product.id !== productId));
  };

  const updateOrder = async (orderId: string, status: string) => {
    if (!supabase) return;
    const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);

    if (error) setMessage("تعذّر تحديث حالة الطلب.");
    else setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, status } : order)));
  };

  const saveCategory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;

    const form = new FormData(event.currentTarget);
    const name = String(form.get("category_name") ?? "").trim();
    const slug = String(form.get("category_slug") ?? "").trim();

    if (!name || !slug) {
      setMessage("اسم الفئة ورابطها مطلوبان.");
      return;
    }

    const values = { name, slug, image_url: String(form.get("category_image") ?? "") || null, sort_order: categories.length };

    if (editingCategory) {
      const { error } = await supabase.from("categories").update(values).eq("id", editingCategory.id);
      if (error) setMessage("تعذّر تحديث الفئة.");
      else {
        setCategories((current) => current.map((item) => (item.id === editingCategory.id ? { ...item, ...values } : item)));
        setEditingCategory(null);
        setMessage("تم تحديث الفئة.");
      }
    } else {
      const { data, error } = await supabase.from("categories").insert(values).select("id, name, slug, image_url, sort_order").single();
      if (error) setMessage("تعذّر إنشاء الفئة.");
      else {
        setCategories((current) => [data as AdminCategory, ...current]);
        setMessage("تمت إضافة الفئة.");
      }
    }

    event.currentTarget.reset();
  };

  const deleteCategory = async (categoryId: string) => {
    if (!supabase || !window.confirm("هل تريدين حذف هذه الفئة؟")) return;

    const { error } = await supabase.from("categories").delete().eq("id", categoryId);
    if (error) setMessage("تعذّر حذف الفئة. قد تكون مرتبطة بمنتجات.");
    else {
      setCategories((current) => current.filter((category) => category.id !== categoryId));
      setMessage("تم حذف الفئة.");
    }
  };

  const overviewStats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const lowStock = products.filter((product) => product.stock <= 5).length;
    const featured = products.filter((product) => product.is_featured).length;

    return [
      { label: "إجمالي المنتجات", value: String(products.length), icon: PackagePlus },
      { label: "منتجات مميزة", value: String(featured), icon: Sparkles },
      { label: "قيمة الطلبات", value: formatPrice(totalRevenue), icon: BarChart3 },
      { label: "قيد الانتظار", value: String(orders.filter((order) => order.status === "pending").length), icon: ShoppingBag },
      { label: "منخفض المخزون", value: String(lowStock), icon: Tag },
      { label: "الفئات", value: String(categories.length), icon: LayoutGrid },
    ];
  }, [categories.length, orders, products]);

  return (
    <main className="admin-page section-wrap">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">مساحة فريق مَدى</span>
          <h1>لوحة الإدارة</h1>
        </div>
        <span className="admin-live"><i /> متصل</span>
      </div>

      <div className="admin-stats">
        {overviewStats.map(({ label, value, icon: Icon }) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
            <Icon size={15} style={{ opacity: 0.6 }} />
          </div>
        ))}
      </div>

      <div className="admin-tabs" role="tablist">
        <button role="tab" aria-selected={tab === "overview"} className={tab === "overview" ? "admin-tab-active" : ""} onClick={() => setTab("overview")} type="button">نظرة عامة</button>
        <button role="tab" aria-selected={tab === "products"} className={tab === "products" ? "admin-tab-active" : ""} onClick={() => setTab("products")} type="button">المنتجات</button>
        <button role="tab" aria-selected={tab === "orders"} className={tab === "orders" ? "admin-tab-active" : ""} onClick={() => setTab("orders")} type="button">الطلبات</button>
        <button role="tab" aria-selected={tab === "categories"} className={tab === "categories" ? "admin-tab-active" : ""} onClick={() => setTab("categories")} type="button">الفئات</button>
      </div>

      {message && <p className="form-message" role="status">{message}</p>}

      {tab === "overview" && (
        <div className="admin-overview-grid">
          <section className="admin-table-wrap">
            <h2>أحدث الطلبات</h2>
            {loading ? <p>جارٍ التحميل…</p> : orders.slice(0, 4).map((order) => (
              <article key={order.id} className="admin-order-row">
                <div>
                  <strong>#{order.id.slice(0, 6).toUpperCase()}</strong>
                  <span>{new Date(order.created_at).toLocaleDateString("ar-EG", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
                <span>{formatPrice(Number(order.total))}</span>
                <span className={`admin-order-status ${order.status}`}>{order.status}</span>
              </article>
            ))}
          </section>

          <section className="admin-table-wrap">
            <h2>منتجات تحتاج متابعة</h2>
            {products.filter((product) => product.stock <= 5).length ? products.filter((product) => product.stock <= 5).slice(0, 4).map((product) => (
              <article className="admin-product-row" key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <span>{product.slug}</span>
                </div>
                <span>{formatPrice(Number(product.price))}</span>
                <span>{product.stock} متاح</span>
              </article>
            )) : <p>لا توجد منتجات في حالة مخزون منخفض.</p>}
          </section>
        </div>
      )}

      {tab === "products" && (
        <div className="admin-content">
          <section className="admin-table-wrap">
            <h2>الكتالوج <span>{products.length}</span></h2>
            {loading ? <p>جارٍ تحميل المنتجات…</p> : products.map((product) => (
              <article className="admin-product-row" key={product.id}>
                <div>
                  <strong>{product.name}</strong>
                  <span>/{product.slug}</span>
                </div>
                <span>{getCategoryName(product.category_id)}</span>
                <span>{formatPrice(Number(product.price))}</span>
                <span>{product.stock} متاح</span>
                <button type="button" onClick={() => setEditingProduct(product)} aria-label={`تعديل ${product.name}`}><Pencil size={15} /></button>
                <button type="button" onClick={() => deleteProduct(product.id)} aria-label={`حذف ${product.name}`}><Trash2 size={16} /></button>
              </article>
            ))}
          </section>

          <form className="admin-product-form" key={editingProduct?.id ?? "new-product"} onSubmit={createProduct}>
            <div className="admin-form-title">
              {editingProduct ? <Pencil size={17} /> : <PackagePlus size={17} />}
              <h2>{editingProduct ? "تعديل المنتج" : "إضافة منتج"}</h2>
              {editingProduct && (
                <button type="button" onClick={() => setEditingProduct(null)} aria-label="إلغاء التعديل"><X size={15} /></button>
              )}
            </div>

            <label>اسم المنتج<input name="name" defaultValue={editingProduct?.name} required /></label>
            <label>الرابط المختصر<input name="slug" pattern="[a-z0-9-]+" defaultValue={editingProduct?.slug} required /></label>
            <label>الوصف<textarea name="description" rows={2} defaultValue={editingProduct?.description} /></label>
            <div className="admin-form-pair">
              <label>السعر<input name="price" type="number" min="0" defaultValue={editingProduct?.price ?? 0} required /></label>
              <label>المخزون<input name="stock" type="number" min="0" defaultValue={editingProduct?.stock ?? 0} required /></label>
            </div>

            <label>
              الفئة
              <select name="category" defaultValue={editingProduct?.category_id ?? categories[0]?.id ?? ""}>
                {categories.length ? categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                )) : (
                  <>
                    <option value="">بدون فئة</option>
                    <option value="women">نساء</option>
                    <option value="men">رجال</option>
                    <option value="accessories">إكسسوارات</option>
                  </>
                )}
              </select>
            </label>

            <label>المقاسات <span>افصلي بينها بفاصلة</span><input name="sizes" defaultValue={editingProduct?.sizes.join(", ") ?? "S, M, L"} required /></label>
            <label>الألوان<input name="colors" defaultValue={editingProduct?.colors.join(", ") ?? "أسود"} required /></label>
            <label>رابط الصورة<input name="image_url" type="url" defaultValue={editingProduct?.images[0]} placeholder="https://…" /></label>
            <label className="image-upload"><ImagePlus size={16} /><span>أو ارفعي صورة إلى Supabase Storage</span><input name="image" type="file" accept="image/*" /></label>
            <label className="admin-checkbox"><input name="featured" type="checkbox" defaultChecked={editingProduct?.is_featured ?? false} /> تمييز المنتج في الصفحة الرئيسية</label>
            <button type="submit" className="button button-dark" disabled={saving}>{saving ? "جارٍ الحفظ…" : editingProduct ? "حفظ التعديلات" : "إضافة المنتج"}</button>
          </form>
        </div>
      )}

      {tab === "orders" && (
        <div className="admin-orders">
          <section className="admin-table-wrap">
            <h2>الطلبات</h2>
            {loading ? <p>جارٍ تحميل الطلبات…</p> : orders.map((order) => (
              <article className="admin-order-row" key={order.id}>
                <div>
                  <strong>#{order.id.slice(0, 6).toUpperCase()}</strong>
                  <span>{new Date(order.created_at).toLocaleDateString("ar-EG", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
                <span>{formatPrice(Number(order.total))}</span>
                <span className={`admin-order-status ${order.status}`}>{order.status}</span>
                <select value={order.status} onChange={(event) => updateOrder(order.id, event.target.value)}>
                  <option value="pending">قيد الانتظار</option>
                  <option value="confirmed">مؤكدة</option>
                  <option value="shipped">تم الشحن</option>
                  <option value="delivered">تم التوصيل</option>
                  <option value="cancelled">ملغاة</option>
                </select>
              </article>
            ))}
          </section>
        </div>
      )}

      {tab === "categories" && (
        <div className="admin-content">
          <section className="admin-table-wrap">
            <h2>الفئات</h2>
            {categories.length ? categories.map((category) => (
              <article key={category.id} className="admin-product-row">
                <div>
                  <strong>{category.name}</strong>
                  <span>/{category.slug}</span>
                </div>
                <span>{category.image_url ? "صورة" : "بدون صورة"}</span>
                <button type="button" onClick={() => setEditingCategory(category)} aria-label={`تعديل ${category.name}`}><Pencil size={15} /></button>
                <button type="button" onClick={() => deleteCategory(category.id)} aria-label={`حذف ${category.name}`}><Trash2 size={16} /></button>
              </article>
            )) : <p>لا توجد فئات حتى الآن.</p>}
          </section>

          <form className="admin-product-form" onSubmit={saveCategory}>
            <div className="admin-form-title">
              {editingCategory ? <Pencil size={17} /> : <Tag size={17} />}
              <h2>{editingCategory ? "تعديل الفئة" : "إضافة فئة"}</h2>
              {editingCategory && (
                <button type="button" onClick={() => setEditingCategory(null)} aria-label="إلغاء تعديل الفئة"><X size={15} /></button>
              )}
            </div>

            <label>اسم الفئة<input name="category_name" defaultValue={editingCategory?.name} required /></label>
            <label>الرابط المختصر<input name="category_slug" defaultValue={editingCategory?.slug} required /></label>
            <label>رابط صورة الفئة<input name="category_image" type="url" defaultValue={editingCategory?.image_url ?? ""} placeholder="https://…" /></label>
            <button type="submit" className="button button-dark">{editingCategory ? "حفظ الفئة" : "إضافة الفئة"}</button>
          </form>
        </div>
      )}
    </main>
  );
}
