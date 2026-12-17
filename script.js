/* فهمها — fhmha-ai  |  محادثة + ردود صوتية + وضع صوت زي شات جي بي تي */
(function () {
  "use strict";

  var GOOGLE_CLIENT_ID = "256842256431-h4b0h12f6igg6kcjmp9udh2n1p3vicip.apps.googleusercontent.com";
  var K_USER = "Daheeh_ai_user";
  var K_CHATS = "Daheeh_ai_chats";
  var K_PREFS = "fhmha_prefs";
  var MAX_CHATS = 30;
  var MAX_MSGS = 60;

  function $(id) { return document.getElementById(id); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  var chatArea = $("chat-area"), chatForm = $("chat-form"), questionInput = $("question-input"), sendBtn = $("send-btn");
  var plusBtn = $("plus-btn"), attachMenu = $("attach-menu"), cameraOptionBtn = $("camera-option-btn"), galleryOptionBtn = $("gallery-option-btn");
  var cameraInput = $("camera-input"), galleryInput = $("gallery-input");
  var previewBar = $("image-preview-bar"), previewThumb = $("image-preview-thumb"), previewName = $("image-preview-name"), removeImageBtn = $("remove-image-btn");
  var webcamModal = $("webcam-modal"), webcamVideo = $("webcam-video"), webcamCanvas = $("webcam-canvas"), webcamStatus = $("webcam-status");
  var capturePhotoBtn = $("capture-photo-btn"), closeWebcamBtn = $("close-webcam-btn");
  var authModal = $("auth-modal"), gsiBox = $("gsi-button-container"), authStatus = $("auth-status"), guestLoginBtn = $("guest-login-btn"), closeModalBtn = $("close-modal-btn");
  var userBadge = $("user-badge"), loginBtn = $("login-btn"), logoutBtn = $("logout-btn");
  var newChatBtn = $("new-chat-btn"), menuBtn = $("menu-btn"), sideClose = $("side-close"), sideOverlay = $("side-overlay"), sidebar = $("sidebar");
  var historyList = $("history-list"), clearAllBtn = $("clear-all-btn");
  var themeBtn = $("theme-btn"), settingsBtn = $("settings-btn"), settings = $("settings"), settingsClose = $("settings-close");

  /* =====================  تثبيت التطبيق  ===================== */
  var installEvt = null, installBtn = null;
  function addInstallBtn() {
    if (installBtn) return;
    if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) return;
    var host = document.querySelector(".top-actions");
    if (!host) return;
    installBtn = document.createElement("button");
    installBtn.id = "install-btn";
    installBtn.className = "icon-btn";
    installBtn.type = "button";
    installBtn.title = "ثبّت التطبيق";
    installBtn.setAttribute("aria-label", "ثبّت التطبيق");
    installBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="M7.5 9.5 12 14l4.5-4.5"/><path d="M5 20h14"/></svg>';
    installBtn.addEventListener("click", function () {
      if (installEvt) {
        installEvt.prompt();
        installEvt.userChoice.then(function () {}).catch(function () {});
        installEvt = null;
        if (installBtn) { installBtn.remove(); installBtn = null; }
        return;
      }
      var ios = /iPad|iPhone|iPod/.test(navigator.userAgent || "");
      toast(ios
        ? "من سفاري: دوس زرار المشاركة تحت، وبعدين «إضافة إلى الشاشة الرئيسية»."
        : "من قائمة المتصفح (النقط التلاتة) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».");
    });
    host.insertBefore(installBtn, host.firstChild);
  }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    installEvt = e;
    addInstallBtn();
  });
  window.addEventListener("appinstalled", function () {
    installEvt = null;
    if (installBtn) { installBtn.remove(); installBtn = null; }
  });
  if (/iPad|iPhone|iPod/.test(navigator.userAgent || "")) addInstallBtn();

  var themeSeg = $("theme-seg"), autoSpeakBtn = $("auto-speak"), voiceSelect = $("voice-select"), rateRange = $("rate-range"), rateVal = $("rate-val"), ttsNote = $("tts-note"), settingsDone = $("settings-done");
  var voiceDock = $("voice-dock"), voiceState = $("voice-state"), micBig = $("mic-big"), voiceTranscript = $("voice-transcript"), voiceClose = $("voice-close"), micInline = $("mic-btn");

  /* =====================  الإعدادات المحفوظة  ===================== */
  var prefs = loadPrefs();
  function loadPrefs() {
    var d = { theme: "auto", autoSpeak: false, voice: "", rate: 1 };
    try {
      var raw = localStorage.getItem(K_PREFS);
      if (raw) {
        var p = JSON.parse(raw) || {};
        if (p.theme === "light" || p.theme === "dark" || p.theme === "auto") d.theme = p.theme;
        d.autoSpeak = !!p.autoSpeak;
        if (typeof p.voice === "string") d.voice = p.voice;
        if (typeof p.rate === "number" && p.rate >= 0.7 && p.rate <= 1.4) d.rate = p.rate;
      }
    } catch (e) {}
    return d;
  }
  function savePrefs() {
    try { localStorage.setItem(K_PREFS, JSON.stringify(prefs)); } catch (e) {}
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", prefs.theme);
    var dark = prefs.theme === "dark" ||
      (prefs.theme === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#08110f" : "#123c35");
    var segBtns = themeSeg ? themeSeg.querySelectorAll("button") : [];
    for (var i = 0; i < segBtns.length; i++) {
      segBtns[i].classList.toggle("on", segBtns[i].getAttribute("data-theme-opt") === prefs.theme);
    }
  }
  function toggleTheme() {
    var dark = document.documentElement.getAttribute("data-theme") === "dark" ||
      (document.documentElement.getAttribute("data-theme") === "auto" &&
        window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    prefs.theme = dark ? "light" : "dark";
    savePrefs(); applyTheme();
  }
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
  if (themeSeg) {
    themeSeg.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-theme-opt]");
      if (!b) return;
      prefs.theme = b.getAttribute("data-theme-opt");
      savePrefs(); applyTheme();
    });
  }
  applyTheme();

  /* =====================  المستخدم  ===================== */
  var currentUser = loadUser();
  function loadUser() {
    try { var raw = localStorage.getItem(K_USER); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function saveUser(u) {
    currentUser = u;
    try { localStorage.setItem(K_USER, JSON.stringify(u)); } catch (e) {}
    renderAuth();
  }
  function clearUser() {
    currentUser = null;
    try { localStorage.removeItem(K_USER); } catch (e) {}
    renderAuth();
  }
  function renderAuth() {
    var has = !!(currentUser && currentUser.name);
    if (has) {
      userBadge.textContent = currentUser.name;
      userBadge.classList.remove("hidden");
      logoutBtn.classList.remove("hidden");
      loginBtn.classList.add("hidden");
    } else {
      userBadge.textContent = "";
      userBadge.classList.add("hidden");
      logoutBtn.classList.add("hidden");
      loginBtn.classList.remove("hidden");
    }
  }

  /* =====================  المحادثات المحفوظة  ===================== */
  var chats = loadChats();
  var current = null;
  var chatHistory = [];
  var isBusy = false;
  var selectedImage = null;
  var pendingPayload = null;
  var webcamStream = null;
  var lastAsked = null;

  function loadChats() {
    try {
      var raw = localStorage.getItem(K_CHATS);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function persistChats() {
    chats = chats.slice(0, MAX_CHATS);
    for (var i = 0; i < 6; i++) {
      try { localStorage.setItem(K_CHATS, JSON.stringify(chats)); return; } catch (e) {
        if (chats.length <= 1) break;
        chats.pop();
      }
    }
  }
  function relTime(ts) {
    var d = Math.floor((Date.now() - ts) / 60000);
    if (d < 1) return "الآن";
    if (d < 60) return "منذ " + d + " د";
    var h = Math.floor(d / 60);
    if (h < 24) return "منذ " + h + " س";
    return "منذ " + Math.floor(h / 24) + " يوم";
  }
  function renderHistory() {
    if (!historyList) return;
    historyList.innerHTML = "";
    if (!chats.length) {
      var e = document.createElement("div");
      e.className = "hist-empty";
      e.textContent = "لسه مفيش محادثات محفوظة";
      historyList.appendChild(e);
      return;
    }
    chats.forEach(function (c) {
      var item = document.createElement("div");
      item.className = "hist" + (current && current.id === c.id ? " active" : "");
      var title = document.createElement("button");
      title.type = "button";
      title.className = "hist-title";
      title.textContent = c.title || "محادثة";
      title.addEventListener("click", function () { openChat(c.id); closeSidebar(); });
      var time = document.createElement("small");
      time.textContent = relTime(c.ts);
      var del = document.createElement("button");
      del.type = "button";
      del.className = "hist-del";
      del.textContent = "×";
      del.setAttribute("aria-label", "حذف المحادثة");
      del.addEventListener("click", function (ev) {
        ev.stopPropagation();
        chats = chats.filter(function (x) { return x.id !== c.id; });
        persistChats();
        if (current && current.id === c.id) newChat();
        else renderHistory();
      });
      item.append(title, time, del);
      historyList.appendChild(item);
    });
  }
  function openSidebar() { sidebar && sidebar.classList.add("open"); sideOverlay && sideOverlay.classList.remove("hidden"); }
  function closeSidebar() { sidebar && sidebar.classList.remove("open"); sideOverlay && sideOverlay.classList.add("hidden"); }
  if (menuBtn) menuBtn.addEventListener("click", openSidebar);
  if (sideClose) sideClose.addEventListener("click", closeSidebar);
  if (sideOverlay) sideOverlay.addEventListener("click", closeSidebar);

  /* =====================  عرض الرسائل  ===================== */
  var SVG = {
    speak: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L13 18V6L7.5 9.5H4z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6"/><path d="M19 6.5a8 8 0 0 1 0 11"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="7" width="10" height="10" rx="2"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6.5A2.5 2.5 0 0 0 4 5.5v6A2.5 2.5 0 0 0 6.5 14"/></svg>',
    again: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  var CHIPS = [
    ["اشتغللي اختبار", "اعمل لي اختبار قصير من 3 أسئلة على اللي شرحته، والإجابات في الآخر."],
    ["اشرحلي بطريقة تانية", "اشرح لي نفس النقطة بطريقة أبسط ومع مثال جديد."],
    ["لخصلي الدرس", "لخص لي أهم 5 نقط في الدرس ده في سطرين لكل نقطة."],
    ["مسألة رياضة", "حل لي مسألة رياضة خطوة بخطوة، وابدأ بمسألة سهلة على التفاضل."]
  ];

  function welcome() {
    chatArea.innerHTML = "";
    var card = document.createElement("div");
    card.className = "welcome";
    var h = document.createElement("h2");
    h.textContent = "أهلاً، أنا فهمها";
    var p = document.createElement("p");
    p.textContent = "اكتب سؤالك أو صوّر المسألة، وأنا أحلها معاك خطوة بخطوة. ولو عايز تكلّمني، دوس على المايك وانا أرد عليك بصوت.";
    card.append(h, p);
    var chips = document.createElement("div");
    chips.className = "chips";
    CHIPS.forEach(function (pair) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = pair[0];
      b.addEventListener("click", function () { ask({ question: pair[1] }); });
      chips.appendChild(b);
    });
    card.appendChild(chips);
    if (!srSupported()) {
      var n = document.createElement("p");
      n.className = "note";
      n.textContent = "الكلام بالصوت شغال على أندرويد كروم. لو المايك مش ظاهر، اكتب سؤالك عادي.";
      card.appendChild(n);
    }
    chatArea.appendChild(card);
  }

  function addInline(parent, text) {
    text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g).forEach(function (part) {
      if (!part) return;
      if (part.indexOf("**") === 0 && part.lastIndexOf("**") === part.length - 2 && part.length > 4) {
        var b = document.createElement("strong");
        b.textContent = part.slice(2, -2);
        parent.appendChild(b);
      } else if (/^https?:\/\//.test(part)) {
        var a = document.createElement("a");
        a.href = part; a.target = "_blank"; a.rel = "noopener";
        a.textContent = part;
        parent.appendChild(a);
      } else {
        parent.appendChild(document.createTextNode(part.replace(/\*\*/g, "")));
      }
    });
  }

  function renderRich(container, text) {
    String(text).split("\n").forEach(function (line) {
      var t = line.trim();
      if (!t) return;
      var m = t.match(/^([\d\u0660-\u0669]+)[.)\-]\s+(.*)$/) || t.match(/^[-*•]\s+(.*)$/);
      var el = document.createElement("div");
      if (m && m.length === 3) {
        el.className = "step";
        var n = document.createElement("span");
        n.className = "num";
        n.textContent = m[1];
        var body = document.createElement("span");
        if (!/[\u0600-\u06FF]/.test(m[2])) body.setAttribute("dir", "ltr");
        addInline(body, m[2]);
        el.append(n, body);
      } else if (m) {
        el.className = "step";
        var n2 = document.createElement("span");
        n2.className = "num";
        n2.textContent = "•";
        var body2 = document.createElement("span");
        if (!/[\u0600-\u06FF]/.test(m[1])) body2.setAttribute("dir", "ltr");
        addInline(body2, m[1]);
        el.append(n2, body2);
      } else {
        el.className = "line";
        if (!/[\u0600-\u06FF]/.test(t)) el.setAttribute("dir", "ltr");
        addInline(el, t);
      }
      container.appendChild(el);
    });
  }

  function appendMessage(text, role, imageUrl, isError) {
    var row = document.createElement("div");
    row.className = "msg-row " + role + (isError ? " error" : "");
    var bubble = document.createElement("div");
    bubble.className = "bubble";
    if (imageUrl) {
      var img = document.createElement("img");
      img.src = imageUrl;
      img.alt = "صورة مرفوعة";
      bubble.appendChild(img);
    }
    if (text) {
      var body = document.createElement("div");
      body.className = "msg-text";
      if (role === "bot") renderRich(body, text);
      else body.textContent = text;
      bubble.appendChild(body);
    }
    row.appendChild(bubble);
    chatArea.appendChild(row);
    scrollDown();
    return row;
  }

  function appendTyping() {
    var row = document.createElement("div");
    row.className = "msg-row bot";
    var bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.innerHTML = '<div class="typing"><i></i><i></i><i></i></div>';
    row.appendChild(bubble);
    chatArea.appendChild(row);
    scrollDown();
    return row;
  }

  function scrollDown() { chatArea.scrollTop = chatArea.scrollHeight; }

  function plainOf(row) {
    var t = row.querySelector(".msg-text");
    return t ? t.innerText || t.textContent || "" : "";
  }

  /* أزرار تحت الرد: اسمع / نسخ / إعادة */
  function addActs(row, isLast) {
    var bubble = row.querySelector(".bubble");
    if (!bubble) return;
    var box = document.createElement("div");
    box.className = "acts";

    if (TTS.ok) {
      var sp = document.createElement("button");
      sp.type = "button";
      sp.className = "act act-speak";
      sp.innerHTML = SVG.speak + "<span>اسمع</span>";
      sp.addEventListener("click", function () {
        if (TTS.speaking && TTS.currentBtn === sp) { stopSpeaking(); return; }
        speakRow(row, sp);
      });
      box.appendChild(sp);
    }

    var cp = document.createElement("button");
    cp.type = "button";
    cp.className = "act";
    cp.innerHTML = SVG.copy + "<span>نسخ</span>";
    cp.addEventListener("click", function () {
      copyText(plainOf(row)).then(function (ok) {
        cp.classList.add("done");
        cp.innerHTML = SVG.check + "<span>" + (ok ? "اتنسخ" : "مش قادر أنسخ") + "</span>";
        setTimeout(function () {
          cp.classList.remove("done");
          cp.innerHTML = SVG.copy + "<span>نسخ</span>";
        }, 1600);
      });
    });
    box.appendChild(cp);

    if (isLast) {
      var rg = document.createElement("button");
      rg.type = "button";
      rg.className = "act";
      rg.innerHTML = SVG.again + "<span>إعادة الرد</span>";
      rg.addEventListener("click", regenerate);
      box.appendChild(rg);
    }
    bubble.appendChild(box);
  }

  function clearActs() {
    chatArea.querySelectorAll(".acts").forEach(function (n) { n.remove(); });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  /* =====================  محادثة جديدة / فتح محادثة  ===================== */
  function newChat() {
    current = null;
    chatHistory = [];
    lastAsked = null;
    clearImage();
    stopSpeaking();
    exitVoice("", true);
    welcome();
    renderHistory();
  }

  function openChat(id) {
    var c = chats.filter(function (x) { return x.id === id; })[0];
    if (!c) return;
    current = c;
    chatHistory = c.messages.filter(function (m) { return m.text; }).map(function (m) { return { role: m.role, text: m.text }; });
    chatArea.innerHTML = "";
    var bots = [];
    c.messages.forEach(function (m) {
      var row = appendMessage(m.text, m.role === "user" ? "user" : "bot", m.thumb || null);
      if (m.role !== "user") bots.push(row);
    });
    bots.forEach(function (r, i) { addActs(r, i === bots.length - 1); });
    scrollDown();
    renderHistory();
  }

  function saveTurn(userText, userThumb, answer) {
    if (!current) {
      current = { id: "c" + Date.now(), title: (userText || "سؤال بصورة").slice(0, 40), ts: Date.now(), messages: [] };
      chats.unshift(current);
    }
    current.ts = Date.now();
    current.messages.push({ role: "user", text: userText, thumb: userThumb || undefined });
    current.messages.push({ role: "model", text: answer });
    current.messages = current.messages.slice(-MAX_MSGS);
    chats = [current].concat(chats.filter(function (x) { return x.id !== current.id; }));
    persistChats();
    renderHistory();
  }

  /* =====================  الصوت: قراءة الردود  ===================== */
  var synth = window.speechSynthesis || null;
  var TTS = { ok: false, all: [], ar: [], voice: null, speaking: false, currentBtn: null, primed: false, token: 0 };

  function arOf(list) {
    return (list || []).filter(function (v) { return /^ar([-_]|$)/i.test(v.lang || ""); });
  }
  function isEgypt(v) {
    var l = String(v.lang || "").toLowerCase().replace("_", "-");
    var n = String(v.name || "").toLowerCase();
    return l === "ar-eg" || /egypt|مصر/.test(n);
  }
  function voiceScore(v) {
    var l = String(v.lang || "").toLowerCase().replace("_", "-");
    var n = String(v.name || "").toLowerCase();
    var s = 0;
    if (l === "ar-eg") s += 100;
    else if (l.indexOf("ar") === 0) s += 40;
    if (/google/.test(n)) s += 40;
    if (/natural|neural|premium|enhanced|wavenet|studio/.test(n)) s += 30;
    if (/samsung|smt|espeak/.test(n)) s -= 20;
    if (v.localService) s += 5;
    return s;
  }
  function pickVoice() {
    var ar = TTS.ar;
    if (!ar.length) return null;
    if (prefs.voice) {
      for (var i = 0; i < ar.length; i++) if (ar[i].name === prefs.voice) return ar[i];
    }
    var best = ar[0], bestScore = voiceScore(ar[0]);
    for (var j = 1; j < ar.length; j++) {
      var sc = voiceScore(ar[j]);
      if (sc > bestScore) { best = ar[j]; bestScore = sc; }
    }
    return best;
  }
  function loadVoices() {
    if (!synth) { TTS.ok = false; refreshVoiceUI(); return; }
    var all = [];
    try { all = synth.getVoices() || []; } catch (e) { all = []; }
    TTS.all = all;
    TTS.ar = arOf(all);
    TTS.ok = TTS.ar.length > 0;
    TTS.voice = pickVoice();
    refreshVoiceUI();
  }
  if (synth) {
    loadVoices();
    if (typeof synth.addEventListener === "function") synth.addEventListener("voiceschanged", loadVoices);
    else synth.onvoiceschanged = loadVoices;
    setTimeout(loadVoices, 400);
    setTimeout(loadVoices, 1500);
  }

  function refreshVoiceUI() {
    if (voiceSelect) {
      voiceSelect.innerHTML = "";
      if (!TTS.ar.length) {
        var o = document.createElement("option");
        o.textContent = "مفيش صوت عربي على الجهاز ده";
        voiceSelect.appendChild(o);
        voiceSelect.disabled = true;
      } else {
        voiceSelect.disabled = false;
        TTS.ar.forEach(function (v) {
          var op = document.createElement("option");
          op.value = v.name;
          op.textContent = v.name + " — " + v.lang + (isEgypt(v) ? " (مصري)" : "");
          if (TTS.voice && v.name === TTS.voice.name) op.selected = true;
          voiceSelect.appendChild(op);
        });
      }
    }
    if (ttsNote) {
      var weak = TTS.ok && TTS.voice && voiceScore(TTS.voice) < 100;
      ttsNote.textContent = TTS.ok
        ? "القراءة بصوت " + (TTS.voice ? TTS.voice.name + " (" + TTS.voice.lang + ")" : "عربي") + (weak ? " — لصوت أوضح نزّل Speech Services by Google وفعّل العربي" : "")
        : "المتصفح ده مش فيه صوت عربي، فزرار السماع اتشال. جرّب كروم على أندرويد.";
    }
    if (autoSpeakBtn) {
      autoSpeakBtn.setAttribute("aria-checked", prefs.autoSpeak ? "true" : "false");
      autoSpeakBtn.disabled = !TTS.ok;
    }
    if (micInline) micInline.classList.toggle("hidden", !srSupported());
    if (rateRange) rateRange.value = String(prefs.rate);
    if (rateVal) rateVal.textContent = prefs.rate.toFixed(2).replace(/0$/, "") + "×";
    chatArea.querySelectorAll(".act-speak").forEach(function (b) {
      if (!TTS.ok) b.remove();
    });
  }

  /* شيل الماركداون والكود واللينكات والإيموجي قبل القراءة */
  function stripForSpeech(text) {
    var s = String(text || "");
    s = s.replace(/```[\s\S]*?```/g, " . ");
    s = s.replace(/~~~[\s\S]*?~~~/g, " . ");
    s = s.replace(/`[^`]*`/g, " . ");
    s = s.replace(/!\[[^\]]*\]\([^)]*\)/g, " ");
    s = s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
    s = s.replace(/https?:\/\/\S+/g, " ");
    s = s.replace(/^\s{0,3}#{1,6}\s*/gm, "");
    s = s.replace(/(\*\*|__)(.*?)\1/g, "$2");
    s = s.replace(/(\*|_)([^*_]+)\1/g, "$2");
    s = s.replace(/~~(.*?)~~/g, "$1");
    s = s.replace(/^\s*[-*•·]\s+/gm, "");
    s = s.replace(/^\s*\d+[.)]\s+/gm, "");
    s = s.replace(/[|>]+/g, " ");
    s = s.replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, "");
    s = s.replace(/[\u2190-\u21FF\u2300-\u23FF\u2460-\u27BF\u2B00-\u2BFF\u3030\u303D\u3297\u3299\u00A9\u00AE\u2122\uFE0F\u200D]/g, " ");
    try {
      s = s.replace(/[\u{1F000}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}\u{E0020}-\u{E007F}]/gu, " ");
    } catch (e) {}
    s = s.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").replace(/\n{2,}/g, "\n").trim();
    return s;
  }

  function shortForSpeech(s, max) {
    max = max || 340;
    if (s.length <= max) return s;
    var cut = s.slice(0, max);
    var at = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("؟ "), cut.lastIndexOf("! "), cut.lastIndexOf("، "), cut.lastIndexOf("\n"));
    var out = at > 140 ? cut.slice(0, at + 1) : cut;
    return out.replace(/[،,\s]+$/, "") + " … والباقي مكتوب على الشاشة.";
  }

  function speak(text, btn) {
    return new Promise(function (resolve) {
      if (!TTS.ok || !synth) { resolve(false); return; }
      stopAudioOnly();
      var my = ++TTS.token;
      var clean = shortForSpeech(stripForSpeech(text));
      if (!clean) { resolve(false); return; }
      var u = new SpeechSynthesisUtterance(clean);
      if (TTS.voice) u.voice = TTS.voice;
      u.lang = (TTS.voice && TTS.voice.lang) || "ar-EG";
      u.rate = prefs.rate || 0.95;
      u.pitch = 1;
      u.volume = 1;
      var done = false;
      var guard = null;
      function finish(ok) {
        if (done) return;
        done = true;
        if (guard) clearTimeout(guard);
        if (my === TTS.token) {
          TTS.speaking = false;
          TTS.currentBtn = null;
          markSpeaking(btn, false);
          if (voiceOn) setVoiceState("listening");
        }
        resolve(!!ok);
      }
      u.onend = function () { finish(true); };
      u.onerror = function () { finish(false); };
      TTS.speaking = true;
      TTS.currentBtn = btn || null;
      markSpeaking(btn, true);
      if (voiceOn) setVoiceState("speaking");
      guard = setTimeout(function () { finish(true); }, Math.max(7000, clean.length * 190));
      try { synth.speak(u); } catch (e) { finish(false); }
    });
  }

  function stopAudioOnly() {
    TTS.token++;
    try { if (synth) synth.cancel(); } catch (e) {}
  }
  function stopSpeaking() {
    stopAudioOnly();
    TTS.speaking = false;
    var b = TTS.currentBtn;
    TTS.currentBtn = null;
    markSpeaking(b, false);
    chatArea.querySelectorAll(".act-speak").forEach(function (x) { markSpeaking(x, false); });
    if (voiceOn && !isBusy) setVoiceState("listening");
  }
  function markSpeaking(btn, on) {
    if (!btn) return;
    btn.classList.toggle("on", !!on);
    var label = btn.querySelector("span");
    if (label) label.textContent = on ? "وقف" : "اسمع";
    btn.innerHTML = (on ? SVG.stop : SVG.speak) + '<span>' + (on ? "وقف" : "اسمع") + "</span>";
  }
  function speakRow(row, btn) {
    var text = plainOf(row);
    if (!text) return;
    if (TTS.speaking) stopSpeaking();
    speak(text, btn);
  }

  if (voiceSelect) voiceSelect.addEventListener("change", function () {
    prefs.voice = voiceSelect.value;
    TTS.voice = pickVoice();
    savePrefs();
    refreshVoiceUI();
    speak("أهلاً، ده صوتي الجديد.", null);
  });
  if (rateRange) rateRange.addEventListener("input", function () {
    prefs.rate = parseFloat(rateRange.value) || 1;
    if (rateVal) rateVal.textContent = prefs.rate.toFixed(2).replace(/0$/, "") + "×";
  });
  if (rateRange) rateRange.addEventListener("change", function () {
    savePrefs();
    speak("كده السرعة مناسبة؟", null);
  });
  if (autoSpeakBtn) autoSpeakBtn.addEventListener("click", function () {
    prefs.autoSpeak = !prefs.autoSpeak;
    savePrefs();
    refreshVoiceUI();
  });

  /* =====================  الصوت: وضع الكلام  ===================== */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var recog = null;
  var voiceOn = false;
  var finalText = "";
  var emptyRounds = 0;
  var restartTimer = null;
  var gotSpeech = false;
  var awaitingAnswer = false;

  function srSupported() { return !!SR; }

  function toast(msg) {
    var d = document.createElement("div");
    d.textContent = msg;
    d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(96px + env(safe-area-inset-bottom));z-index:200;background:#123c35;color:#fff;font:600 .82rem/1.6 Cairo,sans-serif;padding:9px 14px;border-radius:12px;max-width:88vw;text-align:center;box-shadow:0 8px 22px #0004";
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 4200);
  }

  function setVoiceState(s) {
    if (!voiceDock) return;
    voiceDock.setAttribute("data-state", s);
    var map = { listening: "بيسمعك…", thinking: "بيفكر…", speaking: "بيتكلم…", idle: "دوس على المايك عشان تتكلم" };
    if (voiceState) voiceState.textContent = map[s] || "بيسمعك…";
  }

  function buildRecog() {
    recog = new SR();
    recog.lang = "ar-EG";
    recog.continuous = false;
    recog.interimResults = true;
    recog.maxAlternatives = 1;

    recog.onstart = function () {
      gotSpeech = false;
      if (voiceOn) setVoiceState("listening");
    };
    recog.onresult = function (e) {
      gotSpeech = true;
      var interim = "", fin = "";
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var r = e.results[i];
        if (r.isFinal) fin += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (fin) finalText = (finalText + " " + fin).trim();
      if (voiceTranscript) voiceTranscript.textContent = (finalText + " " + interim).trim();
    };
    recog.onerror = function (e) {
      var err = e && e.error ? e.error : "";
      if (err === "no-speech" || err === "aborted") return;
      if (err === "not-allowed" || err === "service-not-allowed") {
        exitVoice("الميك مش مسموح. اسمح للميك من إعدادات المتصفح وجرب تاني.");
        return;
      }
      if (err === "network") { exitVoice("الإنترنت واقف، الكلام محتاج نت."); return; }
      if (err === "audio-capture") { exitVoice("مش لاقي ميك في الجهاز."); return; }
    };
    recog.onend = function () {
      if (!voiceOn) return;
      if (awaitingAnswer) return;
      var heard = finalText.trim();
      finalText = "";
      if (voiceTranscript) voiceTranscript.textContent = "";
      if (heard) {
        emptyRounds = 0;
        handleHeard(heard);
        return;
      }
      emptyRounds++;
      if (emptyRounds >= 3) { exitVoice("مش سامعك. لو تحب تكتب، اقفل المايك واكتب سؤالك."); return; }
      scheduleListen(500);
    };
  }

  function scheduleListen(delay) {
    if (!voiceOn) return;
    if (restartTimer) clearTimeout(restartTimer);
    restartTimer = setTimeout(function () {
      restartTimer = null;
      if (!voiceOn) return;
      if (TTS.speaking) { scheduleListen(350); return; }
      if (isBusy) { scheduleListen(400); return; }
      try { recog.start(); } catch (e) { scheduleListen(700); }
    }, delay || 350);
  }

  function startVoiceMode() {
    if (voiceOn) return;
    if (!srSupported()) { toast("الكلام بالصوت مش متاح على المتصفح ده. اكتب سؤالك عادي."); return; }
    if (!TTS.ok) { toast("مفيش صوت عربي على الجهاز ده، فمش هقدر أرد عليك بصوت."); return; }
    voiceOn = true;
    finalText = "";
    emptyRounds = 0;
    awaitingAnswer = false;
    if (chatForm) chatForm.classList.add("hidden");
    if (previewBar) previewBar.classList.add("hidden");
    if (voiceDock) voiceDock.classList.remove("hidden");
    if (voiceTranscript) voiceTranscript.textContent = "";
    setVoiceState("listening");
    if (!recog) buildRecog();
    primeTTS();
    scheduleListen(60);
  }

  /* بعض المتصفحات (سفاري) لازم أول تشغيل للصوت يبقى جوه لمسة المستخدم */
  function primeTTS() {
    if (TTS.primed || !synth) return;
    try {
      var u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      synth.speak(u);
      synth.cancel();
      TTS.primed = true;
    } catch (e) {}
  }

  function exitVoice(msg, quiet) {
    if (!voiceOn && !msg) {
      if (voiceDock) voiceDock.classList.add("hidden");
      if (chatForm) chatForm.classList.remove("hidden");
      return;
    }
    voiceOn = false;
    finalText = "";
    awaitingAnswer = false;
    if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
    try { if (recog) recog.abort(); } catch (e) {}
    if (voiceDock) voiceDock.classList.add("hidden");
    if (chatForm) chatForm.classList.remove("hidden");
    if (voiceTranscript) voiceTranscript.textContent = "";
    if (TTS.speaking) stopAudioOnly();
    TTS.speaking = false;
    if (msg) {
      toast(msg);
      if (!quiet) speak(msg, null);
    }
  }

  function handleHeard(text) {
    if (!voiceOn) return;
    awaitingAnswer = true;
    try { if (recog) recog.abort(); } catch (e) {}
    setVoiceState("thinking");
    if (!currentUser) {
      exitVoice("سجّل دخول الأول عشان أقدر أرد عليك.");
      openAuth({ question: text, imageObj: null });
      return;
    }
    var done = function () {
      awaitingAnswer = false;
      if (!voiceOn) return;
      setVoiceState("idle");
    };
    ask({ question: text, fromVoice: true }).then(done, done);
  }

  if (micInline) micInline.addEventListener("click", startVoiceMode);
  if (micBig) micBig.addEventListener("click", function () {
    if (!voiceOn) return;
    var st = voiceDock.getAttribute("data-state");
    if (st === "speaking") { stopSpeaking(); setVoiceState("idle"); return; }
    if (st === "idle") { setVoiceState("listening"); scheduleListen(80); return; }
    if (st === "listening") { try { recog.stop(); } catch (e) {} return; }
  });
  if (voiceClose) voiceClose.addEventListener("click", function () { exitVoice(); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && voiceOn) exitVoice();
  });

  /* =====================  السؤال والجواب  ===================== */
  function cleanAnswer(raw) {
    var out = String(raw)
      .replace(/\${1,2}/g, "")
      .replace(/\\\(|\\\)|\\\[|\\\]/g, "")
      .replace(/\\int/g, "∫").replace(/\\cdot/g, "·").replace(/\\times/g, "×")
      .replace(/\\div/g, "÷").replace(/\\pm/g, "±").replace(/\\implies|\\Rightarrow/g, "⇒")
      .replace(/\\left|\\right/g, "")
      .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)")
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, "√($1)")
      .replace(/\\(sinh|cosh|tanh|sin|cos|tan|log|ln|exp|max|min|lim)/g, "$1")
      .replace(/\\[a-zA-Z]+/g, "")
      .replace(/\\/g, "")
      .replace(/\*\*/g, "")
      .replace(/^#{1,6}\s*/gm, "");
    if (out.indexOf("\n") === -1 && /(^|\s)[\d\u0660-\u0669]{1,2}[.)\-]\s/.test(out)) {
      out = out.replace(/\s+([\d\u0660-\u0669]{1,2})[.)\-]\s+/g, "\n$1. ");
    }
    return out;
  }

  function fetchAnswer(question, imageObj) {
    return fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: question,
        image: imageObj ? { data: imageObj.data, mimeType: imageObj.mimeType } : null,
        history: chatHistory
      })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) throw new Error(data.error || "خطأ في الاتصال بالسيرفر (" + res.status + ")");
        if (!data.answer) throw new Error("السيرفر مارجّعش إجابة");
        return cleanAnswer(data.answer);
      });
    });
  }

  function ask(opt) {
    opt = opt || {};
    if (isBusy) return Promise.resolve({ ok: false });
    isBusy = true;
    sendBtn.disabled = true;
    var question = opt.question || "";
    var imageObj = opt.imageObj || null;
    var fromVoice = !!opt.fromVoice;
    var displayText = question || "حل الصورة دي";
    var wc = chatArea.querySelector(".welcome");
    if (wc) wc.remove();
    if (!opt.noUserBubble) appendMessage(displayText, "user", imageObj ? imageObj.dataUrl : null);
    clearActs();
    var typing = appendTyping();
    lastAsked = { question: question };
    if (fromVoice) setVoiceState("thinking");

    return Promise.all([fetchAnswer(question, imageObj), wait(900)]).then(function (r) {
      var answer = r[0];
      typing.remove();
      var row = appendMessage(answer, "bot");
      addActs(row, true);
      chatHistory.push({ role: "user", text: displayText }, { role: "model", text: answer });
      var thumbP = imageObj ? makeThumb(imageObj.dataUrl) : Promise.resolve(null);
      return thumbP.then(function (thumb) {
        saveTurn(displayText, thumb, answer);
        if (fromVoice || prefs.autoSpeak) return speak(answer, row.querySelector(".act-speak"));
        return false;
      }).then(function () { return { ok: true, answer: answer }; });
    }).catch(function (err) {
      typing.remove();
      appendMessage("حصلت مشكلة: " + (err && err.message ? err.message : "مش عارف أوصل للسيرفر"), "bot", null, true);
      if (fromVoice) return speak("حصلت مشكلة، قول تاني.").then(function () { return { ok: false }; });
      return { ok: false };
    }).then(function (res) {
      isBusy = false;
      sendBtn.disabled = false;
      return res;
    });
  }

  function regenerate() {
    if (isBusy) return;
    var bots = chatArea.querySelectorAll(".msg-row.bot");
    if (bots.length) bots[bots.length - 1].remove();
    if (current && current.messages.length && current.messages[current.messages.length - 1].role === "model") {
      current.messages.pop();
      persistChats();
    }
    var q = lastAsked && lastAsked.question;
    if (!q) {
      var users = chatArea.querySelectorAll(".msg-row.user");
      var u = users[users.length - 1];
      q = u && u.querySelector(".msg-text") ? u.querySelector(".msg-text").textContent : "";
    }
    if (!q) { toast("مفيش سؤال أعيده"); return; }
    clearActs();
    var left = chatArea.querySelectorAll(".msg-row.bot");
    if (left.length) addActs(left[left.length - 1], true);
    ask({ question: q, noUserBubble: true });
  }

  /* =====================  الصور  ===================== */
  function makeThumb(dataUrl) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onerror = function () { resolve(null); };
      img.onload = function () {
        var max = 160;
        var r = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.round(img.width * r) || 1;
        c.height = Math.round(img.height * r) || 1;
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL("image/jpeg", 0.6));
      };
      img.src = dataUrl;
    });
  }

  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("تعذر قراءة الصورة")); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { reject(new Error("ملف الصورة غير صالح")); };
        img.onload = function () {
          var maxDim = 1280;
          var w = img.width, h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          var c = document.createElement("canvas");
          c.width = w; c.height = h;
          c.getContext("2d").drawImage(img, 0, 0, w, h);
          var dataUrl = c.toDataURL("image/jpeg", 0.85);
          resolve({ data: dataUrl.split(",")[1], mimeType: "image/jpeg", dataUrl: dataUrl, name: file.name || "صورة المسألة" });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setImage(obj) {
    selectedImage = obj;
    previewThumb.src = obj.dataUrl;
    previewName.textContent = obj.name;
    previewBar.classList.remove("hidden");
  }
  function clearImage() {
    selectedImage = null;
    previewThumb.src = "";
    previewBar.classList.add("hidden");
    if (cameraInput) cameraInput.value = "";
    if (galleryInput) galleryInput.value = "";
  }
  function handleFile(file) {
    if (!file) return;
    compressImage(file).then(function (obj) { setImage(obj); questionInput.focus(); })
      .catch(function (err) { toast(err.message || "مشكلة في الصورة"); });
  }

  if (plusBtn) plusBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    var hidden = attachMenu.classList.toggle("hidden");
    plusBtn.setAttribute("aria-expanded", String(!hidden));
  });
  document.addEventListener("click", function (e) {
    if (attachMenu && !attachMenu.contains(e.target) && e.target !== plusBtn) {
      attachMenu.classList.add("hidden");
      plusBtn.setAttribute("aria-expanded", "false");
    }
  });
  if (galleryOptionBtn) galleryOptionBtn.addEventListener("click", function () { attachMenu.classList.add("hidden"); galleryInput.click(); });
  if (galleryInput) galleryInput.addEventListener("change", function (e) { handleFile(e.target.files && e.target.files[0]); });
  if (cameraInput) cameraInput.addEventListener("change", function (e) { handleFile(e.target.files && e.target.files[0]); });
  if (removeImageBtn) removeImageBtn.addEventListener("click", clearImage);

  if (cameraOptionBtn) cameraOptionBtn.addEventListener("click", function () {
    attachMenu.classList.add("hidden");
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      webcamStatus.textContent = "";
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(function (stream) {
        webcamStream = stream;
        webcamVideo.srcObject = stream;
        webcamModal.classList.remove("hidden");
      }).catch(function () { cameraInput.click(); });
    } else {
      cameraInput.click();
    }
  });
  function stopWebcam() {
    if (webcamStream) {
      webcamStream.getTracks().forEach(function (t) { t.stop(); });
      webcamStream = null;
    }
    webcamVideo.srcObject = null;
    webcamModal.classList.add("hidden");
  }
  if (closeWebcamBtn) closeWebcamBtn.addEventListener("click", stopWebcam);
  if (capturePhotoBtn) capturePhotoBtn.addEventListener("click", function () {
    if (!webcamVideo.videoWidth) return;
    webcamCanvas.width = webcamVideo.videoWidth;
    webcamCanvas.height = webcamVideo.videoHeight;
    webcamCanvas.getContext("2d").drawImage(webcamVideo, 0, 0);
    var dataUrl = webcamCanvas.toDataURL("image/jpeg", 0.85);
    setImage({ data: dataUrl.split(",")[1], mimeType: "image/jpeg", dataUrl: dataUrl, name: "لقطة كاميرا" });
    stopWebcam();
    questionInput.focus();
  });

  /* =====================  الدخول  ===================== */
  function openAuth(payload) {
    pendingPayload = payload || null;
    authModal.classList.remove("hidden");
  }
  function closeAuth() {
    authModal.classList.add("hidden");
    pendingPayload = null;
  }
  function decodeJwt(token) {
    var parts = token.split(".");
    if (parts.length !== 3) throw new Error("رمز الدخول غير صالح");
    var b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    var json = decodeURIComponent(atob(b64).split("").map(function (c) {
      return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(""));
    return JSON.parse(json);
  }
  function onCredential(resp) {
    try {
      if (!resp || !resp.credential) throw new Error("مفيش بيانات من Google");
      var p = decodeJwt(resp.credential);
      saveUser({ name: p.name || p.email || "مستخدم Google", email: p.email || "", provider: "google" });
      runPending();
    } catch (err) {
      authStatus.textContent = "تعذر دخول Google (" + err.message + "). كمّل بالزرار اللي تحت.";
    }
  }
  function initGoogle() {
    var ok = GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID.trim().indexOf(".apps.googleusercontent.com") > 0;
    if (!ok) { gsiBox.classList.add("hidden"); return; }
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (window.google && window.google.accounts && window.google.accounts.id) {
        clearInterval(timer);
        try {
          window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID.trim(), callback: onCredential, ux_mode: "popup" });
          window.google.accounts.id.renderButton(gsiBox, { theme: "outline", size: "large", text: "signin_with", shape: "pill", width: 280 });
        } catch (e) { authStatus.textContent = "زر Google مشتغلش، كمّل بالزرار اللي تحت."; }
      } else if (tries >= 25) {
        clearInterval(timer);
      }
    }, 200);
  }
  function runPending() {
    var p = pendingPayload;
    closeAuth();
    if (p) ask({ question: p.question, imageObj: p.imageObj });
  }
  if (loginBtn) loginBtn.addEventListener("click", function () { openAuth(null); });
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeAuth);
  if (guestLoginBtn) guestLoginBtn.addEventListener("click", function () {
    saveUser({ name: "طالب ذكاء اصطناعي", email: "", provider: "guest" });
    runPending();
  });
  if (logoutBtn) logoutBtn.addEventListener("click", clearUser);

  /* =====================  الإرسال والإعدادات  ===================== */
  if (chatForm) chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    if (isBusy) return;
    var q = questionInput.value.trim();
    var img = selectedImage;
    if (!q && !img) return;
    questionInput.value = "";
    questionInput.style.height = "auto";
    clearImage();
    if (!currentUser) { openAuth({ question: q, imageObj: img }); return; }
    ask({ question: q, imageObj: img });
  });

  if (questionInput) {
    questionInput.addEventListener("input", function () {
      questionInput.style.height = "auto";
      questionInput.style.height = Math.min(questionInput.scrollHeight, 120) + "px";
    });
    questionInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); chatForm.requestSubmit(); }
    });
  }

  if (newChatBtn) newChatBtn.addEventListener("click", function () { newChat(); closeSidebar(); });
  if (clearAllBtn) clearAllBtn.addEventListener("click", function () {
    if (!chats.length) return;
    if (!confirm("مسح كل المحادثات المحفوظة من الجهاز ده؟")) return;
    chats = [];
    try { localStorage.removeItem(K_CHATS); } catch (e) {}
    newChat();
  });
  if (settingsBtn) settingsBtn.addEventListener("click", function () {
    settings.classList.remove("hidden");
    refreshVoiceUI();
  });
  function closeSettings() { settings.classList.add("hidden"); }
  if (settingsClose) settingsClose.addEventListener("click", closeSettings);
  if (settingsDone) settingsDone.addEventListener("click", closeSettings);
  if (settings) settings.addEventListener("click", function (e) { if (e.target === settings) closeSettings(); });

  /* =====================  البداية  ===================== */
  renderAuth();
  initGoogle();
  renderHistory();
  if (micInline) micInline.classList.toggle("hidden", !srSupported());
  refreshVoiceUI();
  if (chats.length) openChat(chats[0].id);
  else newChat();
})();
