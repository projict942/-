import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin-dashboard";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "لوحة الإدارة" };

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <main className="admin-page section-wrap"><h1>لوحة مَدى</h1><p>أضيفي إعدادات Supabase لتفعيل الإدارة.</p><Link href="/auth">تسجيل الدخول</Link></main>;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const isAdminEmail = user.email?.toLowerCase() === "essdev942@gmail.com";
  const isAdminRole = user.app_metadata?.role === "admin";

  if (!isAdminRole && !isAdminEmail) {
    return <main className="admin-page section-wrap"><span className="eyebrow">٤٠٣ · غير مصرح</span><h1>هذه المساحة لفريق مَدى.</h1><p>يُدار الوصول من app_metadata في Supabase.</p><Link href="/account">العودة إلى حسابي</Link></main>;
  }

  return <AdminDashboard />;
}