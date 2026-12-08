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
