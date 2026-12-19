# YAKI MAKI: sushi yetkazib berish ilovasi

Telefonda ishlaydigan veb-ilova (PWA). Brauzerda ochiladi va "Bosh ekranga qo'shish" orqali oddiy ilova kabi o'rnatiladi.

## Ekranlar
1. Yuklanish: yuguruvchi maskot.
2. Til tanlash (oq fon): Қазақша, Русский, English.
3. Bosh sahifa: Yetkazib berish / Olib ketish tugmasi, qidiruv, oshpaz tavsiyasi, kategoriyalar, ommabop taomlar.
4. Taom sahifasi: qo'shimchalar, soni, savatga qo'shish.
5. Savat: promokod, hisob-kitob.
6. Buyurtma formasi: manzil (yoki olib ketish filiali), ism, telefon (+7), izoh, to'lov: Naqd pul (qaytim summasi bilan) yoki Bank kartasi.
7. Atyrau xaritasi: xaritani surib uyni belgilash, "Mening joyim" tugmasi; olib ketishda filial ko'rsatiladi.
8. Menyu, Sevimlilar, Profil (til, kun/tun rejimi: Yorug' / Qorong'i / Tizim bo'yicha, buyurtmalar tarixi).

Pastki menyu: o'rtada qizil savat tugmasi.

Yangi yil bezagi: qor yog'adi, sarlavhalar ustida qor, miltillovchi chiroqlar.

## Nimani qayerda o'zgartirish kerak
| Nima | Fayl |
|---|---|
| Narxlar, taomlar, tarkibi | `js/menu.js` |
| Taom suratlari | `img/` (fayl nomini o'zgartirmasdan almashtiring) |
| Valyuta, yetkazish narxi, promokodlar | `js/config.js` |
| Yangi yil bezagini o'chirish | `js/config.js` → `newYear: false` |
| Olib ketish filiali (manzil, ish vaqti, xaritadagi nuqta) | `js/config.js` → `pickup` |
| Xarita markazi va chegarasi | `js/config.js` → `map` |
| Interfeys matnlari (3 til) | `js/i18n.js` |

`js/menu.js` va `js/config.js` dagi barcha narxlar, filial manzili, `img/` dagi suratlar hozircha **namuna**.

## Xarita
Xarita Leaflet (`vendor/leaflet/`) bilan chiziladi, ma'lumot OpenStreetMap'dan.
- `data/atyrau.json` bo'lsa: ko'chalar ilovaning ichida, internetsiz ham ishlaydi, ko'cha nomi avtomatik chiqadi.
  Uni yaratish: `python3 tools/build_map.py` (Overpass xizmati ishlayotganda).
- Fayl bo'lmasa: xarita internetdan (`config.js` → `map.tiles`) yuklanadi. Sinov uchun yetadi;
  ko'p mijoz bo'lganda pullik xarita xizmatiga (masalan, 2GIS) o'tish kerak.

## Buyurtmalar
Hozir `demo: true`: buyurtma faqat telefonning o'zida saqlanadi, hech qayerga yuborilmaydi.
Keyingi qadam: buyurtmalarni Telegram guruhga yoki serverga yuborish (`js/app.js` → `sendOrder`).

## Telefonga o'rnatish
1. Ilova internetdagi manzilda turishi kerak (masalan GitHub Pages: `https://<login>.github.io/yaki-maki/`).
2. iPhone: Safari'da havolani oching → "Ulashish" (kvadrat va strelka) → "На экран «Домой»" / "Add to Home Screen".
3. Android: Chrome'da havolani oching → ⋮ menyu → "Добавить на главный экран" / "Install app".
Bir marta ochilgandan keyin ilova internetsiz ham ochiladi (`sw.js`).

## Ishga tushirish
Hech narsa o'rnatish shart emas: papkani istalgan statik hostingga qo'ying (GitHub Pages, Netlify).
Kompyuterda sinash: `python3 -m http.server` va brauzerda `http://localhost:8000`.
