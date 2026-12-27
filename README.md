# CAMPUS AI ACADEMY

Oltinko'l tumani, Andijon viloyatidagi zamonaviy IT akademiya boshqaruv va ta'lim platformasi.

## Asosiy imkoniyatlar

- **Boshqaruv paneli** — talabalar, ustozlar va kurslar bo'yicha jonli statistika
- **Talabalar boshqaruvi** — qo'shish, tahrirlash, o'chirish, qidirish, filtrlash va ixtiyoriy ota-ona ma'lumotlari
- **O'qituvchilar tarkibi** — Nurasyit (Robototexnika & Grafik Dizayn), Ruxshona (Canva & Veb Dasturlash), Javlonbek (Qabul qiluvchi)
- **Kurslar va darslar** — 5 ta yo'nalish, amaliy darslar va progress kuzatuvi
- **3D Akademiya** — interaktiv 3D bino, kirish animatsiyasi, 12 ta partali darsxona xaritasi va o'quvchilar joylashuvi
- **Reyting (Leaderboard)** — XP ballari, imtihon natijalari va darslar bo'yicha Top 3 podium hamda jadval
- **Imtihonlar va testlar** — 120 ta savol, 22 ta mavzu, tahlil va sertifikat
- **Tekin Flow AI** — brauzerda bepul ishlaydigan animatsion video studiya (gapiruvchi odam, urush sahnasi, rasm/video, mikrofon va yuklab olish)
- **5 ta AI ustoz** — ovozli va matnli interaktiv yordamchilar

## Mahalliy ishga tushirish

```bash
npm install
cp .env.example .env
# .env fayliga o'z GEMINI_API_KEY va JWT_SECRET qiymatlaringizni kiriting
npm run dev
```

Ilova `http://localhost:3000` manzilida ochiladi.

## Vercel ga joylash

Loyihada `vercel.json` va `api/index.ts` (Express serverless API) tayyorlangan:

1. Loyihani GitHub ga yuklang.
2. Vercel da **New Project** -> GitHub repozitoriyingizni tanlang.
3. **Environment Variables** bo'limiga quyidagilarni qo'shing (ixtiyoriy, AI chat uchun kerak):
   - `GEMINI_API_KEY` — Gemini API kalitingiz
   - `JWT_SECRET` — login tokenlari uchun maxfiy kalit
4. **Deploy** tugmasini bosing.

> **Eslatma**: Vercel serverless muhitida fayl tizimi vaqtinchalik (`/tmp`) bo'lgani uchun yangi qo'shilgan o'quvchilar/natijalar server qayta ishga tushganda (cold start) tozalanishi mumkin. Doimiy saqlash uchun tashqi ma'lumotlar bazasi ulash tavsiya etiladi.

## Google ga qo'shish (SEO va Search Console)

Saytda Google qidiruvi uchun `index.html` SEO meta teglari, OpenGraph/Twitter kartochkalari (`og-image.jpg`), Schema.org JSON-LD ma'lumotlari, `robots.txt` va dinamik `sitemap.xml` tayyorlangan:

1. Saytni **Publish** yoki **Vercel** orqali internetga chiqarib, ommaviy URL oling.
2. [Google Search Console](https://search.google.com/search-console) ga kiring va **Add property -> URL prefix** bo'limiga sayt manzilingizni kiriting.
3. Agar HTML teg bilan tasdiqlash so'ralsa, berilgan `<meta name="google-site-verification" ... />` tegni `index.html` fayliga qo'yib qayta yuklang.
4. **Sitemaps** bo'limiga `sitemap.xml` deb yozib yuboring (Submit).

## Build va Lint

```bash
npm run build
npm run lint
npm start
```
