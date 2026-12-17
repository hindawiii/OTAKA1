# OTAKA — مجتمع الأنمي والتعلّم والألعاب

منصة مجتمع تفاعلية لمحبي الأنمي والمانجا واللغات والألعاب الجماعية، مبنية بـ **React 19 + TypeScript + TanStack Start + Vite** ومهيأة للنشر على **Vercel** (`nodejs22.x`).

## البنية المعمارية للمشروع

```text
src/
├── routes/                  # التوجيه القائم على الملفات (/, /auth, /dashboard, /room/$id, /u/$handle)
├── components/
│   ├── anime/               # قسم الأنمي والمانجا والتوصيات والأخبار والاقتباسات
│   ├── chat/                # مركز الدردشة والمجموعات والمعاينات الآمنة
│   ├── dashboard/           # أقسام لوحة التحكم والساحة والنوافذ المنبثقة
│   ├── profile/             # الملف الشخصي العام، استوديو الغلاف، الألقاب، والأصدقاء
│   ├── pwa/                 # شاشة الترحيب (Splash) وتثبيت التطبيق
│   ├── rooms/               # الغرف التعليمية والألعاب التفاعلية
│   ├── shared/              # المكونات المشتركة (التنقل، الشعار، الأيقونات، عارض الوسائط)
│   └── styles/              # ملفات CSS المنظمة للوحة التحكم والنوافذ
├── hooks/                   # خطافات الحالة والمصادقة وقوائم المتابعة
├── integrations/supabase/   # عميل Supabase والأنواع وتخزين المعاينة (جاهز للربط السحابي)
├── lib/                     # الترجمة ثنائية اللغة (ar/en)، Gemini، معاينة الروابط، الحماية
├── styles/                  # متغيرات السمة الداكنة والفاتحة ونظام الخطوط
├── router.tsx               # تهيئة TanStack Router + React Query
├── server.ts                # نقطة دخول الخادم ورؤوس الأمان و/api/link-preview
└── start.ts                 # Middleware للطلبات ومعالجة الأخطاء
```

## التشغيل المحلي

```bash
npm install
npm run dev
```

## الفحص والبناء للإنتاج (Vercel)

```bash
npx tsc --noEmit
npm run lint
VERCEL=1 npm run build
```

## متغيرات البيئة (Environment Variables)

- `GEMINI_API_KEY`: لتفعيل الترجمة الذكية وتوصيات الأنمي ومدرب اللغات.
- `VITE_SUPABASE_URL` و`VITE_SUPABASE_PUBLISHABLE_KEY` (اختياري): لتفعيل المصادقة السحابية والمزامنة عبر Supabase.
