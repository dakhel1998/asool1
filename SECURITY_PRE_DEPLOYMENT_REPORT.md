# SECURITY PRE DEPLOYMENT REPORT

تاريخ الفحص: 2026-07-22  
النظام: Asset

## التقنية المستخدمة

- Frontend: React + TypeScript + Vite.
- التخزين الحالي: Browser `localStorage` و `sessionStorage`.
- لا يوجد Backend/API حقيقي داخل المشروع الحالي.
- لا توجد قاعدة بيانات خادم داخل المشروع الحالي.
- تم إضافة خادم إنتاج اختياري: `server.js` باستخدام Express لتقديم `dist` برؤوس حماية وحظر الملفات الحساسة.
- تم دعم Apache عبر `.htaccess` عند النشر على XAMPP/Apache.

## نطاق الفحص

تم فحص:

- ملفات المشروع الأساسية.
- ملفات البيئة والإعدادات.
- ملفات البناء داخل `dist`.
- الاعتماديات عبر `npm audit`.
- الواجهة ومسارات React.
- التخزين المحلي والمصادقة الحالية.
- إعدادات Vite و Apache و Express.
- البحث عن مفاتيح وأسرار وبقايا قوالب خارجية قديمة.

لم يتم فحص:

- Git history، لأن المجلد الحالي ليس Git repository.
- قاعدة بيانات الإنتاج، لأنها غير موجودة داخل المشروع.
- إعدادات HTTPS/DNS/Cloudflare/Nginx الفعلية، لأنها خارج هذا المجلد.
- اختبارات متصفح كاملة بـ DevTools لأن المشروع لا يحتوي Playwright/Puppeteer.

## الثغرات المكتشفة والإصلاحات

### 1. مصادقة وصلاحيات داخل المتصفح فقط

الخطورة: حرجة  
الملفات المتأثرة:

- `src/context/AuthContext.tsx`
- `src/context/AppContext.tsx`
- صفحات النظام المحمية داخل `src/App.tsx`

الوصف:

النظام الحالي Frontend-only. المستخدمون، الأدوار، الجلسات، وسجلات النظام تُخزن داخل المتصفح. أي مستخدم لديه وصول للمتصفح يمكنه تعديل بيانات `localStorage` أو قراءة منطق الصلاحيات من JavaScript. هذا لا يصلح كنظام إنتاج لبيانات حقيقية أو حساسة.

الإصلاح المنفذ:

- إزالة جلسة "تذكرني" الدائمة من `localStorage`.
- جعل session id في `sessionStorage` فقط.
- حذف خيار "تذكرني" من صفحة الدخول.
- إبقاء قفل الحساب المؤقت ورسائل الدخول العامة كما هي.

المتبقي:

- يجب نقل المصادقة، الصلاحيات، الجلسات، وسجلات التدقيق إلى Backend حقيقي.
- يجب تطبيق RBAC و IDOR checks على الخادم لكل سجل.
- القرار: لا ينشر النظام على الإنترنت ببيانات حقيقية قبل إضافة Backend.

### 2. بيانات تجريبية داخل JavaScript

الخطورة: عالية  
الملفات المتأثرة سابقاً:

- `src/data/mockData.ts`
- `src/context/AppContext.tsx`

الإصلاح المنفذ:

- حذف `src/data/mockData.ts`.
- فصل `AppContext` عن البيانات التجريبية.
- جعل بيانات الإنتاج تبدأ بقوائم فارغة عند عدم وجود بيانات محفوظة.
- حذف IDs افتراضية مثل `b1`, `d1`, `v1` من نماذج الإدخال.
- حذف صف المثال الشخصي من نموذج استيراد الموظفين.

### 3. بقايا قوالب خارجية قديمة

الخطورة: متوسطة  
الإصلاح المنفذ:

- حذف حزمة خارجية غير مستخدمة من `package.json`.
- تحديث `package-lock.json`.
- حذف `bun.lock` الذي كان يحتوي بقايا حزمة قديمة.
- تنظيف `index.html`, `metadata.json`, `README.md`, `.env.example`, و `vite.config.ts`.
- حذف مجلد `assets/.aistudio`.

نتيجة البحث:

- لا توجد نتائج في ملفات المشروع عند البحث عن بقايا القوالب القديمة بعد استبعاد `node_modules` و `dist`.

### 4. `.env.example` يحتوي قالب مفاتيح قديم

الخطورة: متوسطة  
الإصلاح المنفذ:

- حذف مفاتيح القالب القديم.
- إنشاء `.env.example` جديد بأسماء متغيرات فقط وبدون قيم حقيقية.
- إضافة تحذير بعدم وضع أسرار داخل متغيرات عامة.

### 5. ضعف إعدادات Apache

الخطورة: عالية  
الإصلاح المنفذ:

- استبدال `.htaccess` بإعداد إنتاج يمنع:
  - dotfiles.
  - `src/`
  - `node_modules/`
  - `vendor/`
  - `storage/`
  - ملفات config و env و logs و maps.
  - `package.json`, `vite.config.*`, `README.md`, lock files.
- إضافة رؤوس حماية:
  - `Content-Security-Policy`
  - `X-Content-Type-Options`
  - `Referrer-Policy`
  - `Permissions-Policy`
  - `Strict-Transport-Security` عند HTTPS
  - `X-Frame-Options`

### 6. عدم وجود خادم إنتاج آمن قابل للاختبار

الخطورة: عالية  
الإصلاح المنفذ:

- إضافة `server.js` لتقديم `dist` فقط.
- تعطيل `X-Powered-By`.
- حظر الملفات الحساسة.
- إضافة رؤوس الحماية.
- دعم `FORCE_HTTPS=true` و `TRUST_PROXY=true` عند النشر خلف Proxy.
- إضافة سكربت:
  - `npm run start`
  - `npm run security:smoke`

### 7. Source Maps

الخطورة: متوسطة  
الإصلاح المنفذ:

- تثبيت `sourcemap: false` في `vite.config.ts`.
- إضافة postbuild يحذف أي `.map` من `dist`.
- منع `.map` عبر `.htaccess` و `server.js`.

النتيجة:

- عدد ملفات `.map` داخل `dist`: 0.

### 8. console/debugger

الخطورة: منخفضة  
الإصلاح المنفذ:

- إضافة `drop: ['console', 'debugger']` في إعداد esbuild لإزالة console/debugger من كود التطبيق عند البناء.

### 9. ملفات سجلات تطوير

الخطورة: متوسطة  
الإصلاح المنفذ:

- حذف `dev-server.log`.
- حذف `dev-server.err.log`.
- `.gitignore` يمنع `*.log`.

### 10. `.gitignore`

الخطورة: متوسطة  
الإصلاح المنفذ:

تم توسيع `.gitignore` لمنع:

- `.env*` مع السماح بـ `.env.example`.
- `node_modules/`, `dist/`, `coverage/`.
- logs.
- private keys/certs.
- credentials/service-account/secrets.
- قواعد بيانات ونسخ احتياطية.
- ملفات IDE و OS.

## نتائج فحص الاعتماديات

الأمر:

```bash
npm audit --audit-level=low
```

النتيجة:

```text
found 0 vulnerabilities
```

تم أيضاً حذف الحزمة غير المستخدمة:

- حزمة خارجية غير مستخدمة

## نتائج فحص الملفات العامة

تم تنفيذ:

```bash
npm run security:smoke
```

النتائج:

```text
PASS / 200 expected 200
PASS /login 200 expected 200
PASS /.env.example 403 expected 403
PASS /.git/config 403 expected 403
PASS /package.json 403 expected 403
PASS /vite.config.ts 403 expected 403
PASS /src/App.tsx 403 expected 403
PASS /node_modules/ 403 expected 403
PASS /storage/ 403 expected 403
PASS /assets/probe.js.map 403 expected 403
PASS header content-security-policy
PASS header x-content-type-options
PASS header referrer-policy
PASS header permissions-policy
PASS header x-frame-options
```

ملاحظة:

- Apache المحلي لم يكن متاحاً عبر `http://localhost/asool` وقت الفحص، لذلك تم اختبار الحظر عملياً عبر `server.js`.
- `.htaccess` مضاف أيضاً للاستخدام عند النشر على Apache.

## نتائج اختبارات الصلاحيات

الحالة الحالية:

- يوجد Route Guard في React.
- يوجد فلترة صفحات حسب permissions في الواجهة.
- منع مستخدم محدود من صفحة المدير يعمل على مستوى الواجهة.

النتيجة الأمنية:

- غير كافٍ للإنتاج لأن الحماية ليست على الخادم.
- لا توجد API Server للتحقق من الصلاحيات أو نطاق الشركة/الفرع/ملكية السجل.
- IDOR لا يمكن إغلاقها بشكل صحيح في Frontend-only app.

المطلوب قبل الإنتاج الحقيقي:

- Backend API.
- جلسات HttpOnly Secure Cookies.
- تحقق صلاحيات على كل endpoint.
- تحقق نطاق البيانات لكل سجل.
- Audit log على الخادم.

## نتائج اختبار API

- لا توجد API endpoints داخل المشروع.
- لذلك لا توجد حماية API فعلية يمكن اختبارها.
- أي تصدير/طباعة/تعديل يحدث داخل المتصفح ويجب نقله إلى Backend قبل بيانات حقيقية.

## نتائج اختبار الرفع والمرفقات

الحالة الحالية:

- لا يوجد رفع ملفات إلى خادم.
- يوجد استيراد CSV للموظفين داخل المتصفح.

المتبقي:

- عند إضافة Backend يجب تطبيق:
  - allowlist للامتدادات.
  - MIME sniffing حقيقي.
  - حد حجم.
  - أسماء ملفات عشوائية.
  - تخزين خارج webroot.
  - منع HTML/JS/PHP/SVG غير موثوق.

## إعدادات الخادم المطلوبة

عند Apache:

- ارفع `dist` فقط إن أمكن.
- تأكد أن `.htaccess` داخل `dist` مرفوع.
- فعّل `mod_rewrite` و `mod_headers`.
- عطّل Directory Listing.
- لا تجعل جذر الموقع هو جذر المشروع كاملاً إلا مع تفعيل `.htaccess` بشكل صحيح.
- امنع الوصول إلى dotfiles و source files.

عند Node/Express:

- شغّل:

```bash
npm run build
npm start
```

- استخدم:

```text
NODE_ENV=production
FORCE_HTTPS=true
TRUST_PROXY=true
PORT=8080
```

عند Proxy/Cloudflare:

- فرض HTTPS.
- HSTS بعد التأكد من HTTPS.
- Allowed Hosts/Domains محددة.
- لا تستخدم `Access-Control-Allow-Origin: *` مع credentials.

## قائمة تحقق نهائية قبل النشر

- [x] لا توجد `.env` حقيقية داخل المشروع.
- [x] `.env.example` بدون أسرار.
- [x] لا توجد بقايا قوالب خارجية قديمة في ملفات المشروع.
- [x] لا توجد الحزمة الخارجية غير المستخدمة في الاعتماديات.
- [x] `npm audit` بلا ثغرات.
- [x] `dist` بلا source maps.
- [x] `.htaccess` موجود في الجذر و `dist`.
- [x] `server.js` يمنع الملفات الحساسة.
- [x] رؤوس الحماية موجودة في Express.
- [x] ملفات logs محذوفة.
- [x] البيانات التجريبية محذوفة من التطبيق.
- [x] `npm run lint` ناجح.
- [x] `npm run build` ناجح.
- [x] `npm run security:smoke` ناجح.
- [ ] Backend حقيقي للمصادقة والصلاحيات.
- [ ] Cookies آمنة HttpOnly/Secure/SameSite.
- [ ] قاعدة بيانات production محمية.
- [ ] CORS و CSRF على الخادم.
- [ ] Rate limiting على login و endpoints الحساسة.
- [ ] Authorization server-side لكل سجل.
- [ ] حماية رفع الملفات server-side.
- [ ] Rotation للسجلات.
- [ ] فحص Git history عند وضع المشروع داخل Git.

## القرار

غير جاهز للنشر العام ببيانات حقيقية.

السبب:

رغم أن نسخة الملفات الثابتة أصبحت أصلب بكثير ولا تكشف ملفات حساسة أو source maps، إلا أن النظام ما زال Frontend-only. المصادقة والصلاحيات والبيانات موجودة داخل المتصفح، وهذا لا يحقق متطلبات الحماية المطلوبة لنظام أصول وعهد حقيقي.

يمكن نشره فقط كنسخة عرض داخلية أو بيئة اختبار بدون بيانات حساسة، وبشرط رفع `dist` فقط أو تشغيل `server.js` خلف HTTPS.

للنشر الإنتاجي الحقيقي، يجب تنفيذ Backend محمي قبل إدخال بيانات فعلية.
