# waxe.clips mobile-v3

V3 uchun personajlar va effektlar STUDIO.md ichida tavsiflangan. Mustaqil mobil kutubxona 16 ta personaj, 10 ta yuz ifodasi, 8 ta harakat holati va 6 ta tayyor buyumni o‘z ichiga oladi. Asl Three.js to‘plami faqat shaxsiy oflayn HTML’da qoladi. Claude’ga faqat mobile-v3.zip ni yuklang.

> mobile-v3 bilan platform_scene.py namunasini ishga tushir. Qorli bekatda ikki personaj salomlashsin. Uch soniya, 24 fps, vertikal MP4. Har soniyada bittadan “Qishki sayohat boshlandi!” so‘zlarini ko‘rsat. Sinovdan keyin faylni biriktir.

V2 da sakkizta qo‘llanma rules papkasida joylashgan. Kamera harakati, kompozitsiya, bo‘g‘imlar, fizika, hikoya, ovoz, yorug‘lik va sifat nazorati bo‘yicha ko‘rsatmalarni SKILL.md tegishli bosqichda chaqiradi. Har bir sahna uchun Claude tayanch nuqtalarini belgilashi kerak. audit.json qaysi tekshiruvlar necha kadrda ishlaganini ko‘rsatadi. Bo‘sh coverage sahna tekshiruvdan o‘tganini anglatmaydi.

Namuna so‘rov

> mobile-v3 bilan 6 soniyalik vertikal video yarat. Yo‘lovchi mashina eshigini ochib, o‘rindiqqa o‘tirsin. Avval qo‘li tutqichga tegishini, keyin boshi tomdan o‘tib ketmasligini har kadrda tekshir. Kamerani yon tomondan silliq yaqinlashtir. Ovozsiz sinovdan so‘ng MP4 va audit hisobotini ber.

Telefondan boshqariladigan Claude sessiyasi uchun mustaqil 3D video skilli. Hisoblash Claude kod muhitida bajariladi. Telefonning o‘zida oflayn ishlamaydi.

1. mobile-v3.zip ni telefonga saqlang. Claude sozlamalarida Code execution and file creation imkoniyatini yoqing.
2. Claude veb-saytida Skills bo‘limidan Upload skill orqali ZIP’ni ochmasdan yuklang va faollashtiring. Telefonda menyu ko‘rinmasa brauzerning kompyuter ko‘rinishini sinang. Claude Code loyihasi uchun boshqa yo‘l ham bor. Arxivdagi mobile-v3 papkasini loyiha ichidagi .claude/skills/ ga joylang.
3. Yangi suhbatda quyidagi matnni yuboring.

> mobile-v3 bilan demo yarat. Qorli qishloq ustidan qizil teleferik o‘tsin. 5 soniya, 9:16, 24 fps. Avval sinov kadrlarini o‘zing tekshir, keyin tayyor MP4 faylni ber.

Yangi sahna uchun namuna

> mobile-v3 bilan quyosh chiqishida tog‘ yonbag‘rida kichik yog‘och uy qurilishini 10 soniyada ko‘rsat. Poydevor, devor, deraza va tom ketma-ket o‘rnatilsin. Kamera oxirida orqaga chekinsin. Sinovni tekshir va videoni MP4 qilib ber.

Tez variant uchun 360×640 va 15 fps so‘rang. Odatdagi natija 540×960 va 24 fps. Silliq qirralar uchun --quality ishlatiladi. Demo ovozsiz. Ovoz uchun o‘zingizga tegishli audio yozuvni biriktiring. Python, NumPy, Pillow va MP4 uchun FFmpeg talab qilinadi. Kutubxonalar ZIP ichiga kirmaydi. Kompilyatorsiz --fallback sekinroq ishlashi mumkin. Hisob limitlari va sessiya ruxsatlari amal qiladi.

## Ixtiyoriy kompyuter rejimi

Faqat o‘zingizga tegishli, ishonchli eski arxiv bilan mahalliy ishlating. Eski ZIP’ni Claude’ga yuklamang. Desktop’da arxivni yangi papkaga ochib, mobile-v3 papkasidan quyidagi buyruqni bajaring.

```powershell
python scripts/desktop.py --pack "$HOME/Desktop/waxe.clips-v1.zip" --out "$HOME/Desktop/waxe-local"
```

Yangi waxe-local loyihasida yettita eski skill va mobile-v3 yonma-yon turadi. Bu buyruq eski arxivga tegmaydi va kompyuter uchun tashqi dasturlarni o‘rnatmaydi. Mobil rejimda bu bosqich kerak emas.
