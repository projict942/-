"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const authSchema = z.object({
  fullName: z.string().trim().min(2, "اكتبي اسمك كاملاً").optional(),
  email: z.string().email("أدخلي بريداً إلكترونياً صالحاً"),
  password: z.string().min(8, "كلمة المرور ٨ أحرف على الأقل"),
});
type AuthValues = z.infer<typeof authSchema>;

export function AuthForm() {
  const router = useRouter();
  const [registerMode, setRegisterMode] = useState(false);
  const [message, setMessage] = useState("");
  const supabase = createSupabaseBrowserClient();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AuthValues>({ resolver: zodResolver(authSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setMessage("");
    if (!supabase) {
      setMessage("إعداد Supabase غير مكتمل. أضيفي مفاتيح المشروع إلى ملف البيئة ثم أعيدي التحميل.");
      return;
    }
    if (registerMode) {
      const { error } = await supabase.auth.signUp({ email: values.email, password: values.password, options: { data: { full_name: values.fullName } } });
      setMessage(error?.message ?? "تحققي من بريدك الإلكتروني لتأكيد الحساب.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: values.email, password: values.password });
      if (error) setMessage("تعذّر تسجيل الدخول. تحققي من البريد وكلمة المرور.");
      else router.push("/account");
    }
  });

  return (
    <section className="auth-panel">
      <Link className="wordmark auth-wordmark" href="/">مَدى<span>®</span></Link>
      <span className="eyebrow">مساحتك الخاصة</span>
      <h1>{registerMode ? "أهلاً بكِ في مَدى." : "عودتكِ تسعدنا."}</h1>
      <p className="auth-caption">{registerMode ? "أنشئي حساباً لتتابعي طلباتك وتحفظي اختياراتك." : "سجّلي الدخول لتتابعي طلباتك واختياراتك."}</p>
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        {registerMode && <label>الاسم الكامل<input autoComplete="name" aria-invalid={Boolean(errors.fullName)} {...register("fullName")} />{errors.fullName && <small>{errors.fullName.message}</small>}</label>}
        <label>البريد الإلكتروني<input type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} />{errors.email && <small>{errors.email.message}</small>}</label>
        <label>كلمة المرور<input type="password" autoComplete={registerMode ? "new-password" : "current-password"} aria-invalid={Boolean(errors.password)} {...register("password")} />{errors.password && <small>{errors.password.message}</small>}</label>
        {message && <p className="form-message" role="status">{message}</p>}
        <button className="button button-dark auth-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "لحظة من فضلك…" : registerMode ? "إنشاء الحساب" : "تسجيل الدخول"}</button>
      </form>
      <p className="auth-switch">{registerMode ? "لديكِ حساب بالفعل؟" : "جديدة على مَدى؟"}<button type="button" onClick={() => { setRegisterMode(!registerMode); setMessage(""); }}>{registerMode ? "سجّلي الدخول" : "أنشئي حساباً"}</button></p>
    </section>
  );
}