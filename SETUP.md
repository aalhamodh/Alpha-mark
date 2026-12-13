# تشغيل لوحة الفريق (/mark/)

اللوحة تحتاج قاعدة بيانات Supabase. الموقع يعمل بدونها بالمحتوى الافتراضي، لكن التعديل واستقبال الطلبات يعملان بعد هذه الخطوات.

## ١. إنشاء المشروع
1. أنشئ حساباً في https://supabase.com ثم **New project**.
2. اختر أقرب منطقة متاحة، واحفظ كلمة مرور قاعدة البيانات في مكان آمن.

## ٢. تجهيز الجداول والصلاحيات
1. من **SQL Editor** افتح استعلاماً جديداً.
2. الصق محتوى `supabase/setup.sql` كاملاً، ثم **Run**.

## ٣. إغلاق التسجيل العام
1. **Authentication ← Sign In / Providers ← Email**: أوقف **Allow new users to sign up**.
2. **Authentication ← URL Configuration**: ضع رابط موقعك في **Site URL**، وأضف `https://موقعك/mark/` في **Redirect URLs**.

## ٤. إضافة أعضاء الفريق
1. **Authentication ← Users ← Add user**: البريد وكلمة مرور من ١٢ حرفاً أو أكثر، مع **Auto Confirm**.
2. في **SQL Editor** شغّل لكل عضو:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'name@example.com';
   ```

## ٥. ربط الموقع
1. **Project Settings ← API**: انسخ **Project URL** و **anon public key**.
2. ضعهما في `config.js`:
   ```js
   window.AM_CONFIG={url:'https://xxxx.supabase.co',anonKey:'eyJ...'};
   ```
3. ارفع الملفات إلى GitHub. اللوحة على `https://موقعك/mark/`.

## ملاحظات أمان
- مفتاح **anon** عام بطبيعته؛ صلاحيات القاعدة هي التي تمنع غير الفريق من التعديل. **لا تضع مفتاح service_role في أي ملف.**
- Supabase يحدّ تلقائياً من محاولات الدخول المتكررة. والقاعدة تقبل ٥ طلبات كحد أقصى من نفس الزائر كل ١٠ دقائق.
- لا يوجد رابط للوحة من الموقع، وعليها وسم يمنع فهرستها في محركات البحث. هذا يقلل ظهورها فقط؛ الحماية الفعلية هي كلمة المرور وصلاحيات القاعدة.
- أول حفظ من اللوحة ينشر نسخة القسم كاملة إلى القاعدة، وتحل محل المحتوى الافتراضي في `content.js`.
