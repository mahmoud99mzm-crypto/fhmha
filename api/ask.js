// api/ask.js — endpoint الموقع. العقل نفسه بقى في api/_brain.js
// الملف ده CommonJS بالكامل (مفيش export) عشان Vercel يبنيه كدالة مش كملف ثابت.

const { askBrain } = require("./_brain");

const ZWSP = "\u200b";

async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { question, image, history } = req.body || {};

    const result = await askBrain({ question, image, history });

    if (!result.ok) {
      return res.status(result.status || 502).json({ error: result.error });
    }

    let answer = result.answer;
    // نفس اللاحقة اللي كانت بتتضاف قبل كده (المسافة الصفرية اللي الواجهة بتعتمد عليها)
    if (!answer.includes(ZWSP)) {
      answer = `${answer.trim()}\n\n${ZWSP}`;
    }

    return res.status(200).json({ answer });
  } catch (err) {
    console.error("Handler error:", err);

    if (err?.name === "AbortError") {
      return res.status(504).json({
        error: "الرد أخذ وقتًا أطول من المتوقع، جرّب إرسال السؤال مرة أخرى.",
      });
    }

    return res.status(500).json({
      error: err?.message || "حدث خطأ داخلي في الخادم.",
      details: String(err),
    });
  }
}

module.exports = handler;
// مدة أقصى للدالة. لو Vercel ماقراهاش، ضيفها في vercel.json أو من الداشبورد.
module.exports.config = { maxDuration: 30 };
