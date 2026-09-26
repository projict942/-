import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/products";
import { SignOutButton } from "@/components/sign-out-button";

export const metadata: Metadata = { title: "حسابي" };

export default async function AccountPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <main className="account-dashboard section-wrap"><span className="eyebrow">حسابك في مَدى</span><h1>إعداد الحساب</h1><p>أضيفي إعدادات Supabase لتفعيل تسجيل الدخول وحفظ الطلبات.</p><Link className="button button-dark" href="/auth">تسجيل الدخول</Link></main>;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const [{ data: profile }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
    supabase.from("orders").select("id, status, total, created_at").order("created_at", { ascending: false }),
  ]);

  return (
    <main className="account-dashboard section-wrap">
      <div className="account-heading"><div><span className="eyebrow">مساحتك في مَدى</span><h1>أهلاً {profile?.full_name || user.email?.split("@")[0]}.</h1></div><SignOutButton /></div>
      <div className="account-columns"><section className="account-card"><span className="eyebrow">بياناتك</span><h2>معلومات الحساب</h2><p>{user.email}</p>{profile?.phone && <p dir="ltr">{profile.phone}</p>}<Link href="/auth">تعديل بيانات الدخول</Link></section>
        <section className="account-orders"><div className="account-section-heading"><div><span className="eyebrow">مشترياتك</span><h2>الطلبات</h2></div><span>{orders?.length ?? 0} طلبات</span></div>
          {orders?.length ? orders.map((order) => <article className="order-row" key={order.id}><div><strong>طلب #{order.id.slice(0, 8).toUpperCase()}</strong><span>{new Date(order.created_at).toLocaleDateString("ar-EG")}</span></div><span className={`order-status status-${order.status}`}>{orderStatus(order.status)}</span><strong>{formatPrice(Number(order.total))}</strong></article>) : <div className="no-orders"><p>لا توجد طلبات حتى الآن.</p><Link href="/shop">اكتشفي المجموعة</Link></div>}
        </section>
      </div>
    </main>
  );
}

function orderStatus(status: string) {
  const labels: Record<string, string> = { pending: "بانتظار التأكيد", confirmed: "تم التأكيد", shipped: "في الطريق", delivered: "تم التوصيل", cancelled: "ملغي" };
  return labels[status] ?? status;
}