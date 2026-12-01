/* Cloudflare Worker: sends a Telegram alert when a signed-in user messages the admin.
   Secrets to add in Cloudflare (Settings > Variables and Secrets):  TG_TOKEN  and  TG_CHAT_ID  */
const FIREBASE_API_KEY = "AIzaSyBOcqP74z2N5bxTKes4xfQmsPW5eGk5R0s";   // your public web apiKey
const ALLOWED_ORIGIN   = "https://shibir-web.github.io";              // your site (no path)
const SITE_LINK        = "https://shibir-web.github.io/my-website/#chat";

export default {
  async fetch(req, env) {
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Vary": "Origin"
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST") return new Response("Not found", { status: 404, headers: cors });
    if (req.headers.get("Origin") !== ALLOWED_ORIGIN) return new Response("Forbidden", { status: 403, headers: cors });

    // 1) Only real, signed-in users of your Firebase project are accepted
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token) return new Response("Unauthorized", { status: 401, headers: cors });
    const v = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_API_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token })
    });
    if (!v.ok) return new Response("Unauthorized", { status: 401, headers: cors });
    const user = ((await v.json()).users || [])[0];
    if (!user) return new Response("Unauthorized", { status: 401, headers: cors });

    // 2) Build and send the Telegram message
    let body = {};
    try { body = await req.json(); } catch (e) {}
    const name = String(body.name || user.displayName || "User").slice(0, 80);
    const text = String(body.text || "").slice(0, 300);
    const msg =
      (body.urgent ? "🔔 WANTS TO TALK TO YOU\n" : "💬 New chat message\n") +
      "From: " + name + "\nEmail: " + (user.email || "-") + "\n\n" + text + "\n\nReply: " + SITE_LINK;

    const tg = await fetch("https://api.telegram.org/bot" + env.TG_TOKEN + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: env.TG_CHAT_ID, text: msg, disable_web_page_preview: true })
    });
    return new Response(JSON.stringify({ ok: tg.ok }), {
      status: tg.ok ? 200 : 502,
      headers: { ...cors, "Content-Type": "application/json" }
    });
  }
};