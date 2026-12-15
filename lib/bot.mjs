export const keyboard = {
  keyboard: [
    [{text: "💳 NFC vizit kartı"}, {text: "🌐 Mini sayt"}],
    [{text: "💰 Qiymətlər"}, {text: "📸 Nümunə"}],
    [{text: "🛒 Sifariş ver"}, {text: "📞 Əlaqə"}]
  ], resize_keyboard: true
};
const info = {
  "💳 NFC vizit kartı": "💳 NFC vizit kartı ilə uyğun telefonda mini saytınızı bir toxunuşla aça bilərsiniz.",
  "🌐 Mini sayt": "🌐 Mini saytda xidmətləriniz, telefonunuz, WhatsApp və sosial şəbəkələriniz ola bilər.",
  "💰 Qiymətlər": "💰 Qiymət kart sayından asılıdır. Təklif almaq üçün 🛒 Sifariş ver bölməsini seçin.",
  "📸 Nümunə": "📸 https://rvid.online/",
  "📞 Əlaqə": "📞 WhatsApp: https://wa.me/994993999711"
};
export async function handle(update, send, adminId, askAI) {
  const m = update.message;
  if (!m || m.chat?.type !== "private" || typeof m.text !== "string") return;
  const id = m.chat.id, text = m.text.trim();
  const reply = text => send({chat_id: id, text, reply_markup: keyboard});
  if (text.split(/\s/)[0].split("@")[0] === "/start")
    return reply("Salam! 👋 Mən RVSTUDIO-nun AI köməkçisiyəm. Bölməni seçin və ya sualınızı yazın. Suallar AI xidməti ilə emal oluna bilər.");
  if (text === "/id") return reply("Telegram ID: " + id);
  if (Object.hasOwn(info, text)) return reply(info[text]);
  if (text === "🛒 Sifariş ver")
    return reply("Müraciət üçün bu formatda yazın:\n/order Ad | Telefon | Kart sayı\nGöndərdikdə məlumatlarınız RVSTUDIO-ya ötürüləcək.");
  if (text.startsWith("/order ")) {
    const parts = text.slice(7).split("|").map(x => x.trim());
    if (parts.length !== 3 || !parts[0] || parts[0].length > 100 ||
        !/^\+?[\d ()-]{7,25}$/.test(parts[1]) ||
        parts[1].replace(/\D/g, "").length < 7 ||
        !/^\d{1,5}$/.test(parts[2]) || Number(parts[2]) < 1)
      return reply("Zəhmət olmasa, formatı yoxlayın:\n/order Ad | Telefon | Kart sayı");
    if (!adminId) return reply("Sifariş xidməti hazırda aktiv deyil.");
    await send({chat_id: adminId, text: "🆕 Yeni müraciət\nAd: " + parts[0] +
      "\nTelefon: " + parts[1] + "\nKart sayı: " + parts[2] + "\nTelegram ID: " + id});
    return reply("✅ Müraciətiniz göndərildi. Təşəkkür edirik!");
  }
  if (askAI && text && !text.startsWith("/")) {
    try { return await reply(await askAI(text)); }
    catch { return reply("Hazırda AI cavabı əlçatan deyil. WhatsApp: https://wa.me/994993999711"); }
  }
  return reply("Aşağıdan bölməni seçin.");
}
