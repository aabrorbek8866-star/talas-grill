# Push server (Cloudflare Worker)

Ilova yopiq bo'lsa yoki telefonda boshqa ilova (Instagram va h.k.) ochiq bo'lsa ham bildirishnoma yuboradi:
xabarlar, oshpazga buyurtma va tezkor so'rovlar darhol; tandir taymeri 10 va 5 daqiqa qolganda va vaqt tugaganda.

Bepul Cloudflare hisobida ishlaydi (karta kerak emas). Telefonlar obunasi va VAPID kalitlari serverning o'zida
(Durable Object) saqlanadi, qo'shimcha kalit yaratish shart emas. So'rovlar Firebase login tokeni bilan tekshiriladi.

## Bir martalik sozlash

1. https://dash.cloudflare.com/sign-up da bepul hisob oching.
2. Chap menyuda **Workers & Pages** ni bir marta oching. `*.workers.dev` nomini so'rasa, tanlab tasdiqlang.
3. Shu sahifaning o'ng tomonidagi **Account ID** ni nusxalang.
4. O'ng yuqorida profil → **My Profile → API Tokens → Create Token** → **Edit Cloudflare Workers** shabloni →
   Account Resources: o'z hisobingiz, Zone Resources: All zones → **Continue to summary → Create Token**. Tokenni nusxalang.
5. GitHub: repo → **Settings → Secrets and variables → Actions → New repository secret**:
   - `CLOUDFLARE_API_TOKEN` = 4-qadamdagi token
   - `CLOUDFLARE_ACCOUNT_ID` = 3-qadamdagi ID
6. GitHub → **Actions → "Push serverni joylash (Cloudflare)" → Run workflow**. Tugagach, log oxirida
   `https://talas-grill-push.<nom>.workers.dev` manzili chiqadi.
7. Panelga **admin** bo'lib kiring → **Sozlamalar → Fon bildirishnomalari** → manzilni qo'ying → **Tekshirish** → **Saqlash**.
8. Har bir telefonda (oshpaz, omborchi, kassir, direktor): ilovani o'rnating, oching va tepada chiqqan
   **🔔 Yoqish** tugmasini bosing.

## WhatsApp hisobotlarini avtomatik olish (ixtiyoriy)

Sotuvchi panelga kirmasa, WhatsApp'da yozadi: `sotildi 40, qoldi 15, lavash 10`. Panel bu raqamlarni o'zi oladi:
"sotildi" kassadagi sotuvga qo'shiladi, "qoldi" Bosh sahifadagi **Qolgan tovuqlar** kartasida chiqadi.

**Muhim:** WhatsApp shaxsiy raqamdagi yozishmalarni hech qaysi dasturga bermaydi. Avtomatik ishlashi uchun sotuvchi
alohida "bot" raqamiga yozadi (Meta beradigan bepul sinov raqami yoki WhatsApp'da ochilmagan yangi SIM).
Sotuvchi sizga yozishda davom etsa, avtomatik ulanish shart emas: panelda **WhatsApp hisobot** bo'limiga
xabarni nusxa olib qo'ying yoki Android'da xabarni bosib turib **Ulashish → Talas Grill** ni tanlang.

Narx: sotuvchidan keladigan xabarlar bepul; javob xabari ham 24 soat ichida bepul (xizmat xabari).

### Bir martalik sozlash

1. https://developers.facebook.com → **My Apps → Create App** → "WhatsApp orqali mijozlar bilan bog'lanish"
   (Connect with customers through WhatsApp) → biznes portfelini yarating yoki tanlang.
2. Ilovada **WhatsApp → API Setup**: Meta bepul **sinov raqami** beradi. "To" ro'yxatiga sotuvchining raqamini
   qo'shing (unga kod keladi). Doimiy ishlatish uchun keyin o'z raqamingizni qo'shsangiz bo'ladi (yangi SIM).
3. **App settings → Basic → App secret → Show** — nusxalang.
4. Cloudflare: **Workers & Pages → talas-grill-push → Settings → Variables and Secrets → Add** (turi **Secret**):
   - `WA_APP_SECRET` = 3-qadamdagi App secret
   - `WA_VERIFY_TOKEN` = o'zingiz o'ylab topgan so'z (masalan `talas2026grill`)
   - `WA_ALLOWED` (ixtiyoriy) = faqat shu raqamlardan qabul qilish, masalan `996555123456`
   - `WA_TOKEN` (ixtiyoriy) = doimiy kirish tokeni (System user token). Qo'shilsa, sotuvchiga
     "✅ Panelga yozildi: sotildi 40, qoldi 15" deb javob qaytadi.
5. Meta: **WhatsApp → Configuration → Webhook → Edit**:
   - Callback URL: `https://talas-grill-push.<nom>.workers.dev/wa`
   - Verify token: 4-qadamdagi `WA_VERIFY_TOKEN`
   - **Verify and save**, so'ng **Webhook fields → messages → Subscribe**.
6. Sotuvchi telefoniga bot raqamini "Talas hisobot" deb saqlasin va hisobotni shu raqamga yozsin.
7. Panel: admin → **Sozlamalar → WhatsApp hisobi** → "avtomatik olish" belgilangan bo'lsin. Direktor yoki admin
   paneli ochiq bo'lganda xabarlar har daqiqada olinadi va bazaga yoziladi (ochilganda darhol).

Tekshirish: `https://talas-grill-push.<nom>.workers.dev/` ochilsa `"whatsapp": true` ko'rinishi kerak.
Xabar kelmasa: Meta ilovasini **Live** rejimiga o'tkazing (Privacy policy URL so'rasa, sayt manzilini qo'ying).
