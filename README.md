# Talas Grill — grilxona hisob-kitob paneli

Qirg'iziston, Talas shahridagi grilxona uchun admin panel. 4 til (o'zbek, rus, ingliz, qirg'iz), 4 rol: administrator, sotuvchi (kassir), oshpaz, direktor.

## Fayllar

| Fayl | Nima |
|---|---|
| `index.html` | **Demo versiya.** Namuna ma'lumotlar bilan to'liq ishlaydi, ma'lumotlar faqat brauzerda saqlanadi. Login ro'yxatdan tanlanadi, parol qo'lda yoziladi (parolni egasidan so'rang). Faylni brauzerda ochish kifoya. |
| `panel.html` | Ishchi panel kodi. U claude.ai Artifact sifatida ishlaydi va claude.ai ma'lumotlar bazasidan (`db` imkoniyati) foydalanadi, shuning uchun alohida serverda o'zi ishlamaydi. |

## Imkoniyatlar

- **Kassir:** sotuv (grill, lavash, non, sous), oshpazga buyurtma (soni va vaqti majburiy), tayyor grillar soni, ishga kelish, kunlik oylik (oldim / keyin olaman), xarajat yozish, direktorga xabar va avans so'rovi.
- **Oshpaz:** "Tandirga qo'ydim" taymeri (20–30 daqiqa), jiringlaydigan eslatmalar: 10 va 5 daqiqa qolganda, yangi buyurtma kelganda, buyurtmadan 40 daqiqa oldin, sotishga grill kam qolganda, omborda tovuq kam qolganda. Ombor, o'tin hisobi, oylik ish haqi (1 grill = 30 KGS), direktorga xabar va avans.
- **Direktor:** bosh sahifa (pishirilgan / sotilgan / farq, kassadagi naqd, sotuvchi kelgan vaqt), kassa nazorati va pul olib ketish, kirim-chiqim va foyda-zarar, o'tin (kam qolganda eslatma), xabarlar va avanslarga javob, premiya va bonus berish, analitika, kun jurnali.
- **Kamomad:** kuygan tovuq tandirdan chiqarilganda avtomatik yoziladi (soni × grill narxi oshpaz oyligidan ushlanadi). Direktor kassa kamomadi va boshqa kamomadlarni qo'lda yozadi yoki kechiradi. Har bir xodim o'z kamomadini ko'radi.
- **Valyuta:** barcha summalar KGS, USD yoki UZS da ko'rinadi.

## Telefonga ilova qilib o'rnatish

Sayt PWA: `manifest.webmanifest`, `icons/`, `sw.js` (bitta service worker ham asosiy sayt, ham `/demo/` uchun).

- **Android (Chrome):** pastda "O'rnatish" tugmasi chiqadi, yoki ⋮ menyu → "Ilovani o'rnatish".
- **iPhone (Safari):** Ulashish → "Ekranga qo'shish" → "Qo'shish". Bildirishnomalar faqat shu belgidan ochilganda ishlaydi (iOS 16.4+).
- Oshpazning tandir taymeri: 10 va 5 daqiqa qolganda hamda vaqt tugaganda telefon bildirishnomasi + jiringlash. Taymer ishlayotganda ekran o'chmaydi (Wake Lock).
- Vaqt: hamma joyda Qirg'iziston vaqti (Bishkek, UTC+6), telefon qaysi mintaqada bo'lishidan qat'i nazar.
- Xabarlarda rasm (siqilib ~350 KB gacha) va ovozli xabar (60 soniyagacha). Fayllar Firestore'ning `media/` to'plamida saqlanadi.
- 🔔 → "Eslatma ovozi": jiringlash, tovuq, xo'roz, qo'ng'iroq yoki o'z audio faylingiz, ovoz balandligi. Har bir telefonda alohida.
- Cheklov: serversiz sayt telefon to'liq uxlab qolganda yoki ilova yopilganda bildirishnoma yubora olmaydi. Buning uchun push-server kerak (masalan, Firebase Blaze + Cloud Functions).

## Xavfsizlik

Loginlar va parollar bu repozitoriyda **yo'q**. Parollar faqat tuzlangan SHA-256 xesh ko'rinishida claude.ai bazasida saqlanadi va administrator "Sozlamalar" bo'limida almashtiradi.
