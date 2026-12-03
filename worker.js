export default {
  async fetch(request, env) {
    const allowedOrigin = (env.ALLOWED_ORIGIN || "https://shibir-web.github.io").trim();
    const corsHeaders = {
      "Access-Control-Allow-Origin": allowedOrigin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }
    if (request.method !== "POST") {
      return json({ ok: false, error: "Method not allowed" }, 405);
    }

    try {
      const data = await request.json().catch(() => ({}));
      const timeText = new Date().toLocaleString("bn-BD", { timeZone: "Asia/Dhaka" });
      const studentName = data.studentName || data.name || "একজন স্টুডেন্ট";
      const studentEmail = data.studentEmail || data.email || "";

      const buildTelegramMessage = (customText = "") => {
        if (customText && String(customText).trim()) return String(customText).trim();
        let msg = `🔔 আপনার সাথে একজন স্টুডেন্ট চ্যাট করতে চাচ্ছে!\n👤 নাম: ${studentName}\n`;
        if (studentEmail) msg += `📧 ইমেইল: ${studentEmail}\n`;
        msg += `🕒 সময়: ${timeText}`;
        return msg;
      };

      const sendToTelegram = async (textToSend) => {
        const token = (env.TELEGRAM_BOT_TOKEN || "").trim();
        const chatId = (env.TELEGRAM_CHAT_ID || "").trim();
        if (!token || !chatId) return { ok: false, error: "Missing token or chat id" };

        const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: chatId, text: textToSend }),
        });
        const tgBody = await tgRes.text();
        if (!tgRes.ok) {
          console.error("Telegram API Error:", tgRes.status, tgBody);
          return { ok: false, status: tgRes.status, error: tgBody };
        }
        return { ok: true };
      };

      // ---- অ্যাডমিনকে টেলিগ্রামে নোটিফাই ----
      if (data.mode === "telegram" || data.mode === "admin_alert" || data.notifyAdmin === true) {
        const tgResult = await sendToTelegram(buildTelegramMessage(data.text));
        if (!tgResult.ok) {
          return json(
            { ok: false, telegramStatus: tgResult.status, telegramError: tgResult.error },
            502
          );
        }
        return json({ ok: true, channel: "telegram" });
      }

      // ---- AI চ্যাট ----
      const userPrompt = String(data.message || data.prompt || data.text || "").trim();
      if (!userPrompt) return json({ ok: false, error: "Empty message" }, 400);

      const geminiApiKey = (env.GEMINI_API_KEY || "").trim();

      const defaultSystemPrompt =
        "তুমি Cornea Help Center-এর বন্ধুসুলভ AI সহকারী। ছাত্রছাত্রীরা তোমাকে যেকোনো প্রশ্ন করতে পারে। " +
        "ওয়েবসাইটে বিভাগসমূহ, বিষয় ও বই, ৩ডি মডেল, সাপ্তাহিক পরীক্ষা, নোটিশ ও যোগাযোগ সেকশন আছে; " +
        "প্রাসঙ্গিক হলে সেদিকে পথ দেখাও। উত্তর দাও সহজ, স্পষ্ট ও আন্তরিক বাংলায়, একজন বন্ধুর মতো, সংক্ষেপে। " +
        "কোনো তথ্য নিশ্চিত না জানলে বানিয়ে বলবে না; বলবে 'এটা নিয়ে অ্যাডমিনের সাথে কথা বললে ভালো হবে' " +
        "এবং 'অ্যাডমিনের সাথে কথা বলুন' বাটন চাপতে বলবে।";

      const systemInstruction = String(data.systemPrompt || "").trim() || defaultSystemPrompt;

      // আগের কথোপকথন (ঐচ্ছিক): history = [{role:"user"|"bot", text:"..."}]
      const contents = [];
      if (Array.isArray(data.history)) {
        for (const h of data.history.slice(-10)) {
          const t = String(h?.text || "").trim();
          if (!t) continue;
          contents.push({
            role: h.role === "user" ? "user" : "model",
            parts: [{ text: t }],
          });
        }
      }
      // শেষ প্রশ্নটা history-তে থাকলে বাদ দাও (নইলে দুবার যায়)
      while (
        contents.length &&
        contents[contents.length - 1].role === "user" &&
        contents[contents.length - 1].parts[0].text === userPrompt
      ) {
        contents.pop();
      }
      // history অবশ্যই user দিয়ে শুরু হতে হবে
      while (contents.length && contents[0].role !== "user") {
        contents.shift();
      }
      contents.push({ role: "user", parts: [{ text: userPrompt }] });

      const candidateModels = ["gemini-3.8-flash", "gemini-flash-latest", "gemini-2.5-flash"];
      let lastError = "";

      if (geminiApiKey) {
        for (const modelName of candidateModels) {
          try {
            const geminiRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "x-goog-api-key": geminiApiKey,
                },
                body: JSON.stringify({
                  systemInstruction: { parts: [{ text: systemInstruction }] },
                  contents,
                }),
              }
            );

            const geminiData = await geminiRes.json().catch(() => ({}));

            if (geminiRes.ok) {
              const aiReply =
                geminiData?.candidates?.[0]?.content?.parts
                  ?.map((p) => p?.text || "")
                  .join("")
                  .trim() || "";

              if (aiReply) {
                return json({
                  ok: true,
                  source: "gemini",
                  model: modelName,
                  reply: aiReply,
                  text: aiReply,
                });
              }
              lastError = `${modelName}: empty reply`;
            } else {
              lastError = `${modelName}: ${geminiRes.status} ${geminiData?.error?.message || ""}`;
              console.error(`Gemini API Error (${modelName}):`, geminiRes.status, JSON.stringify(geminiData));
            }
          } catch (geminiErr) {
            lastError = `${modelName}: ${geminiErr.message}`;
            console.error(`Gemini Fetch Error (${modelName}):`, geminiErr.message);
          }
        }
      } else {
        lastError = "GEMINI_API_KEY missing";
        console.error("GEMINI_API_KEY is missing in Worker secrets");
      }

      // ---- ফলব্যাক: AI ফেল করলে অ্যাডমিনকে জানাও ----
      const fallbackText =
        `📩 ওয়েবসাইট চ্যাটবট প্রশ্ন (AI ফলব্যাক):\n👤 নাম: ${studentName}\n❓ প্রশ্ন: ${userPrompt}\n🕒 সময়: ${timeText}`;
      const tgFallback = await sendToTelegram(fallbackText);

      return json({
        ok: true,
        source: "telegram_fallback",
        telegramSent: Boolean(tgFallback.ok),
        debug: lastError, // সমস্যা ধরতে সাহায্য করবে; ঠিক হয়ে গেলে এই লাইন মুছে দিতে পারো
        reply:
          "এখন আমি AI-এর সঙ্গে কানেক্ট করতে পারছি না, তবে আপনার প্রশ্নটি অ্যাডমিনের কাছে পাঠিয়ে দেওয়া হয়েছে। [কারণ: " + lastError + "]",
      });
    } catch (err) {
      console.error("Worker Error:", err.message);
      return json({ ok: false, error: err.message }, 500);
    }
  },
};