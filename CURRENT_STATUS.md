# CURRENT STATUS — JUNGLE SIEGE
آخر تحديث: 2026-12-28

## الحالة الحالية
- المشروع الجديد موثق تحت الاسم الحالي JUNGLE SIEGE.
- التطوير الجديد محصور في فرع GitHub: `strategy-rebuild`.
- مجلد المشروع الجديد: `strategy/`، مع غلاف Godot أولي في `strategy/project.godot`.
- أُضيفت وثيقة المعمارية ومخططات JSON Schema للدولة والمنطقة والسيناريو.
- أُضيفت بيانات اختبار اصطناعية لدولتين وثلاث مناطق، موسومة بوضوح بأنها fixtures وليست بيانات تاريخية.
- أُضيف `strategy/scripts/core/world_data_validator.gd` للتحقق من مراجع الدولة والمنطقة والسيناريو واتصالات الجوار.
- لم تُشغّل ملفات GDScript داخل Godot بعد، ولم يُتحقق من صلاحية المشروع داخل المحرر.
- لا توجد بعد مشاهد لعب أو خريطة فعلية أو بيانات تاريخية موثقة أو APK للمشروع الجديد.
- ملفات Tower Defense القديمة في جذر المستودع لم تُعدّل ضمن هذه الخطوات.

## ما تم تثبيته
- لعبة استراتيجية على خريطة عالم حقيقية.
- سيناريوهات مستهدفة: WWI وWWII والعصر الحديث.
- اقتصاد تفصيلي، أبحاث، دبلوماسية، جيش، سكان وتركيبة دينية/مذهبية.
- أوامر مباشرة على الخريطة.
- Godot محرك البداية.
- إصدار تجريبي Android مبكر هدف مهم.
- هوية الدولة منفصلة عن حالة الدولة داخل السيناريو.
- ملكية المنطقة منفصلة عن السيطرة الفعلية عليها.
- الحدود والقيادات والملكية بيانات خاصة بالسيناريو.
- البيانات السكانية والدينية/المذهبية يجب أن تحمل السنة والنطاق الجغرافي والمصدر.
- بيانات الاختبار الحالية اصطناعية فقط ولا يجوز استخدامها كبيانات عالم حقيقية.

## ملفات المشروع المضافة
- `strategy/README.md`
- `strategy/project.godot`
- `strategy/docs/TECHNICAL_ARCHITECTURE.md`
- `strategy/data/schemas/country.schema.json`
- `strategy/data/schemas/region.schema.json`
- `strategy/data/schemas/scenario.schema.json`
- `strategy/data/fixtures/test_world/README.md`
- `strategy/data/countries/fixture_northland.json`
- `strategy/data/countries/fixture_southland.json`
- `strategy/data/regions/fixture_north_coast.json`
- `strategy/data/regions/fixture_central_plain.json`
- `strategy/data/regions/fixture_south_hills.json`
- `strategy/data/scenarios/fixture_two_countries.json`
- `strategy/scripts/core/world_data_validator.gd`

## الخطوة التالية
1. إنشاء مشهد Boot بسيط في Godot.
2. كتابة loader يقرأ ملف السيناريو ثم ملفات الدول والمناطق التابعة له.
3. تشغيل validator وعرض الأخطاء أو رسالة نجاح في المشهد.
4. فتح المشروع في محرر Godot والتحقق من عدم وجود أخطاء parsing/runtime.
5. بعد التحقق، بناء نموذج تفاعلي مصغر للمناطق.

## سجل الإنجاز
- 2026-12-28: إنشاء فرع `strategy-rebuild` وتوثيق المشروع.
- 2026-12-28: قراءة PROJECT_BIBLE.md وCURRENT_STATUS.md وHANDOFF_PROMPT.md من الفرع.
- 2026-12-28: إنشاء أساس مشروع Godot داخل `strategy/` دون تعديل ملفات Tower Defense القديمة.
- 2026-12-28: إضافة وثيقة المعمارية ومخططات البيانات الأولية.
- 2026-12-28: إضافة fixture اصطناعي ومدقق مراجع/جوار GDScript؛ لم يُشغّل بعد داخل Godot.

