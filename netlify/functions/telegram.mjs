import { timingSafeEqual } from "node:crypto";
import { handle } from "../../lib/bot.mjs";
import { askAI } from "../../lib/ai.mjs";

export default async function (req) {
  if (req.method !== "POST") return new Response("Method not allowed", {status: 405});
  const {TELEGRAM_BOT_TOKEN: token, TELEGRAM_WEBHOOK_SECRET: secret,
         TELEGRAM_CHAT_ID: adminId} = process.env;
  if (!token || !secret) return new Response("Not configured", {status: 503});
  const provided = Buffer.from(req.headers.get("x-telegram-bot-api-secret-token") || "");
  const expected = Buffer.from(secret);
  if (provided.length !== expected.length || !timingSafeEqual(provided, expected))
    return new Response("Forbidden", {status: 403});
  let update;
  try { update = await req.json(); }
  catch { return new Response("Invalid JSON", {status: 400}); }
  const send = async payload => {
    const res = await fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
      method: "POST", headers: {"Content-Type": "application/json"},
      body: JSON.stringify(payload), signal: AbortSignal.timeout(10000)
    });
    if (!res.ok) throw new Error("Telegram request failed");
  };
  try {
    await handle(update, send, adminId, (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY) ? askAI : null);
    return new Response("OK");
  } catch {
    return new Response("Delivery failed", {status: 502});
  }
}
