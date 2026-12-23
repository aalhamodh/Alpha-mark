# تشغيل لوحة الفريق (/mark/)

اللوحة تحتاج قاعدة بيانات Supabase. الموقع يعمل بدونها بالمحتوى الافتراضي، لكن التعديل واستقبال الطلبات يعملان بعد هذه الخطوات.

## ١. إنشاء المشروع
1. أنشئ حساباً في https://supabase.com ثم **New project**.
2. اختر أقرب منطقة متاحة، واحفظ كلمة مرور قاعدة البيانات في مكان آمن.

## ٢. تجهيز الجداول والصلاحيات
1. من **SQL Editor** افتح استعلاماً جديداً.
2. الصق محتوى `supabase/setup.sql` كاملاً، ثم **Run**.
3. في استعلام جديد الصق محتوى `supabase/security-hardening.sql` كاملاً، ثم **Run**. بعده لا تُفتح بيانات اللوحة إلا بالتحقق الثنائي.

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

## ٦. إعدادات الأمان في Supabase
1. **Authentication ← Multi-Factor**: فعّل **TOTP**. بدونه لا يمكن دخول اللوحة.
2. **Authentication ← Providers ← Email**: أقل طول لكلمة المرور ١٢، ومدة صلاحية الرابط ٩٠٠ ثانية.
3. **Database ← Settings**: فعّل **Enforce SSL**.

## ٧. الدخول الأول وفقدان الجوال
- أول دخول يعرض رمز QR يُمسح بتطبيق مصادقة، وبعده يُطلب رمز من ستة أرقام مع كل دخول.
- تُغلق الجلسة بعد ٣٠ دقيقة دون نشاط، أو ١٢ ساعة من الدخول، أو عند إغلاق التبويب.
- إن فقد عضو جواله، احذف جهازه من **SQL Editor** ليُعدّ جهازاً جديداً عند الدخول التالي:
  ```sql
  delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'name@example.com');
  ```

## ٨. النسخ الاحتياطي والاسترجاع
- النسخ: `SUPABASE_DB_URL='…' tools/backup.sh` (يحتاج `pg_dump` ١٧ أو أحدث). الملف الناتج فيه بيانات العملاء، فاحفظه خارج المستودع.
- اختبار الاسترجاع في مشروع Supabase تجريبي منفصل، **وليس في مشروع الموقع**: شغّل فيه `setup.sql` ثم `security-hardening.sql`، ثم:
  ```
  pg_restore --data-only --disable-triggers --no-owner --table=site_content --table=requests -d "رابط_المشروع_التجريبي" database.dump
  ```
- لاسترجاع نص سابق من سجل التعديلات:
  ```sql
  select id, at, row_key, old_value from private.audit_log where tbl = 'site_content' order by id desc limit 20;
  update public.site_content set value = (select old_value from private.audit_log where id = رقم_السطر) where key = 'texts';
  ```

## ملاحظات أمان
- مفتاح **anon** عام بطبيعته؛ صلاحيات القاعدة هي التي تمنع غير الفريق من التعديل. **لا تضع مفتاح service_role في أي ملف.**
- Supabase يحدّ تلقائياً من محاولات الدخول المتكررة. والقاعدة تقبل كل ١٠ دقائق ٥ طلبات من نفس الزائر، و٦٠ طلباً من الجميع.
- لا يوجد رابط للوحة من الموقع، وعليها وسم يمنع فهرستها في محركات البحث. هذا يقلل ظهورها فقط؛ الحماية الفعلية هي كلمة المرور والتحقق الثنائي وصلاحيات القاعدة.
- أول حفظ من اللوحة ينشر نسخة القسم كاملة إلى القاعدة، وتحل محل المحتوى الافتراضي في `content.js`.
- سياسة CSP في أول `index.html` و`mark/index.html` تمنع أي سكربت داخل الصفحة. ضع أي كود جديد في ملف داخل `js/`، وإن تغيّر رابط Supabase فحدّثه في السياسة أيضاً.
