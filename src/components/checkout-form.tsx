"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, Check, LockKeyhole } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/products";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const addressSchema = z.object({
  full_name: z.string().trim().min(2, "أدخلي الاسم كاملاً"),
  phone: z.string().regex(/^(\+?20|0)?1[0125][0-9]{8}$/, "أدخلي رقم هاتف مصرياً صالحاً"),
  city: z.string().trim().min(2, "أدخلي المحافظة"),
  street: z.string().trim().min(6, "أدخلي عنواناً تفصيلياً"),
  notes: z.string().optional(),
});
type AddressValues = z.infer<typeof addressSchema>;

export function CheckoutForm() {
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = subtotal >= 3500 ? 0 : 90;
  const { register, handleSubmit, trigger, getValues, formState: { errors, isSubmitting } } = useForm<AddressValues>({ resolver: zodResolver(addressSchema) });

  const continueToPayment = async () => {
    const valid = await trigger(["full_name", "phone", "city", "street"]);
    if (valid) setStep(2);
  };

  const placeOrder = handleSubmit(async (address) => {
    setMessage("");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setMessage("إعداد Supabase غير مكتمل. أضيفي مفاتيح المشروع لتفعيل إنشاء الطلبات.");
      return;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setMessage("سجّلي الدخول أولاً، وسيبقى عنوانك محفوظاً في هذه الصفحة.");
      return;
    }
    const { data, error } = await supabase.rpc("create_order", {
      p_address: { ...address, country: "مصر" },
      p_items: items.map(({ product, size, quantity }) => ({ slug: product.slug, size, color: product.color, quantity })),
    });
    if (error) {
      setMessage("تعذّر تسجيل الطلب. تحققي من توفر القطع ثم حاولي مرة أخرى.");
      return;
    }
    setOrderId(data);
    clearCart();
  });

  if (orderId) return <main className="checkout-page section-wrap checkout-success"><span className="success-mark"><Check size={27} /></span><span className="eyebrow">وصلنا طلبك</span><h1>شكراً لاختيارك مَدى.</h1><p>رقم طلبك <strong>{orderId.slice(0, 8).toUpperCase()}</strong>. سنتواصل معك لتأكيد التوصيل والدفع عند الاستلام.</p><Link className="button button-dark" href="/account">متابعة إلى حسابي</Link></main>;
  if (!items.length) return <main className="checkout-page section-wrap checkout-empty"><span className="eyebrow">إتمام الطلب</span><h1>حقيبتك فارغة.</h1><Link className="button button-dark" href="/shop">اكتشفي المجموعة</Link></main>;

  return (
    <main className="checkout-page section-wrap">
      <div className="checkout-title"><Link href="/cart" aria-label="العودة إلى الحقيبة"><ArrowRight size={19} /></Link><div><span className="eyebrow">خطوة أخيرة</span><h1>إتمام الطلب</h1></div></div>
      <div className="checkout-steps"><span className={step === 1 ? "step-current" : "step-done"}><i>{step > 1 ? <Check size={12} /> : "١"}</i> عنوان التوصيل</span><span className="step-line" /><span className={step === 2 ? "step-current" : ""}><i>٢</i> المراجعة والتأكيد</span></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={placeOrder} noValidate>
          {step === 1 ? <>
            <div className="checkout-section-title"><span>01</span><h2>عنوان التوصيل</h2></div>
            <label>الاسم الكامل<input autoComplete="name" {...register("full_name")} aria-invalid={Boolean(errors.full_name)} />{errors.full_name && <small>{errors.full_name.message}</small>}</label>
            <label>رقم الهاتف<input type="tel" autoComplete="tel" dir="ltr" placeholder="01xxxxxxxxx" {...register("phone")} aria-invalid={Boolean(errors.phone)} />{errors.phone && <small>{errors.phone.message}</small>}</label>
            <label>المحافظة<input autoComplete="address-level1" {...register("city")} aria-invalid={Boolean(errors.city)} />{errors.city && <small>{errors.city.message}</small>}</label>
            <label>العنوان بالتفصيل<input autoComplete="street-address" {...register("street")} aria-invalid={Boolean(errors.street)} />{errors.street && <small>{errors.street.message}</small>}</label>
            <label>ملاحظات للمندوب <span className="optional-label">اختياري</span><textarea rows={3} {...register("notes")} /></label>
            <button className="button button-dark checkout-continue" type="button" onClick={continueToPayment}>متابعة <span>الدفع عند الاستلام</span></button>
          </> : <>
            <div className="checkout-section-title"><span>02</span><h2>راجعي طلبك</h2></div>
            <div className="address-review"><button type="button" onClick={() => setStep(1)}>تعديل</button><strong>{getValues("full_name")}</strong><span>{getValues("phone")}</span><span>{getValues("street")}, {getValues("city")}</span></div>
            <div className="payment-choice"><span className="payment-radio" /><span><strong>الدفع عند الاستلام</strong><small>نقداً عند وصول طلبك</small></span><span>متاح</span></div>
            <div className="payment-unavailable"><LockKeyhole size={15} /> الدفع بالبطاقة سيتاح قريباً</div>
            <p className="checkout-legal">بتأكيد الطلب، توافقين على شروط التوصيل والاستبدال.</p>
            {message && <p className="form-message" role="status">{message}{message.startsWith("سجّلي") && <> <Link href="/auth">تسجيل الدخول</Link></>}</p>}
            <button className="button button-dark checkout-continue" type="submit" disabled={isSubmitting}>{isSubmitting ? "جارٍ تسجيل الطلب…" : "تأكيد الطلب"}<span>{formatPrice(subtotal + shipping)}</span></button>
          </>}
        </form>
        <aside className="checkout-summary"><h2>طلبك</h2>{items.map((item) => <div className="checkout-summary-item" key={`${item.product.id}-${item.size}`}><span>{item.product.name} × {item.quantity}<small>المقاس {item.size}</small></span><span>{formatPrice(item.product.price * item.quantity)}</span></div>)}<div className="checkout-summary-row"><span>التوصيل</span><span>{shipping ? formatPrice(shipping) : "مجاناً"}</span></div><div className="checkout-summary-total"><span>الإجمالي</span><strong>{formatPrice(subtotal + shipping)}</strong></div></aside>
      </div>
    </main>
  );
}