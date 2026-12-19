# YAKI MAKI: sushi yetkazib berish ilovasi

Telefonda ishlaydigan veb-ilova (PWA). Brauzerda ochiladi va "Bosh ekranga qo'shish" orqali oddiy ilova kabi o'rnatiladi.

## Ekranlar
1. Yuklanish: yuguruvchi maskot.
2. Til tanlash (oq fon): Қазақша, Русский, English.
3. Bosh sahifa: qidiruv, oshpaz tavsiyasi, kategoriyalar, ommabop taomlar.
4. Taom sahifasi: qo'shimchalar, soni, savatga qo'shish.
5. Savat: promokod, hisob-kitob.
6. Buyurtma formasi: ism, telefon (+7), manzil, izoh, to'lov turi.
7. Menyu, Sevimlilar, Profil (tilni almashtirish, buyurtmalar tarixi).

Yangi yil bezagi: qor yog'adi, sarlavhalar ustida qor, miltillovchi chiroqlar.

## Nimani qayerda o'zgartirish kerak
| Nima | Fayl |
|---|---|
| Narxlar, taomlar, tarkibi | `js/menu.js` |
| Taom suratlari | `img/` (fayl nomini o'zgartirmasdan almashtiring) |
| Valyuta, yetkazish narxi, promokodlar | `js/config.js` |
| Yangi yil bezagini o'chirish | `js/config.js` → `newYear: false` |
| Interfeys matnlari (3 til) | `js/i18n.js` |

`js/menu.js` va `js/config.js` dagi barcha narxlar, `img/` dagi suratlar hozircha **namuna**.

## Buyurtmalar
Hozir `demo: true`: buyurtma faqat telefonning o'zida saqlanadi, hech qayerga yuborilmaydi.
Keyingi qadam: buyurtmalarni Telegram guruhga yoki serverga yuborish (`js/app.js` → `sendOrder`).

## Ishga tushirish
Hech narsa o'rnatish shart emas: papkani istalgan statik hostingga qo'ying (GitHub Pages, Netlify).
Kompyuterda sinash: `python3 -m http.server` va brauzerda `http://localhost:8000`.
