# مكتبة OCR المضمّنة محليًا — سجل الإصدارات

النسخة الرقمية مش مكتوبة داخل الملفات (tesseract.js بيحطها وقت التشغيل من متغير)،
فالسجل الموثّق هنا هو بصمة sha256 لكل ملف — أي تحديث مستقبلي لازم يتغيّر معاه السطر ده.

| الملف | الحجم (بايت) | sha256 |
|---|---|---|
| `tesseract.min.js` | 66695 | `a8e29918d098b2b06e1012bdaeffb4aec0445c5d5654709023e0bd1f442a80e8` |
| `worker.min.js` | 123724 | `aca1229639fc9907d86f96e825955a2b7c5716d17f3bc3acd71f9c7ab66181fc` |
| `tesseract-core-simd-lstm.wasm.js` | 3938657 | `ce20eda9533cbed1e6c2b4276fbae1e0adc61b6754b5513084be601787b457cf` |
| `tesseract-core-lstm.wasm.js` | 3938277 | `8f04aa0cc81e7bde33f80e92fa01a7a665f0b4884d098acf5de9c7104a11dfaa` |
| `ara.traineddata.gz` | 1661906 | `f4746c44b02342dd5b3d4f0198000f47d7c49f1a229e63e0f436c0592dcd9639` |

المصدر: tesseract.js + tesseract-core + traineddata عربي (ara)، منسوخة يدويًا داخل الريبو
عشان التطبيق ما يعملش أي طلب خارجي. الاختبار: فتح صفحة القارئ ورفع صورة = صفر طلبات خارجية.
