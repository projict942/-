# مَدى

متجر أزياء عربي مبني بـ Next.js App Router وTypeScript وTailwind CSS. الواجهة تعمل ببيانات عرض محلية حتى إعداد Supabase، ثم تستخدم قاعدة البيانات للكتالوج والطلبات والحسابات ولوحة الإدارة.

## التشغيل

```powershell
npm install
npm run dev
```

افتح `http://localhost:3000`.

## إعداد Supabase

1. أنشئ مشروعاً في Supabase.
2. من SQL Editor نفّذ `supabase/schema.sql` أولاً، ثم `supabase/seed.sql`. الملف الأول ينشئ الجداول وسياسات RLS وStorage ودوال الطلبات والنشرة.
3. من Project Settings > API انسخ Project URL و`anon`/publishable key.
4. محلياً انسخ `.env.example` إلى `.env.local` وضع القيم الحقيقية في `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_ANON_KEY`. اترك `NEXT_PUBLIC_SITE_URL` على `http://localhost:3000` أثناء التطوير.
5. من Authentication > URL Configuration اضبط Site URL على رابط الموقع المنشور، وأضف روابط المعاينة والمحلي إلى Redirect URLs عند الحاجة.
6. أضف `role: "admin"` إلى `app_metadata` للمستخدم الإداري من لوحة Supabase. لا تستخدم `user_metadata` لهذا الدور.

لا يُستخدم مفتاح `service_role` في المتصفح. تُحسب أسعار الطلبات وتُخصم الكمية ذرياً داخل `create_order` في قاعدة البيانات. عند غياب Supabase تعمل صفحات العرض والسلة محلياً، بينما يوضح الحساب والاشتراك والدفع أن الإعداد غير مكتمل.

## النشر على GitHub وVercel

1. ارفع المشروع إلى مستودع GitHub، ثم من Vercel اختر Add New > Project واستورد المستودع. سيكتشف Vercel إعداد Next.js تلقائياً.
2. في Vercel > Project Settings > Environment Variables أضف `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_ANON_KEY` و`NEXT_PUBLIC_SITE_URL` لبيئات Production وPreview وDevelopment. اجعل قيمة `NEXT_PUBLIC_SITE_URL` رابط موقعك المنشور، ثم أعد النشر.
3. حدّث Site URL وRedirect URLs في إعدادات Supabase إلى نطاق Vercel الفعلي.

لا ترفع `.env.local` أو كلمة مرور قاعدة البيانات أو مفتاح `service_role` إلى GitHub. `.env.example` قالب آمن بلا بيانات حقيقية.

## المسارات

- `/` الصفحة الرئيسية والمجموعات والنشرة البريدية.
- `/shop` تصفية حسب الفئة والمقاس واللون والسعر، مع الترتيب وترقيم الصفحات.
- `/products/[slug]` تفاصيل المنتج واختيار المقاس والتكبير.
- `/cart` و`/checkout` حقيبة محفوظة محلياً وطلب من خطوتين.
- `/auth` و`/account` حساب Supabase والطلبات.
- `/admin` إدارة المنتجات والطلبات للمستخدمين ذوي دور الإدارة.

الدفع المتاح حالياً هو الدفع عند الاستلام. تكامل Paymob/Stripe يحتاج مفاتيح المشروع وإعداد Webhook للتحقق من الدفع قبل اعتماد أي دفعة إلكترونية.

## التحقق

```powershell
npm run lint
npx tsc --noEmit
npm run build
```
