"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft, Check } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const newsletterSchema = z.object({ email: z.string().email("أدخلي بريداً إلكترونياً صالحاً") });
type NewsletterValues = z.infer<typeof newsletterSchema>;

export function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const { register, handleSubmit, formState: { errors } } = useForm<NewsletterValues>({ resolver: zodResolver(newsletterSchema) });
  const onSubmit = handleSubmit(async ({ email }) => {
    setMessage("");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setMessage("الاشتراك سيتاح بعد إعداد الاتصال.");
      return;
    }
    const { error } = await supabase.rpc("subscribe_newsletter", { p_email: email });
    if (error) setMessage("تعذّر إتمام الاشتراك. حاولي مرة أخرى.");
    else setSubmitted(true);
  });
  return (
    <form className="newsletter-form" onSubmit={onSubmit} noValidate>
      <label className="sr-only" htmlFor="newsletter-email">البريد الإلكتروني</label>
      <input id="newsletter-email" type="email" placeholder="بريدك الإلكتروني" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "newsletter-error" : undefined} {...register("email")} />
      <button type="submit" aria-label="الاشتراك في النشرة">{submitted ? <Check size={18} /> : <ArrowLeft size={18} />}</button>
      {errors.email && <span className="form-error" id="newsletter-error">{errors.email.message}</span>}
      {(submitted || message) && <span className={submitted ? "form-success" : "form-error"} role="status">{submitted ? "وصلنا بريدك، شكراً لكِ." : message}</span>}
    </form>
  );
}