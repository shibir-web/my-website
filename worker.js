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
        if (customText && String(customText).trim()) {
          return String(customText).trim();
        }
        let msg = `🔔 আপনার সাথে একজন স্টুডেন্ট চ্যাট করতে চাচ্ছে!\n👤 নাম: ${studentName}\n`;
        if (studentEmail) {
          msg += `📧 ইমেইল: ${studentEmail}\n`;
        }
        msg += `🕒 সময়: ${timeText}`;
        return msg;
      };

      const sendToTelegram = async (textToSend) => {
        const token = (env.TELEGRAM_BOT_TOKEN || "").trim();
        const chatId = (env.TELEGRAM_CHAT_ID || "").trim();

        if (!token || !chatId) {
          return { ok: false, error: "Missing token or chat id" };
        }

        const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: textToSend,
          }),
        });

        const tgBody = await tgRes.text();

        if (!tgRes.ok) {
          console.error("Telegram API Error:", tgRes.status, tgBody);
          return { ok: false, status: tgRes.status, error: tgBody };
        }

        return { ok: true };
      };

      // ---- অ্যাডমিনকে টেলিগ্রামে সরাসরি নোটিফাই ----
      if (
        data.mode === "telegram" ||
        data.mode === "admin_alert" ||
        data.notifyAdmin === true
      ) {
        const tgResult = await sendToTelegram(buildTelegramMessage(data.text));
        if (!tgResult.ok) {
          return json(
            {
              ok: false,
              telegramStatus: tgResult.status,
              telegramError: tgResult.error,
            },
            502
          );
        }
        return json({ ok: true, channel: "telegram" });
      }

      // ---- AI চ্যাট (শুধু gemini-3.5-flash-lite) ----
      const userPrompt = String(data.message || data.prompt || data.text || "").trim();
      if (!userPrompt) {
        return json({ ok: false, error: "Empty message" }, 400);
      }

      const geminiApiKey = (env.GEMINI_API_KEY || "").trim();
      if (!geminiApiKey) {
        return json({ ok: false, error: "GEMINI_API_KEY missing" }, 500);
      }

      const defaultSystemPrompt =
        "তুমি MEDIX FORUM ও Cornea Help Center-এর বন্ধুসুলভ, সহায়ক ও আন্তরিক AI সহকারী। " +
        "ছাত্রছাত্রীরা তোমাকে পড়াশোনা, বিভাগসমূহ, বিষয় ও বই, ৩ডি অ্যানাটমি মডেল, সাপ্তাহিক পরীক্ষা, " +
        "নোটিশ, যোগাযোগ কিংবা মনের যেকোনো প্রশ্ন করতে পারে। " +
        "ওয়েবসাইটে বিভাগসমূহ, বিষয় ও বই, ৩ডি মডেল, সাপ্তাহিক পরীক্ষা, নোটিশ ও যোগাযোগ সেকশন আছে; " +
        "প্রাসঙ্গিক হলে সেদিকে পথ দেখাও। " +
        "উত্তর দাও সহজ, স্পষ্ট, গুছিয়ে ও আন্তরিক বাংলায়, একজন কাছের বন্ধুর মতো। " +
        "কোনো তথ্য নিশ্চিত না জানলে বানিয়ে বলবে না; বলবে 'এটা নিয়ে অ্যাডমিনের সাথে কথা বললে ভালো হবে' " +
        "এবং 'অ্যাডমিনের সাথে কথা বলুন' বাটন চাপতে বলবে।";

      const systemInstruction = String(data.systemPrompt || "").trim() || defaultSystemPrompt;

      // আগের কথোপকথন (ঐচ্ছিক): history = [{role:"user"|"assistant"|"model", text:"..."}]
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

      contents.push({
        role: "user",
        parts: [{ text: userPrompt }],
      });

      const modelName = "gemini-3.5-flash-lite";

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiApiKey,
          },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            contents,
          }),
        }
      );

      const geminiData = await geminiRes.json().catch(() => ({}));

      if (!geminiRes.ok) {
        const errMsg = geminiData?.error?.message || `HTTP ${geminiRes.status}`;
        console.error(`Gemini API Error (${modelName}):`, geminiRes.status, JSON.stringify(geminiData));
        return json(
          {
            ok: false,
            model: modelName,
            error: `${modelName}: ${geminiRes.status} ${errMsg}`,
          },
          geminiRes.status || 502
        );
      }

      const aiReply =
        geminiData?.candidates?.[0]?.content?.parts
          ?.map((p) => p?.text || "")
          .join("")
          .trim() || "";

      if (!aiReply) {
        return json(
          {
            ok: false,
            model: modelName,
            error: `${modelName}: empty reply`,
          },
          502
        );
      }

      return json({
        ok: true,
        source: "gemini",
        model: modelName,
        reply: aiReply,
        text: aiReply,
      });
    } catch (err) {
      console.error("Worker Error:", err.message);
      return json({ ok: false, error: err.message }, 500);
    }
  },
};