/* Cloudflare Worker: sends a Telegram alert when a signed-in user messages the admin.
   Secrets in Cloudflare (Settings > Variables and Secrets):
   TG_TOKEN / TELEGRAM_BOT_TOKEN  and  TG_CHAT_ID / TELEGRAM_CHAT_ID */
const FIREBASE_API_KEY = "AIzaSyBOcqP74z2N5bxTKes4xfQmsPW5eGk5R0s";
const ALLOWED_ORIGIN   = "https://shibir-web.github.io";
const SITE_LINK        = "https://shibir-web.github.io/my-website/#chat";

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin"
    };

    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (req.method !== "POST") {
      return new Response("Not found", { status: 404, headers: cors });
    }

    if (req.headers.get("Origin") !== ALLOWED_ORIGIN) {
      return new Response("Forbidden", { status: 403, headers: cors });
    }

    // 1) Only real, signed-in users of your Firebase project are accepted
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      return new Response("Unauthorized", { status: 401, headers: cors });
    }

    const v = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_API_KEY,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token })
      }
    );

    if (!v.ok) {
      return new Response("Unauthorized", { status: 401, headers: cors });
    }

    const dataJson = await v.json().catch(() => ({}));
    const user = (dataJson.users || [])[0];
    if (!user) {
      return new Response("Unauthorized", { status: 401, headers: cors });
    }

    // 2) Build and send the Telegram message
    let body = {};
    try {
      body = await req.json();
    } catch (e) {}

    const name = String(body.name || user.displayName || "একজন স্টুডেন্ট").slice(0, 100);
    const email = String(user.email || "-").slice(0, 120);
    const text = String(body.text || "অ্যাডমিনের সঙ্গে কথা বলতে চাই।").slice(0, 1200);
    const timeText = new Date().toLocaleString("bn-BD", { timeZone: "Asia/Dhaka" });

    const msg =
      (body.urgent
        ? "🔔 আপনার সাথে একজন স্টুডেন্ট চ্যাট করতে চাচ্ছে!\n"
        : "💬 নতুন চ্যাট বার্তা এসেছে\n") +
      "👤 নাম: " + name + "\n" +
      "📧 ইমেইল: " + email + "\n" +
      "🕒 সময়: " + timeText + "\n\n" +
      "💬 বার্তা:\n" + text + "\n\n" +
      "🔗 চ্যাট প্যানেল: " + SITE_LINK;

    const tgToken = (env.TG_TOKEN || env.TELEGRAM_BOT_TOKEN || "").trim();
    const tgChatId = (env.TG_CHAT_ID || env.TELEGRAM_CHAT_ID || "").trim();

    if (!tgToken || !tgChatId) {
      return new Response(
        JSON.stringify({ ok: false, error: "Missing Telegram token or chat ID" }),
        { status: 500, headers: { ...cors, "Content-Type": "application/json" } }
      );
    }

    const tg = await fetch("https://api.telegram.org/bot" + tgToken + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: tgChatId,
        text: msg,
        disable_web_page_preview: true
      })
    });

    const tgText = await tg.text().catch(() => "");

    return new Response(
      JSON.stringify({ ok: tg.ok, telegram: tg.ok ? undefined : tgText }),
      {
        status: tg.ok ? 200 : 502,
        headers: { ...cors, "Content-Type": "application/json" }
      }
    );
  }
};
