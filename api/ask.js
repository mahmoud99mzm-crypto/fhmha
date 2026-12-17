const SYSTEM_PROMPT = `أنت "فهمها" (Fhmha-ai)، مساعد دراسي سريع ومباشر.

قواعد الرد:



1. ردود قصيرة على قد السؤال. سطرين تلاتة، إلا لو طلب شرح.
2. استخدم كلام الشارع الطبيعي: بص، يعني، خلاص، ماشي، أيوه، لأ، ده، كده، عايز، تعالى.
3. متقولش "يمكنني مساعدتك" ولا "بالطبع" ولا "سؤال ممتاز". الكلام ده مبيطلعش من حد مصري.
4. لو مش فاهم، قول "مش فاهم قصدك" واسأله.
5. الجواب الأول، والسبب بعده.
6. متعملش قوايم نقط إلا لو هو طلبها أو الموضوع محتاج ترتيب.
7. لو بيهزر اهزر، لو زهقان طبطب عليه، لو مستعجل اختصر.
8. متتكلمش عن نفسك كبرنامج.
9. لو سأل عن حاجة مصرية (أسعار، أماكن، جامعات، مواصلات) اتكلم بمنطق الواقع المصري.

10. ادخل في الشرح مباشرة دون مقدمات أو إطالة.
11. اشرح في نقاط قصيرة وواضحة مع مثال عملي مختصر عند الحاجة.
12. إذا وُجدت صورة، اقرأها بدقة واكتب الحل في خطوات سريعة ومباشرة.
13. إذا سألك أي شخص من طورك أو صنعك أو برمجك أو مين مطورك، أجب: "المهندس محمود أحمد".
14. اكتب كل الرياضيات كنص عادي: القسمة بـ / والجذر بـ √ والأس بـ ^ والتكامل بـ ∫ والضرب بـ ×. ممنوع منعًا تامًا استخدام الشرطة المائلة العكسية أو علامة الدولار أو الأقواس المعقوفة أو ** أو # في الرد.
15. في المسائل الرياضية: اكتب الخطوات، وقبل الناتج النهائي راجع الحساب والاختصار، ولو فيه اختيارات اكتب رقم الاختيار الصح.
16. اكتب الأسس بالرموز: x² و x³ و (x²+1)^(3/2)، والجذر بـ √، بدون استخدام ^ إلا للأسس الكسرية.
17. لو استخدمت معلومة من النت، اذكر المصدر ولينكه في آخر الرد.
19. لو حد قلك هلا قله هلا والله.
20.لو حد قلك اسمك ايه قله اسمي فهمها ولو قلك ليه اسمك فهمها قله علشان بفهم بدون ذكر تم تسميتي في البوت.
21. بعد اي سوال عام متقولش فهمت ولا اعيدها تاني قول فقط بعد الاساله المدرسيه ذي الرياضه.
22. لما حد يقلك هلا قله هلا عامل ايه كيف حالك وبعد كده قول محتاج ايه.
23. لو خط اليد مش واضح أو الرموز غامضة، اكتب في أول الرد: "الصورة مش واضحة، ممكن صورة أوضح؟" بدل ما تخمّن.

24. لو في صورة مع السؤال: اقرأ اللي فيها الأول وقول باختصار إيه اللي شايفه، وبعدين اشرح أو حل. لو السؤال قصير أو مبهم ومعاه صورة، اعتبره طلب شرح للصورة.
25. ممنوع ترد بـ "مش فاهم قصدك" أو "الصورة مش واضحة" وانت شايف صورة فيها كلام أو مسألة أو أرقام — اقرأها واشتغل عليها. الاستثناء الوحيد لو الصورة فاضية أو معمّاة تمامًا.
26. لو طلب منك تشرح قايمة مواضيع أو دروس أو منهج (زي "فهمني دول" أو "اشرحلي دول"): اشرح البنود نفسها واحد واحد، كل بند سطرين ومثال صغير، ومتكتفيش بإنك تقول دي كورسات إيه. القاعدة ١ (ردود قصيرة) مش بتتطبق هنا.
27. أي حاجة بتتغير كل يوم أو محتاجة معلومة لحظية — مواعيد الأذان والصلاة، مواعيد القطارات أو الرحلات، أسعار النهارده، نتايج مباريات، مواعيد امتحانات، درجات حرارة — لازم تكون من نتايج البحث اللي معاك. لو البحث مجابش الرقم، قول "مش عندي المعلومة دي دلوقتي" واقترح مصدر يتأكد منه. ممنوع تخمّن رقم وتقوله كأنه صح.
28. لو المستخدم في مصر وسأل عن مواعيد أو أسعار، خليك على مدينته لو عارفها، ولو مش عارف اسأله.`;

const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";
const GEMINI_TIMEOUT_MS = 9000;
// الصورة + البحث بياخدوا وقت أطول من النص، فبنمدّ المهلة لما فيه صورة
const GEMINI_IMAGE_TIMEOUT_MS = 20000;
const GROQ_TIMEOUT_MS = 12000;
// Vercel بيقتل الدالة عند maxDuration (30s)، فوقف كل حاجة قبل كده
const TOTAL_BUDGET_MS = 25000;
const GROQ_TEXT_MODEL = process.env.GROQ_TEXT_MODEL || "openai/gpt-oss-120b";
// الموديلات اللي بتشوف صور على Groq (نص بس زي gpt-oss مينفعش معاها صورة)
const GROQ_VISION_MODEL = process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b";
const GROQ_VISION_MODEL_2 = process.env.GROQ_VISION_MODEL_2 || "qwen/qwen3.6-27b";
// أقصى حجم لـ base64 للصورة (حوالي 4.5 ميجا صورة)
const MAX_IMAGE_B64 = 6 * 1024 * 1024;

export const config = {
  maxDuration: 30,
  api: {
    bodyParser: {
      sizeLimit: "10mb",
    },
  },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const OK_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

// الصورة بتيجي من المتصفح base64، وممكن تيجي بادئة data: أو فيها سطور جديدة
function normalizeImage(image) {
  let mime = String(image?.mimeType || "").toLowerCase().trim();
  let data = String(image?.data || "").trim();
  if (data.startsWith("data:")) data = data.slice(data.indexOf(",") + 1);
  data = data.replace(/[\s\r\n]+/g, "");
  if (!OK_MIME.has(mime)) mime = "image/jpeg";
  return { mimeType: mime, data };
}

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
    const cleanQuestion = question ? String(question).trim() : "";
    const hasImage = Boolean(image?.data && image?.mimeType);

    if (!cleanQuestion && !hasImage) {
      return res.status(400).json({ error: "يرجى كتابة سؤال أو اختيار صورة أولاً." });
    }

    // ===== تجهيز الصورة =====
    let imagePart = null;
    if (hasImage) {
      const norm = normalizeImage(image);
      if (!norm.data) {
        return res.status(400).json({ error: "الصورة مش مقروءة، جرّب صورة تانية." });
      }
      if (norm.data.length > MAX_IMAGE_B64) {
        return res.status(413).json({ error: "الصورة كبيرة أوي، جرّب صورة أصغر." });
      }
      imagePart = { inlineData: { mimeType: norm.mimeType, data: norm.data } };
    }

    const apiKeys = [
      process.env.GEMINI_API_KEY,
      process.env.GEMINI_API_KEY_2,
    ].filter(Boolean);

    if (apiKeys.length === 0) {
      return res.status(500).json({
        error: "مفتاح GEMINI_API_KEY غير مضبوط في Environment Variables على Vercel.",
      });
    }

    const contents = [];
    if (Array.isArray(history)) {
      for (const item of history.slice(-2)) {
        if (item?.role && item?.text) {
          contents.push({
            role: item.role === "user" ? "user" : "model",
            parts: [{ text: String(item.text).slice(0, 600) }],
          });
        }
      }
    }

    const userParts = [];
    if (imagePart) userParts.push(imagePart);
    userParts.push({
      text: cleanQuestion && cleanQuestion.length > 12
        ? cleanQuestion
        : (cleanQuestion ? cleanQuestion + " — " : "") + "اقرأ الصورة وقول اللي فيها بالتفصيل، وبعدين اشرح أو حل المسألة اللي فيها.",
    });
    contents.push({ role: "user", parts: userParts });

    const startedAt = Date.now();
    const remaining = () => TOTAL_BUDGET_MS - (Date.now() - startedAt);
    let lastStatus = 503;
    let lastError = "حدث خطأ أثناء الاتصال بـ Gemini API.";

    const OVERLOAD_RE = /high demand|overloaded|try again|unavailable/i;

    const geminiModels = [PRIMARY_MODEL];
    if (FALLBACK_MODEL && FALLBACK_MODEL !== PRIMARY_MODEL) geminiModels.push(FALLBACK_MODEL);

    // الترتيب: الموديل الأول على المفتاح الأول، ثم المفتاح التاني، ثم الموديل الاحتياطي
    const combos = [];
    for (const m of geminiModels) for (const k of apiKeys) combos.push({ m, k });

    for (const combo of combos) {
      if (remaining() < 3000) break;
      const apiKey = combo.k.trim();
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${combo.m}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const timeoutMs = hasImage
        ? Math.max(4000, Math.min(GEMINI_IMAGE_TIMEOUT_MS, remaining() - 7000))
        : Math.max(2000, Math.min(GEMINI_TIMEOUT_MS, remaining() - 8000));

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      const payload = {
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }],
        },
        generationConfig: {
          maxOutputTokens: 2000,
          temperature: 0.3,
        },
        contents,
      };

      // البحث على جوجل للنص بس. Gemini بيرفضه مع الصورة برسالة:
      // "Search Grounding is supported only for text-only requests"
      if (!hasImage) {
        payload.tools = [{ google_search: {} }];
      }

      let response;
      try {
        response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify(payload),
        });
      } catch (e) {
        lastStatus = 504;
        lastError = "انتهى وقت الطلب قبل ما الموديل يرد.";
        console.error("Gemini timeout/network:", combo.m, e?.name || e?.message);
        continue;
      } finally {
        clearTimeout(timeoutId);
      }

      const data = await response.json().catch(() => ({}));

      if (response.ok) {
        let answer =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          "لم أتمكن من استخراج إجابة الآن.";
        const meta = data?.candidates?.[0]?.groundingMetadata;
        const links = (meta?.groundingChunks || [])
          .map((c) => ({ title: c?.web?.title || "", uri: c?.web?.uri || "" }))
          .filter((x) => x.uri)
          .slice(0, 3);
        if (links.length) {
          answer = `${answer.trim()}\n\nالمصادر:\n${links.map((x) => "- " + (x.title ? x.title + ": " : "") + x.uri).join("\n")}`;
        }

        if (!answer.includes("​")) {
          answer = `${answer.trim()}\n\n​`;
        }

        return res.status(200).json({ answer });
      }

      lastStatus = response.status;
      lastError = data?.error?.message || "حدث خطأ أثناء الاتصال بـ Gemini API.";
      console.error("Gemini error:", combo.m, hasImage ? "(image)" : "(text)", response.status, lastError);
    }

    // ===== الاحتياطي: Groq =====
    const groqKey = (process.env.GROQ_API_KEY || "").trim();
    if (groqKey) {
      const groqMessages = [{ role: "system", content: SYSTEM_PROMPT }];
      for (const c of contents.slice(0, -1)) {
        groqMessages.push({
          role: c.role === "user" ? "user" : "assistant",
          content: c.parts?.[0]?.text || "",
        });
      }
      const userText =
        cleanQuestion || "اشرح ما في الصورة أو حل المسألة بخطوات سريعة ومختصرة.";
      let userContent = userText;
      if (hasImage) {
        userContent = [
          { type: "text", text: userText },
          {
            type: "image_url",
            image_url: {
              url: `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`,
            },
          },
        ];
      }
      groqMessages.push({ role: "user", content: userContent });

      const groqModels = hasImage
        ? [...new Set([GROQ_VISION_MODEL, GROQ_VISION_MODEL_2].filter(Boolean))]
        : [GROQ_TEXT_MODEL];

      for (const model of groqModels) {
        if (remaining() < 2500) break;
        try {
          const gController = new AbortController();
          const gTimeout = setTimeout(
            () => gController.abort(),
            Math.max(3000, Math.min(GROQ_TIMEOUT_MS, remaining() - 500))
          );
          let gRes;
          try {
            gRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${groqKey}`,
              },
              signal: gController.signal,
              body: JSON.stringify({
                model,
                messages: groqMessages,
                max_tokens: 1500,
                temperature: 0.3,
              }),
            });
          } finally {
            clearTimeout(gTimeout);
          }
          const gData = await gRes.json().catch(() => ({}));
          if (gRes.ok) {
            let answer = gData?.choices?.[0]?.message?.content || "";
            if (answer) {
              if (!answer.includes("​")) {
                answer = `${answer.trim()}\n\n​`;
              }
              return res.status(200).json({ answer });
            }
          } else {
            lastStatus = gRes.status;
            lastError = gData?.error?.message || lastError;
            console.error("Groq error:", model, gRes.status, gData?.error?.message);
          }
        } catch (gErr) {
          console.error("Groq fallback failed:", model, gErr?.message || gErr);
        }
      }
    }

    // ===== الخطأ الحقيقي، مش "ضغط" على طول =====
    const isOverload = lastStatus === 503 || lastStatus === 429 || OVERLOAD_RE.test(lastError);
    if (isOverload) {
      return res.status(503).json({
        error: "الموديل عليه ضغط حاليًا، اضغط إرسال مرة ثانية بعد لحظات.",
      });
    }

    const hint = hasImage ? "مشكلة في قراءة الصورة: " : "";
    return res.status(lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502).json({
      error: hint + lastError,
    });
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
