/* Sotuvchining WhatsApp xabaridan raqamlarni ajratish (panel ichida ham xuddi shu funksiya bor).
   "sotildi 40, qoldi 15, lavash 10" -> { sold: 40, left: 15, lavash: 10 }
   O'zbek (lotin/kirill), qirg'iz va rus so'zlarini tushunadi. Topilmasa {} qaytaradi. */
export function waParse(text) {
  const KW = [
    ["lavash", /^(lavash|лаваш)/], ["non", /^(non|нон|нан|хлеб|лепеш)/], ["sous", /^(sous|sos|соус)/],
    ["left", /^(qol|қол|кол|кал|ост|left)/], ["sold", /^(sot|сот|сат|прод|sold)/],
  ];
  const out = {};
  const clauses = String(text || "").toLowerCase().replace(/ё/g, "е").replace(/ў/g, "у").replace(/[ʻʼ'`‘’]/g, "")
    .split(/[\n,;!?]+|\.\s+|\s+(?:va|ва|и|жана|ham|хам|ҳам)\s+/);
  for (const cl of clauses) {
    const seq = [];
    for (const tok of cl.match(/\d+|[a-zа-яқғҳңөүұі]+/g) || []) {
      if (/^\d+$/.test(tok)) { seq.push({ n: Number(tok) }); continue; }
      const k = KW.find(([, re]) => re.test(tok)); if (k) seq.push({ k: k[0] });
    }
    /* Mahsulot so'zi (lavash) bilan "sotildi" birga kelsa, mahsulot muhimroq; "lavash qoldi" hisobga olinmaydi */
    const prod = seq.find(x => ["lavash", "non", "sous"].includes(x.k));
    if (prod && seq.some(x => x.k === "left")) continue;
    const items = prod ? seq.filter(x => x.k !== "sold") : seq;
    if (!items.length) continue;
    const kwFirst = items[0].k !== undefined;
    for (let i = 0; i < items.length; i++) {
      const a = items[i]; if (kwFirst ? a.k === undefined : a.n === undefined) continue;
      const b = items.slice(i + 1).find(x => (kwFirst ? x.n !== undefined : x.k !== undefined)); if (!b) break;
      const key = kwFirst ? a.k : b.k, n = kwFirst ? b.n : a.n;
      if (key && n >= 0 && n <= 5000 && out[key] === undefined) out[key] = n;
      i = items.indexOf(b);
    }
  }
  return out;
}
