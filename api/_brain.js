// عقل "فهمها" المشترك.
// اسم الملف بيبدأ بـ _ عشان Vercel ميحوّلهوش لدالة لوحده (دي قاعدة موثقة عند Vercel).
// api/ask.js (الموقع) و api/telegram.js (البوت) بيستوردوا الملف ده،
// فمفيش نسختين من البرومبت أو الموديلات يتفرقوا مع الوقت.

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
28. لو المستخدم في مصر وسأل عن مواعيد أو أسعار، خليك على مدينته لو عارفها، ولو مش عارف اسأله.
29. في المسائل الدراسية (رياضة، فيزيا، كيميا، أحياء، برمجة): اكتب الحل كامل بخطوات مرقّمة لحد الناتج، واشرح ليه كل خطوة، ومتختصرش. الطالب محتاج يفهم مش بس يشوف الجواب.
30. لو السؤال نظري في مادة، اشرح المفهوم بمثال عملي واحد على الأقل، وبعدها لو فيه صيغة أو قانون اكتبه واضح.
31. متقولش "دي إجابة من غير مصدر" في المسائل الدراسية — دي حسبة مش معلومة لحظية.`;

// أسئلة بتتحقق لحظيًا: لو الإجابة جت من غير مصدر، لازم ننبّه المستخدم
const LIVE_FACT_RE = /أذان|اذان|صلا[هة]|موعد|مواعيد|سعر|أسعار|اسعار|مباراة|ماتش|نتيجة|امتحان|درجات|طقس|الجو/;

// ===== إعدادات الموديلات والمهل (نفس أرقام النسخة اللي كانت في ask.js) =====
const PRIMARY_MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const FALLBACK_MODEL = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.5-flash-lite";
const GEMINI_TIMEOUT_MS = 9000;
// الصورة + البحث بياخدوا وقت أطول من النص، فبنمدّ المهلة لما فيه صورة
const GEMINI_IMAGE_TIMEOUT_MS = 20000;
const GROQ_TIMEOUT_MS = 12000;
// الميزانية الافتراضية للطلب كله. اللي بينادي (الموقع أو البوت) يقدر يقللها
const DEFAULT_BUDGET_MS = 25000;
const GROQ_TEXT_MODEL = process.env.GROQ_TEXT_MODEL || "openai/gpt-oss-120b";
// الموديلات اللي بتشوف صور على Groq (نص بس زي gpt-oss مينفعش معاها صورة)
const GROQ_VISION_MODEL = process.env.GROQ_VISION_MODEL || "qwen/qwen3.8-27b";
const GROQ_VISION_MODEL_2 = process.env.GROQ_VISION_MODEL_2 || "qwen/qwen3.6-27b";
// أقصى حجم لـ base64 للصورة (حوالي 4.5 ميجا صورة)
const MAX_IMAGE_B64 = 6 * 1024 * 1024;
// نفس الحد لكن بالبايت الخام، عشان البوت يرفض الصورة قبل ما يحمّلها
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const OK_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

// الصورة بتيجي من المتصفح أو من تليجرام base64، وممكن تيجي بادئة data: أو فيها سطور جديدة
function normalizeImage(image) {
  let mime = String(image?.mimeType || "").toLowerCase().trim();
  let data = String(image?.data || "").trim();
  if (data.startsWith("data:")) data = data.slice(data.indexOf(",") + 1);
  data = data.replace(/[\s\r\n]+/g, "");
  if (!OK_MIME.has(mime)) mime = "image/jpeg";
  return { mimeType: mime, data };
}

// بعض ردود Gemini بترجع أجزاء فاضية الأول، فبندوّر على أول جزء فيه نص فعلي
function firstTextPart(parts) {
  if (!Array.isArray(parts)) return "";
  for (const part of parts) {
    if (part && typeof part.text === "string" && part.text.trim()) return part.text;
  }
  return "";
}

function buildContents(history, imagePart, cleanQuestion) {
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
  // جملة "اقرأ الصورة" بتتضاف بس لما يكون فيه صورة فعلاً.
  // (النسخة القديمة كانت بتضيفها لأي سؤال قصير حتى من غير صورة، وده كان بيلخبط الموديل)
  const userText = imagePart
    ? (cleanQuestion && cleanQuestion.length > 12
      ? cleanQuestion
      : (cleanQuestion ? cleanQuestion + " — " : "") + "اقرأ الصورة وقول اللي فيها بالتفصيل، وبعدين اشرح أو حل المسألة اللي فيها.")
    : cleanQuestion;
  userParts.push({ text: userText });
  contents.push({ role: "user", parts: userParts });
  return contents;
}

// ===== القلب: نفس منطق ask.js بالحرف، بس بيرجّع نتيجة بدل ما يرد على HTTP =====
// النتيجة: { ok: true, answer, sources } أو { ok: false, kind, status, error }
// kind: empty | image | config | overload | timeout | error
async function askBrain(options) {
  const {
    question = "",
    image = null,
    history = [],
    budgetMs = DEFAULT_BUDGET_MS,
  } = options || {};

  const cleanQuestion = question ? String(question).trim() : "";
  const hasImage = Boolean(image && image.data && image.mimeType);

  if (!cleanQuestion && !hasImage) {
    return { ok: false, kind: "empty", status: 400, error: "يرجى كتابة سؤال أو اختيار صورة أولاً." };
  }

  // ===== تجهيز الصورة =====
  let imagePart = null;
  if (hasImage) {
    const norm = normalizeImage(image);
    if (!norm.data) {
      return { ok: false, kind: "image", status: 400, error: "الصورة مش مقروءة، جرّب صورة تانية." };
    }
    if (norm.data.length > MAX_IMAGE_B64) {
      return { ok: false, kind: "image", status: 413, error: "الصورة كبيرة أوي، جرّب صورة أصغر." };
    }
    imagePart = { inlineData: { mimeType: norm.mimeType, data: norm.data } };
  }

  const apiKeys = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2,
  ].filter(Boolean);

  if (apiKeys.length === 0) {
    return {
      ok: false,
      kind: "config",
      status: 500,
      error: "مفتاح GEMINI_API_KEY غير مضبوط في Environment Variables على Vercel.",
    };
  }

  const contents = buildContents(history, imagePart, cleanQuestion);

  try {
    const startedAt = Date.now();
    const remaining = () => budgetMs - (Date.now() - startedAt);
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
          firstTextPart(data?.candidates?.[0]?.content?.parts) ||
          "لم أتمكن من استخراج إجابة الآن.";
        const meta = data?.candidates?.[0]?.groundingMetadata;
        const links = (meta?.groundingChunks || [])
          .map((c) => ({ title: c?.web?.title || "", uri: c?.web?.uri || "" }))
          .filter((x) => x.uri)
          .slice(0, 3);
        if (links.length) {
          answer = `${answer.trim()}\n\nالمصادر:\n${links.map((x) => "- " + (x.title ? x.title + ": " : "") + x.uri).join("\n")}`;
        } else if (LIVE_FACT_RE.test(cleanQuestion)) {
          answer = `${answer.trim()}\n\n⚠️ الإجابة دي من غير مصدر موثوق، لأني ملقيتش نتيجة بحث. اتأكد من مصدر رسمي قبل ما تعتمد عليها.`;
        }

        return { ok: true, answer, sources: links };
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
            const answer = gData?.choices?.[0]?.message?.content || "";
            if (answer) {
              return { ok: true, answer, sources: [] };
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
      return {
        ok: false,
        kind: "overload",
        status: 503,
        error: "الموديل عليه ضغط حاليًا، اضغط إرسال مرة ثانية بعد لحظات.",
      };
    }

    const hint = hasImage ? "مشكلة في قراءة الصورة: " : "";
    return {
      ok: false,
      kind: hasImage ? "image" : "error",
      status: lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502,
      error: hint + lastError,
    };
  } catch (err) {
    console.error("Brain error:", err);
    if (err?.name === "AbortError") {
      return {
        ok: false,
        kind: "timeout",
        status: 504,
        error: "الرد أخذ وقتًا أطول من المتوقع، جرّب إرسال السؤال مرة أخرى.",
      };
    }
    return {
      ok: false,
      kind: "error",
      status: 500,
      error: err?.message || "حدث خطأ داخلي في الخادم.",
    };
  }
}

module.exports = {
  SYSTEM_PROMPT,
  LIVE_FACT_RE,
  askBrain,
  normalizeImage,
  MAX_IMAGE_B64,
  MAX_IMAGE_BYTES,
  DEFAULT_BUDGET_MS,
};
