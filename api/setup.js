// api/setup.js — بتتفتح مرة واحدة بعد النشر عشان تسجّل الـ webhook عند تليجرام.
// CommonJS. مفتاح البوت بييجي من process.env.TELEGRAM_BOT_TOKEN ومش بيظهر في الصفحة.

const API_BASE = "https://api.telegram.org";

function publicBase(req) {
  const proto = String(req.headers?.["x-forwarded-proto"] || "https").split(",")[0].trim();
  const host = String(req.headers?.["x-forwarded-host"] || req.headers?.host || "")
    .split(",")[0]
    .trim();
  return host ? `${proto}://${host}` : "";
}

function mask(token) {
  if (!token) return "(مش موجود)";
  if (token.length <= 12) return "***";
  return `${token.slice(0, 8)}…${token.slice(-4)}`;
}

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function callTelegram(token, method, payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${API_BASE}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload || {}),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    return { httpStatus: response.status, data };
  } finally {
    clearTimeout(timer);
  }
}

function page({ ok, webhookUrl, secretConfigured, setWebhook, info }) {
  const color = ok ? "#0f6b4f" : "#a32121";
  const title = ok ? "تم تسجيل الـ webhook ✅" : "فيه مشكلة ❌";
  const pending = info?.pending_update_count;
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>إعداد بوت فهمها</title>
<style>
  body{font-family:system-ui,"Segoe UI",Tahoma,sans-serif;background:#f4f6f5;color:#15211d;margin:0;padding:28px 16px;line-height:1.8}
  .card{max-width:620px;margin:0 auto;background:#fff;border-radius:14px;padding:24px;box-shadow:0 6px 24px rgba(0,0,0,.07)}
  h1{font-size:20px;margin:0 0 16px;color:${color}}
  .row{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid #eef1f0;font-size:14px}
  .row b{min-width:130px;color:#4a5a54;font-weight:600}
  code{background:#f0f3f2;padding:2px 6px;border-radius:6px;font-size:13px;direction:ltr;display:inline-block;word-break:break-all}
  .note{background:#fff8e6;border:1px solid #f0dcae;border-radius:10px;padding:12px;font-size:13px;margin-top:16px}
  .err{background:#fdeaea;border-color:#f2c2c2}
  a{color:#0f6b4f}
</style>
</head>
<body>
<div class="card">
  <h1>${title}</h1>
  <div class="row"><b>لينك الـ webhook</b><code>${esc(webhookUrl)}</code></div>
  <div class="row"><b>السر (secret)</b><span>${secretConfigured ? "مضبوط ✅" : "مش مضبوط ⚠️"}</span></div>
  <div class="row"><b>رد setWebhook</b><span>${esc(setWebhook?.description || setWebhook?.error || "—")}</span></div>
  <div class="row"><b>آخر خطأ من تليجرام</b><span>${esc(info?.last_error_message || "مفيش")}</span></div>
  <div class="row"><b>رسايل مستنية</b><span>${pending == null ? "—" : esc(pending)}</span></div>
  ${
    secretConfigured
      ? ""
      : '<div class="note">TELEGRAM_WEBHOOK_SECRET مش مضبوط، فالـ endpoint بيقبل أي POST من أي حد يعرف اللينك. الأفضل تضيفه في Environment Variables وتعمل deploy جديد وبعدها تفتح الصفحة دي تاني.</div>'
  }
  ${
    ok
      ? '<div class="note">روح لتليجرام وابعت رسالة للبوت. لو ماردش، بص على Logs في Vercel.</div>'
      : '<div class="note err">اتأكد إن TELEGRAM_BOT_TOKEN صح وإنك عملت deploy بعد ما ضفته.</div>'
  }
</div>
</body>
</html>`;
}

async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const secret = (process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();
  const base = publicBase(req);
  const webhookUrl = base ? `${base}/api/telegram` : "";
  const wantsJson = Boolean(req.query && (req.query.format === "json" || "json" in req.query));

  if (!token) {
    const message = "TELEGRAM_BOT_TOKEN مش مضبوط. ضيفه في Environment Variables على Vercel واعمل deploy جديد.";
    if (wantsJson) return res.status(500).json({ ok: false, error: message });
    return res
      .status(500)
      .send(page({ ok: false, webhookUrl, secretConfigured: false, setWebhook: { error: message }, info: null }));
  }

  if (!webhookUrl) {
    const message = "مش عارف أستنتج لينك الموقع من الطلب. افتح الصفحة من الدومين بتاع Vercel نفسه.";
    if (wantsJson) return res.status(500).json({ ok: false, error: message });
    return res
      .status(500)
      .send(page({ ok: false, webhookUrl, secretConfigured: Boolean(secret), setWebhook: { error: message }, info: null }));
  }

  try {
    const payload = {
      url: webhookUrl,
      allowed_updates: ["message"],
      drop_pending_updates: true,
      max_connections: 40,
    };
    if (secret) payload.secret_token = secret;

    const setWebhook = await callTelegram(token, "setWebhook", payload);
    const infoCall = await callTelegram(token, "getWebhookInfo", {});
    const info = infoCall?.data?.result || null;

    const ok = Boolean(setWebhook?.data?.ok);
    const description = setWebhook?.data?.description || setWebhook?.data?.error || "";

    console.log("setWebhook:", ok, description, "url:", webhookUrl, "secret:", Boolean(secret));

    if (wantsJson) {
      return res.status(ok ? 200 : 500).json({
        ok,
        webhook_url: webhookUrl,
        secret_configured: Boolean(secret),
        bot_token: mask(token),
        set_webhook: setWebhook?.data || null,
        webhook_info: info,
      });
    }

    return res.status(ok ? 200 : 500).send(
      page({
        ok,
        webhookUrl,
        secretConfigured: Boolean(secret),
        setWebhook: { description, error: ok ? "" : description },
        info,
      })
    );
  } catch (err) {
    console.error("setup error:", err);
    const message = err?.message || "خطأ غير متوقع";
    if (wantsJson) return res.status(500).json({ ok: false, error: message });
    return res
      .status(500)
      .send(page({ ok: false, webhookUrl, secretConfigured: Boolean(secret), setWebhook: { error: message }, info: null }));
  }
}

module.exports = handler;
module.exports.config = { maxDuration: 20 };
