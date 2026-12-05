# صباح الخير ❤️ — موقع المفاجأة 3D

React + Vite + React Three Fiber (Three.js) + Framer Motion.

## التشغيل محليًا
```bash
npm install
npm run dev
```

## البناء
```bash
npm run build
npm run preview
```

## النشر على Vercel
1. ارفع المشروع على GitHub (مستودع خاص).
2. من vercel.com اختر **Add New → Project** واستورد المستودع.
3. Vercel بيتعرف على Vite تلقائيًا (Build: `npm run build`، Output: `dist`) — اضغط **Deploy**.

## تعديل الكلام
كل النصوص في `src/message.js`.

## ملاحظات
- الموسيقى متولّدة بالكود (بدون ملفات صوت)، وبتشتغل بعد ضغطة المستخدم فقط، ومعاها زر تشغيل/إيقاف.
- لو الجهاز مش بيدعم WebGL، الرسالة والأزرار بتشتغل من غير الـ3D.
