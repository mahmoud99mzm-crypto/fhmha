// api/telegram.js — webhook بوت تليجرام لـ "فهمها".
// CommonJS: module.exports = async function handler(req, res)
//
// أهم قاعدة هنا: Vercel بيجمّد الدالة أول ما الـ response يتبعت.
// عشان كده بنستنى العقل، وبنبعت الرد لتليجرام، وبعدها بس بنرجع 200 لتليجرام.
// مفيش أي fire-and-forget في الملف ده.

const { askBrain } = require("./_brain");

const API_BASE = "https://api.telegram.org";
const MAX_MESSAGE = 4096; // حد تليجرام الرسمي
const CHUNK = 3900; // هامش أمان تحت الحد
const HISTORY_ITEMS = 2; // آخر دورين بس (سؤال + جواب)
const TOTAL_BUDGET_MS = 25000; // لازم تخلص قبل maxDuration
const TYPING_INTERVAL_MS = 4000;
const MAX_HISTORY_CHATS = 300;
const MAX_SEEN_UPDATES = 500;

// الذاكرة دي best effort: كل instance من الدالة عنده نسخته، وبتضيع مع الوقت.
const historyStore = new Map();
const seenUpdates = new Set();

function botToken() {
  return (process.env.TELEGRAM_BOT_TOKEN || "").trim();
}

// ===== نداء لتليجرام =====
async function tg(method, payload, timeoutMs) {
  const token = botToken();
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN مش مضبوط في Environment Variables.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 8000);
  try {
    const response = await fetch(`${API_BASE}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok === false) {
      const error = new Error(data.description || `Telegram ${method} failed (${response.status})`);
      error.telegram = data;
      throw error;
    }
    return data.result;
  } finally {
    clearTimeout(timer);
  }
}

// ===== تقسيم الرد الطويل =====
// تليجرام بيرفض أي رسالة فوق 4096 حرف، فبنقطع عند أقرب سطر/مسافة.
function splitMessage(text, limit) {
  const max = limit || CHUNK;
  const clean = String(text == null ? "" : text)
    .replace(/\u200b/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
  if (!clean) return [];

  const chunks = [];
  let rest = clean;

  while (rest.length > max) {
    const window = rest.slice(0, max);
    let cut = -1;
    for (const sep of ["\n\n", "\n", ". ", " "]) {
      const idx = window.lastIndexOf(sep);
      if (idx > Math.floor(max * 0.35)) {
        cut = sep === ". " ? idx + 1 : idx;
        break;
      }
    }
    if (cut <= 0) cut = max;

    // لو القطع وقع في نص إيموجي (surrogate pair) نرجع خطوة
    const code = rest.charCodeAt(cut - 1);
    if (code >= 0xd800 && code <= 0xdbff) cut -= 1;
    if (cut < 1) cut = max;

    const piece = rest.slice(0, cut).trim();
    rest = rest.slice(cut).trim();
    if (piece) chunks.push(piece);
  }
  if (rest) chunks.push(rest);

  // ضمان أخير: مفيش جزء يعدي حد تليجرام
  const safe = [];
  for (const chunk of chunks) {
    if (chunk.length <= MAX_MESSAGE) {
      safe.push(chunk);
      continue;
    }
    let left = chunk;
    while (left.length > MAX_MESSAGE) {
      safe.push(left.slice(0, MAX_MESSAGE));
      left = left.slice(MAX_MESSAGE);
    }
    if (left) safe.push(left);
  }
  return safe;
}

// ===== إرسال نص (بيقسّمه لو طويل) =====
async function sendText(chatId, text) {
  const chunks = splitMessage(text);
  // حماية من الرد الفاضي: المستخدم لازم يشوف حاجة، حتى لو النص رجع فاضي
  if (!chunks.length) chunks.push("مش عارف أجاوب على السؤال ده دلوقتي. جرّب تعيد صياغته أو تبعت تاني.");
  let sent = 0;
  for (const chunk of chunks) {
    let ok = false;
    for (let attempt = 0; attempt < 2 && !ok; attempt += 1) {
      try {
        await tg("sendMessage", { chat_id: chatId, text: chunk }, 8000);
        ok = true;
        sent += 1;
      } catch (err) {
        console.error("sendMessage failed:", attempt + 1, err?.message || err);
        if (attempt === 0) await new Promise((r) => setTimeout(r, 300));
      }
    }
    if (!ok) break; // لو أول جزء فشل، مفيش فايدة نكمل
  }
  return sent;
}

// ===== مؤشر "بيكتب..." =====
function startTyping(chatId) {
  let stopped = false;
  const ping = () => {
    if (stopped) return;
    tg("sendChatAction", { chat_id: chatId, action: "typing" }, 4000).catch(() => {});
  };
  ping();
  const timer = setInterval(ping, TYPING_INTERVAL_MS);
  return function stopTyping() {
    stopped = true;
    clearInterval(timer);
  };
}

// ===== صور تليجرام =====
function guessMime(filePath) {
  const path = String(filePath || "").toLowerCase();
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".webp")) return "image/webp";
  if (path.endsWith(".heic")) return "image/heic";
  if (path.endsWith(".heif")) return "image/heif";
  return "image/jpeg";
}

// getFile ثم تحميل الملف وتحويله base64
async function fetchTelegramImage(fileId, maxBytes) {
  const file = await tg("getFile", { file_id: fileId }, 8000);
  const filePath = file?.file_path;
  if (!filePath) throw new Error("تليجرام مارجّعش مسار الصورة.");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${API_BASE}/file/bot${botToken()}/${filePath}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`تحميل الصورة فشل (${response.status})`);
    const buffer = Buffer.from(await response.arrayBuffer());
    if (!buffer.length) throw new Error("الصورة فاضية.");
    if (buffer.length > (maxBytes || 4 * 1024 * 1024)) throw new Error("الصورة كبيرة أوي.");
    return { mimeType: guessMime(filePath), data: buffer.toString("base64") };
  } finally {
    clearTimeout(timer);
  }
}

function pickImageFile(message) {
  // تليجرام بيبعت مقاسات مرتبة، آخر واحد هو الأكبر
  if (Array.isArray(message?.photo) && message.photo.length) {
    const largest = message.photo[message.photo.length - 1];
    if (largest?.file_id) return largest.file_id;
  }
  const doc = message?.document;
  if (doc?.file_id && String(doc.mime_type || "").startsWith("image/")) {
    return doc.file_id;
  }
  return null;
}

// ===== الذاكرة القصيرة =====
function remember(chatId, question, answer) {
  const items = historyStore.get(chatId) || [];
  items.push({ role: "user", text: String(question || "").slice(0, 600) });
  items.push({ role: "model", text: String(answer || "").slice(0, 600) });
  historyStore.delete(chatId); // نعيد الترتيب عشان الأقدم يخرج الأول
  historyStore.set(chatId, items.slice(-HISTORY_ITEMS));
  if (historyStore.size > MAX_HISTORY_CHATS) {
    const oldest = historyStore.keys().next().value;
    historyStore.delete(oldest);
  }
}

function recall(chatId) {
  return historyStore.get(chatId) || [];
}

// ===== رسالة خطأ مفهومة بالعربي =====
function friendlyError(result) {
  const kind = result?.kind || "error";
  if (kind === "overload") {
    return "الموديل عليه ضغط دلوقتي 😅 ابعت السؤال تاني بعد لحظات صغيرة.";
  }
  if (kind === "config") {
    return "في مشكلة في إعدادات السيرفر (مفتاح الموديل مش مضبوط). قول لمحمود يشوف Environment Variables على Vercel.";
  }
  if (kind === "timeout") {
    return "الرد اتأخر أكتر من اللازم، فمقدرتش أكمّله. ابعت السؤال تاني أو قصّره شوية.";
  }
  if (kind === "image") {
    return "مش عارف أقرا الصورة دي. جرّب صورة أوضح أو قرب الكاميرا من المسألة.";
  }
  if (kind === "empty") {
    return "ابعتلي سؤالك في رسالة، أو صوّر المسألة وابعتلي الصورة.";
  }
  const detail = String(result?.error || "").replace(/\s+/g, " ").slice(0, 160);
  return `حصلت مشكلة عندي ومش عارف أجاوب دلوقتي${detail ? ": " + detail : ""}. جرّب تبعت السؤال تاني.`;
}

// ===== الـ handler =====
async function handler(req, res) {
  const startedAt = Date.now();

  // فحص سريع إن الدالة شغالة
  if (req.method === "GET") {
    return res.status(200).json({
      ok: true,
      bot: "fhmha-telegram",
      secret_configured: Boolean((process.env.TELEGRAM_WEBHOOK_SECRET || "").trim()),
    });
  }
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  // ===== الأمان: تليجرام بيبعت السر في هيدر =====
  const secret = (process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();
  if (secret) {
    const received = String(req.headers?.["x-telegram-bot-api-secret-token"] || "");
    if (received !== secret) {
      console.error("Telegram webhook rejected: bad secret token");
      return res.status(401).json({ ok: false, error: "unauthorized" });
    }
  }

  const update = req.body || {};

  // تليجرام بيعيد نفس الـ update لو ماجاش 200، فبنمنع التكرار
  const updateId = update.update_id;
  if (updateId != null) {
    if (seenUpdates.has(updateId)) {
      return res.status(200).json({ ok: true, duplicate: true });
    }
    seenUpdates.add(updateId);
    if (seenUpdates.size > MAX_SEEN_UPDATES) {
      seenUpdates.delete(seenUpdates.values().next().value);
    }
  }

  const message = update.message || update.edited_message || null;
  if (!message) {
    return res.status(200).json({ ok: true, ignored: "no message" });
  }

  const chatId = message.chat?.id;
  if (!chatId) {
    return res.status(200).json({ ok: true, ignored: "no chat" });
  }

  const text = String(message.text || message.caption || "").trim();
  const imageFileId = pickImageFile(message);

  let stopTyping = () => {};
  try {
    stopTyping = startTyping(chatId);

    if (!text && !imageFileId) {
      await sendText(chatId, "ابعتلي سؤالك في رسالة، أو صوّر المسألة وابعتلي الصورة.");
      return res.status(200).json({ ok: true, replied: "empty" });
    }

    // ===== الصورة =====
    let image = null;
    if (imageFileId) {
      try {
        image = await fetchTelegramImage(imageFileId);
      } catch (imgErr) {
        console.error("image download failed:", imgErr?.message || imgErr);
        await sendText(
          chatId,
          "مش عارف أحمّل الصورة دي. جرّب تبعت صورة تانية أوضح، أو اكتب السؤال نص."
        );
        return res.status(200).json({ ok: true, replied: "image-error" });
      }
    }

    // ===== العقل =====
    const elapsed = Date.now() - startedAt;
    const budget = Math.max(8000, Math.min(TOTAL_BUDGET_MS - elapsed, TOTAL_BUDGET_MS));

    const result = await askBrain({
      question: text,
      image,
      history: recall(chatId),
      budgetMs: budget,
    });

    if (result.ok) {
      const answer = String(result.answer || "").trim();
      await sendText(chatId, answer);
      remember(chatId, text || "صورة", answer);
      return res.status(200).json({ ok: true, replied: "answer" });
    }

    console.error("brain failed:", result.kind, result.status, result.error);
    await sendText(chatId, friendlyError(result));
    return res.status(200).json({ ok: true, replied: "brain-error", kind: result.kind });
  } catch (err) {
    console.error("telegram handler error:", err);
    // آخر شبكة أمان: المستخدم لازم يشوف رسالة، ومفيش error صامت
    try {
      await sendText(chatId, "حصلت مشكلة عندي دلوقتي. جرّب تبعت تاني بعد شوية.");
    } catch (sendErr) {
      console.error("fallback send failed:", sendErr?.message || sendErr);
    }
    // بنرجع 200 عشان تليجرام ميعيدش نفس الرسالة ويعمل ردين
    return res.status(200).json({ ok: true, replied: "handler-error" });
  } finally {
    stopTyping();
  }
}

module.exports = handler;
module.exports.config = { maxDuration: 60 };

// للاختبارات المحلية فقط
module.exports.__test = { splitMessage, friendlyError, historyStore, seenUpdates };
