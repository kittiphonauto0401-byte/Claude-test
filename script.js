/* ==========================================================
   Bio page engine — reads everything from config.js
   Sections: helpers · icons · themes · render · badge physics · audio · discord · boot
   กติกา: ข้อมูลจากภายนอก (Lanyard / GitHub) ใส่ผ่าน textContent เท่านั้น — innerHTML ใช้กับสตริงค่าคงที่ใน UI เท่านั้น
   ========================================================== */
(() => {
  "use strict";

  const P = window.PROFILE || {};
  const BRANDS = window.BRAND_ICONS || {};

  /* ---------------------------------------------------------
     Helpers
     --------------------------------------------------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const REPO_RE = /^[\w.-]+\/[\w.-]+$/;
  const USER_RE = /^[A-Za-z0-9-]+$/;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
  const root = document.documentElement;

  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = mqReduce.matches;                       // อัปเดตสดเมื่อผู้ใช้เปลี่ยนค่าระบบ
  const reducedListeners = [];
  const onMq = (fn) => (mqReduce.addEventListener ? mqReduce.addEventListener("change", fn) : mqReduce.addListener(fn));
  onMq((e) => { reduced = e.matches; reducedListeners.forEach((f) => f()); });
  const fine = matchMedia("(pointer: fine)").matches && matchMedia("(hover: hover)").matches;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  /* ---------------------------------------------------------
     i18n: ข้อความ UI สองภาษา (th / en) + ค่าใน config.js เป็นสตริงหรือ { th, en } ก็ได้
     ภาษาเริ่มต้น = บันทึกที่ผู้ใช้เลือกเอง (bio.lang) → config.lang ("th" | "en" | "auto" = ตามเบราว์เซอร์) → th
     --------------------------------------------------------- */
  const STR = {
    th: {
      welcome: "ยินดีต้อนรับ", splashLine: "แตะเพื่อหยิบบัตรของคุณ", splashHint: "♪ เปิดเสียงไว้เพื่อบรรยากาศที่ดีที่สุด",
      themeAside: "ธีมและแชร์", share: "แชร์", themeChange: "เปลี่ยนธีม", theme: "ธีม",
      profile: "โปรไฟล์", userId: "รหัสผู้ใช้", views: "ยอดเข้าชม", viewsSr: " ครั้ง ยอดเข้าชมโปรไฟล์", verified: "ยืนยันแล้ว",
      location: "ที่อยู่", localTime: "เวลาท้องถิ่น", localTimeSr: "เวลาท้องถิ่น ",
      sections: "ส่วนต่างๆ", tabLinks: "ลิงก์", tabProjects: "โปรเจกต์", tabAbout: "เกี่ยวกับ", skills: "ทักษะ", facts: "เรื่องสนุก",
      footLine: "พิมพ์เองทีละบรรทัด", discord: "สถานะ Discord", github: "GitHub",
      player: "เครื่องเล่นเพลง", play: "เล่น", pause: "หยุด", mute: "ปิดเสียง", unmute: "เปิดเสียง", volume: "ระดับเสียง",
      prevTrack: "เพลงก่อนหน้า", nextTrack: "เพลงถัดไป", collapse: "ย่อเครื่องเล่น", openPlayer: "เปิดเครื่องเล่นเพลง", statePlaying: "กำลังเล่น", statePaused: "หยุดอยู่",
      flip: "พลิก", flipToBack: "พลิกบัตรไปดูด้านหลัง", flipToFront: "พลิกบัตรกลับมาด้านหน้า", badgeBack: "ด้านหลังบัตร",
      ret: "หากพบ กรุณาส่งคืนที่", save: "บันทึกรายชื่อติดต่อ", sig: "ลายมือชื่อผู้ถือบัตร", qr: "คิวอาร์โค้ดของหน้านี้",
      fine1: "ห้ามโอนหรือแลกเปลี่ยน", fine2: "เข้าได้หนึ่งคนต่อหนึ่งหน้า", fine3: "ขาดบรรยากาศดีๆ บัตรเป็นโมฆะ",
      langBtn: "TH EN: สลับเป็นภาษาอังกฤษ", langSet: "เปลี่ยนเป็นภาษาไทยแล้ว",
      copied: "คัดลอกลิงก์แล้ว ✓", copyFail: "คัดลอกไม่สำเร็จ", saved: "ดาวน์โหลดไฟล์รายชื่อติดต่อแล้ว ✓",
      noFile: "ไม่พบไฟล์เพลง — เปลี่ยนไปเล่นเพลง lo-fi ที่สร้างสดแทน",
      repos: "รีโป", followers: "ผู้ติดตาม", since: "สมาชิกตั้งแต่", elapsed: "ผ่านไปแล้ว",
      online: "ออนไลน์", idle: "ไม่อยู่", dnd: "ห้ามรบกวน", offline: "ออฟไลน์",
      listenSpotify: "กำลังฟัง Spotify", playing: "กำลังเล่น", streaming: "กำลังสตรีม", listening: "กำลังฟัง", watching: "กำลังดู", competing: "กำลังแข่งใน",
      orange: "ส้ม", lime: "เขียวมะนาว", cobalt: "โคบอลต์", red: "แดง", pink: "ชมพู",
    },
    en: {
      welcome: "Welcome", splashLine: "tap to pick up your pass", splashHint: "♪ sound on for the best vibe",
      themeAside: "Theme and share", share: "Share", themeChange: "Change theme", theme: "Theme",
      profile: "Profile", userId: "User ID", views: "Profile views", viewsSr: " profile views", verified: "Verified",
      location: "Location", localTime: "Local time", localTimeSr: "Local time ",
      sections: "Sections", tabLinks: "Links", tabProjects: "Projects", tabAbout: "About", skills: "Skills", facts: "Fun facts",
      footLine: "typed out by hand", discord: "Discord status", github: "GitHub",
      player: "Music player", play: "Play", pause: "Pause", mute: "Mute", unmute: "Unmute", volume: "Volume",
      prevTrack: "Previous track", nextTrack: "Next track", collapse: "Collapse player", openPlayer: "Open music player", statePlaying: "playing", statePaused: "paused",
      flip: "Flip", flipToBack: "Flip the badge to see the back", flipToFront: "Flip the badge back to the front", badgeBack: "Back of badge",
      ret: "IF FOUND, PLEASE RETURN TO", save: "Save contact", sig: "AUTHORIZED SIGNATURE", qr: "QR code for this page",
      fine1: "Not transferable.", fine2: "Admits one visitor to one page.", fine3: "Void without good vibes.",
      langBtn: "TH EN: switch to Thai", langSet: "Switched to English",
      copied: "Link copied ✓", copyFail: "Couldn't copy", saved: "Contact file downloaded ✓",
      noFile: "Music file not found — playing the generated lo-fi instead",
      repos: "repos", followers: "followers", since: "member since", elapsed: "elapsed",
      online: "online", idle: "idle", dnd: "do not disturb", offline: "offline",
      listenSpotify: "Listening to Spotify", playing: "Playing", streaming: "Streaming", listening: "Listening to", watching: "Watching", competing: "Competing in",
      orange: "orange", lime: "lime", cobalt: "cobalt", red: "red", pink: "pink",
    },
  };
  let lang = "th";
  const t = (k) => (STR[lang] && STR[lang][k]) || STR.th[k] || k;
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  // ค่าจาก config: สตริงล้วน หรือ { th, en } — ภาษาที่ขาดจะถอยไปใช้ th → en → ค่าแรกที่มี
  const tx = (v) => {
    if (v == null) return "";
    if (isObj(v)) {
      const s = v[lang] ?? v.th ?? v.en ?? Object.values(v)[0];
      return s == null ? "" : String(s);
    }
    return String(v);
  };
  const langOf = (s) => (/[\u0E00-\u0E7F]/.test(String(s)) ? "th" : "en");    // ป้าย lang ให้ข้อความที่มาจาก config
  function pickLang() {
    const saved = store.get("bio.lang");
    if (saved === "th" || saved === "en") return saved;
    const c = String(P.lang || "th").toLowerCase();
    if (c === "auto") return /^th\b/i.test((navigator.languages && navigator.languages[0]) || navigator.language || "") ? "th" : "en";
    return c === "en" ? "en" : "th";
  }
  const ownerName = () => tx(P.name) || "your name";
  const handleOf = () => tx(P.handle) || ownerName();

  /* ตัวจับเวลาที่หยุดเองตอนแท็บถูกซ่อน (document.hidden) แล้วเดินต่อเมื่อกลับมา:
     loop = setInterval ที่หยุด/เริ่มใหม่ (onShow = เรียกทันทีตอนกลับมา), later = setTimeout ที่ค้างไว้จนกว่าแท็บจะมองเห็น */
  const loops = [], waiting = [];
  const later = (fn, ms) => setTimeout(() => (document.hidden ? waiting.push(fn) : fn()), ms);
  /* งานที่ไม่จำเป็นต่อเฟรมแรก: ทำตอนว่าง (idle) และคืนเธรดหลักระหว่างก้อน เพื่อไม่ให้ตอนเริ่มเป็น long task ก้อนเดียว */
  const idle = (fn, timeout = 2000) => (typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(fn, { timeout }) : setTimeout(fn, 200));
  const nextTask = () => (window.scheduler && typeof window.scheduler.yield === "function" ? window.scheduler.yield() : new Promise((r) => setTimeout(r)));
  /* อ่านเลย์เอาต์ (วัดขนาด/โฟกัส) ทั้งหมดรวมเป็นคิวเดียวที่รันใน rAF ก่อนวาดเฟรมแรก: เลย์เอาต์คำนวณครั้งเดียว ไม่ถูกบังคับซ้ำกลางสคริปต์ */
  const frameQ = [];
  const beforePaint = (fn) => { frameQ.push(fn); if (frameQ.length === 1) requestAnimationFrame(() => frameQ.splice(0).forEach((f) => f())); };
  function loop(fn, ms, onShow) {
    const L = { id: 0, show: onShow, on() { if (!L.id) L.id = setInterval(fn, ms); }, off() { clearInterval(L.id); L.id = 0; } };
    loops.push(L);
    if (!document.hidden) L.on();
    return L;
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { loops.forEach((L) => L.off()); return; }
    loops.forEach((L) => { L.on(); if (L.show) L.show(); });
    waiting.splice(0).forEach((f) => f());
  });

  // อนุญาตเฉพาะ https/http/mailto/tel/#/relative — javascript:, data: ฯลฯ กลายเป็น "#"
  const SAFE_SCHEMES = ["https:", "http:", "mailto:", "tel:"];
  function safeHref(u) {
    const t = String(u == null ? "" : u).trim();
    if (!t) return "#";
    const m = /^([a-z][a-z0-9+.-]*):/i.exec(t.replace(/[\u0000- \u007f-\u009f]/g, ""));   // เบราว์เซอร์ข้าม tab/newline ในชื่อ scheme
    return m && !SAFE_SCHEMES.includes(m[1].toLowerCase() + ":") ? "#" : t;
  }
  const linkAttrs = (url) => {
    const href = safeHref(url);
    return /^https?:/i.test(href) ? { href, target: "_blank", rel: "noopener noreferrer" } : { href };
  };

  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "style") n.style.cssText = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids);
    return n;
  }

  const escXml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[c]));

  // Intl.Segmenter: Safari 14.1+, Firefox 125+ — ตัวเก่าใช้ regex แทน (ตัวอักษร + เครื่องหมายผสม เช่น สระ/วรรณยุกต์ไทย, ZWJ ของ emoji)
  let graphemeRe = null;
  try { graphemeRe = new RegExp("(?:\\P{M}\\p{M}*|\\p{M}+)(?:\\u200d\\P{M}\\p{M}*)*", "gu"); } catch { /* ไม่รองรับ \p{} → Array.from */ }
  let segmenter = null;                                  // สร้างครั้งเดียว (การสร้างโหลดข้อมูล ICU — แพงกว่าการแบ่งข้อความมาก)
  // ตัวอักษรแรกของชื่อ (ใช้ทำรูปสำรอง/ไอคอนแท็บ): ตัวละตินตามด้วยอักขระ < U+0300 ไม่มีทางรวมกลุ่มกับตัวถัดไป → ไม่ต้องโหลด Segmenter ตอนเปิดหน้า
  const firstGrapheme = (s) => { s = String(s); return /^[A-Za-z0-9](?![^\u0000-\u02ff])/.test(s) ? s[0] : graphemes(s)[0]; };
  const graphemes = (s) => {
    s = String(s);
    if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
      try { segmenter = segmenter || new Intl.Segmenter(undefined, { granularity: "grapheme" }); return Array.from(segmenter.segment(s), (x) => x.segment); } catch { /* fall through */ }
    }
    return (graphemeRe && s.match(graphemeRe)) || Array.from(s);
  };

  function countUp(node, to, ms = 1200, suffix = "") {
    let nf = null;                                        // Intl.NumberFormat เดียวใช้ทุกเฟรม (toLocaleString() สร้างใหม่ทุกครั้ง)
    try { nf = new Intl.NumberFormat(); } catch { /* ใช้ toLocaleString แทน */ }
    const fmt = (v) => (nf ? nf.format(Math.round(v)) : Math.round(v).toLocaleString()) + suffix;
    if (reduced) { node.textContent = fmt(to); return; }
    const t0 = performance.now();
    const f = (now) => {
      const k = clamp((now - t0) / ms, 0, 1);
      node.textContent = fmt(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  /* ---------------------------------------------------------
     UI icons (stroke style, 24×24)
     --------------------------------------------------------- */
  const UI = {
    pin: '<path d="M12 21s-7-6.2-7-11.2a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.2 3.6-7 8-7s8 2.8 8 7"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 5.5 8-5.5"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    play: '<path d="M8 5.2v13.6L19.2 12z" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
    pause: '<rect x="6" y="5" width="4.2" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
    volume: '<path d="M11 5 6.5 9h-3v6h3L11 19z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.2a8.2 8.2 0 0 1 0 11.6"/>',
    mute: '<path d="M11 5 6.5 9h-3v6h3L11 19z"/><path d="m16 9.5 5 5m0-5-5 5"/>',
    share: '<circle cx="18" cy="5.5" r="2.7"/><circle cx="6" cy="12" r="2.7"/><circle cx="18" cy="18.5" r="2.7"/><path d="m8.4 10.7 7.2-3.9M8.4 13.3l7.2 3.9"/>',
    star: '<path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z" fill="currentColor" stroke="none"/>',
    repo: '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3"/>',
    people: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 5.3a3.4 3.4 0 0 1 0 6.4M18 14.4c2.2.8 3.5 2.7 3.5 5.6"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4m8-4v4"/>',
    flip: '<path d="M4 11.5a8 8 0 0 1 14-4.6l2 2.1"/><path d="M20.2 4.5v4.6h-4.6"/><path d="M20 12.5a8 8 0 0 1-14 4.6L4 15"/><path d="M3.8 19.5v-4.6h4.6"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 19.5h14"/>',
    prev: '<path d="M18.5 5.6v12.8L9 12z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="5" y="5.4" width="2.6" height="13.2" rx="1" fill="currentColor" stroke="none"/>',
    next: '<path d="M5.5 5.6v12.8L15 12z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="16.4" y="5.4" width="2.6" height="13.2" rx="1" fill="currentColor" stroke="none"/>',
    down: '<path d="m6 9.5 6 6 6-6"/>',
    laptop: '<rect x="4.5" y="5" width="15" height="10.5" rx="1.8"/><path d="M2.5 19.5h19"/>',
    gamepad: '<path d="M7.2 7.5h9.6a4.6 4.6 0 0 1 4.5 5.5l-.6 3a2.4 2.4 0 0 1-4 1.3L14 15.5h-4l-3.7 1.8a2.4 2.4 0 0 1-4-1.3l-.6-3a4.6 4.6 0 0 1 4.5-5.5z"/><path d="M8 10.2v3.2M6.4 11.8h3.2"/><circle cx="15.4" cy="11" r=".7" fill="currentColor"/><circle cx="17.6" cy="13" r=".7" fill="currentColor"/>',
    moon: '<path d="M20 14.6A8.6 8.6 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6z"/>',
    coffee: '<path d="M4.5 9.5h12v6a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z"/><path d="M16.5 10.8h1.4a2.4 2.4 0 0 1 0 4.8h-1.4"/><path d="M8.3 3.5c-.8 1 .8 1.8 0 3M12.3 3.5c-.8 1 .8 1.8 0 3"/>',
    bolt: '<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    rocket: '<path d="M12 2.5c3.5 2 5 5.5 4.5 10l-2.2 2.3H9.7L7.5 12.5C7 8 8.5 4.5 12 2.5z"/><circle cx="12" cy="9.5" r="1.6"/><path d="M7.7 13.5 5 16.5l3 .3M16.3 13.5l2.7 3-3 .3M10.5 18.5 12 21.5l1.5-3"/>',
    mailbox: '<path d="M3.5 19v-8a4.5 4.5 0 0 1 4.5-4.5h8a4.5 4.5 0 0 1 4.5 4.5v8z"/><path d="M13.5 6.5V19M6.8 11h3.2M17.3 3v3.5h2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/>',
    bot: '<rect x="4.5" y="8" width="15" height="11" rx="3"/><path d="M12 4.6V8M2.5 12.5v3M21.5 12.5v3"/><circle cx="12" cy="4" r="1"/><circle cx="9" cy="13" r="1" fill="currentColor"/><circle cx="15" cy="13" r="1" fill="currentColor"/><path d="M9.6 16.3h4.8"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.6"/>',
    flask: '<path d="M9.5 3.5h5M10.5 3.5v6L5 19a1.5 1.5 0 0 0 1.3 2.2h11.4A1.5 1.5 0 0 0 19 19l-5.5-9.5v-6"/><path d="M7.8 15h8.4"/>',
    folder: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    code: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13"/>',
    music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    camera: '<path d="M4 8.5a2 2 0 0 1 2-2h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/>',
    book: '<path d="M4.5 5.5A1.5 1.5 0 0 1 6 4h13v15H6a1.5 1.5 0 0 0-1.5 1.5z"/><path d="M4.5 20.5v-15M8.5 8h6"/>',
    verified: '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="m7.8 12.4 2.9 2.9 5.6-6" stroke="#fff" stroke-width="2.2"/>',
  };
  const UI_HAS = (name) => typeof name === "string" && Object.prototype.hasOwnProperty.call(UI, name);
  const SVGNS = "http://www.w3.org/2000/svg";
  const svgNode = (cls, attrs) => {
    const n = document.createElementNS(SVGNS, "svg");
    n.setAttribute("class", cls); n.setAttribute("viewBox", "0 0 24 24"); n.setAttribute("aria-hidden", "true");
    for (const [k, v] of Object.entries(attrs || {})) n.setAttribute(k, v);
    return n;
  };
  // ไอคอน UI: ประกอบจากแผนที่ค่าคงที่ UI เท่านั้น (ข้อมูลจากภายนอกไม่มีทางเข้า innerHTML)
  function icon(name) {
    const n = svgNode("i", { fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" });
    n.innerHTML = UI_HAS(name) ? UI[name] : UI.link;
    return n;
  }
  // ไอคอนแบรนด์: path d จาก icons.js (ค่าคงที่) ใส่ผ่าน setAttribute
  function brandIcon(d) {
    const n = svgNode("brand");
    const path = document.createElementNS(SVGNS, "path");
    path.setAttribute("d", d);
    n.append(path);
    return n;
  }
  $$("[data-icon]").forEach((n) => n.replaceChildren(icon(n.dataset.icon)));
  // config: icon: "ชื่อ" (วาดเป็น SVG เส้น) มาก่อน; ถ้าไม่มีใช้ emoji: "🚀" (ข้อความล้วน); ไม่มีทั้งคู่ = ไอคอนสำรอง
  function glyph(item, fallback) {
    const ic = item && item.icon, em = item && item.emoji;
    if (UI_HAS(ic)) return icon(ic);
    if (em) return document.createTextNode(String(em));
    return icon(fallback);
  }

  /* ---------------------------------------------------------
     Themes
     --------------------------------------------------------- */
  const THEMES = {
    orange: "#ff5a1f",
    lime: "#c9f03a",
    cobalt: "#2b4be0",
    red: "#d3271c",
    pink: "#ff4d9d",
  };
  // names from the previous design still work in config.js / saved choices
  const LEGACY = { violet: "cobalt", ocean: "cobalt", rose: "pink", emerald: "lime", sunset: "orange" };
  const themeName = (n) => (THEMES[n] ? n : LEGACY[n] || "orange");

  // generated fallback photo: a silhouette + letter on paper (the CSS duotone inks it)
  function makeAvatar() {
    const letter = escXml(firstGrapheme(ownerName()).toUpperCase());
    const s =
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 140 170'>` +
      `<rect width='140' height='170' fill='#f1ece0'/><rect y='128' width='140' height='42' fill='#6b665b'/>` +
      `<circle cx='70' cy='62' r='30' fill='#2a2722'/><path d='M14 170c0-42 25-62 56-62s56 20 56 62z' fill='#2a2722'/>` +
      `<text x='70' y='160' text-anchor='middle' font-family='Arial Black,Helvetica,Arial,sans-serif' font-size='44' font-weight='900' fill='#f1ece0'>${letter}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }

  // favicon = tiny badge in the current ink colour
  function setFavicon(hex) {
    const letter = escXml(firstGrapheme(ownerName()).toUpperCase());
    const s =
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>` +
      `<rect x='12' y='3' width='40' height='58' rx='5' fill='#efe9dc'/><rect x='25' y='8' width='14' height='4' rx='2' fill='#161513'/>` +
      `<rect x='12' y='17' width='40' height='11' fill='${hex}'/>` +
      `<text x='32' y='53' font-size='22' font-family='Arial Black,Helvetica,Arial,sans-serif' font-weight='900' text-anchor='middle' fill='#1c1a17'>${letter}</text></svg>`;
    let link = $('link[rel="icon"]');
    if (!link) { link = el("link", { rel: "icon" }); document.head.append(link); }
    link.href = "data:image/svg+xml," + encodeURIComponent(s);
  }

  function applyTheme(name, persist, soon) {
    name = themeName(name);
    root.dataset.theme = name;
    if (persist) store.set("bio.theme", name);
    $$("#themeList button").forEach((b) => {
      const on = b.dataset.theme === name;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;                           // roving tabindex: Tab เข้า/ออกกลุ่มครั้งเดียว ลูกศรเลื่อนเลือก
    });
    if (soon) idle(() => setFavicon(THEMES[root.dataset.theme] || THEMES[name]));   // ตอนเปิดหน้า: ไอคอนแท็บไม่ต้องรอเฟรมแรก (ใช้ธีมปัจจุบัน ณ ตอนนั้น เผื่อผู้ใช้เปลี่ยนก่อน)
    else setFavicon(THEMES[name]);
  }

  // ชื่อสีของสวอตช์ตามภาษา (aria-label + title)
  function labelThemes() {
    $$("#themeList button").forEach((b) => { const n = t(b.dataset.theme); b.setAttribute("aria-label", n); b.title = n; });
  }

  function setupThemePicker() {
    const box = $(".themes"), toggle = $("#themeToggle"), list = $("#themeList");
    for (const [name, hex] of Object.entries(THEMES)) {
      list.append(el("button", {
        type: "button", role: "radio", "aria-checked": "false",
        "data-theme": name, style: `--sw:${hex}`,
      }));
    }
    labelThemes();
    list.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-theme]");
      if (b) applyTheme(b.dataset.theme, true);
    });
    // radiogroup: ←↑ / →↓ / Home / End ย้ายโฟกัสพร้อมเลือกธีม (เหมือน radio ปกติ)
    list.addEventListener("keydown", (e) => {
      const btns = $$("button", list), i = btns.indexOf(document.activeElement), n = btns.length;
      if (i < 0) return;
      const j = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      btns[j].focus();
      applyTheme(btns[j].dataset.theme, true);
    });
    const setOpen = (open) => { box.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open)); };
    toggle.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!box.classList.contains("open")); });
    document.addEventListener("click", (e) => { if (!box.contains(e.target)) setOpen(false); });
    addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !box.classList.contains("open")) return;
      if (list.contains(document.activeElement)) toggle.focus();   // ปิดแล้วรายการจะซ่อน → คืนโฟกัสให้ปุ่ม
      setOpen(false);
    });
  }

  /* ---------------------------------------------------------
     Typewriter
     --------------------------------------------------------- */
  function typeOnce(node, text, speed = 70) {
    const g = graphemes(text);
    let i = 0;
    (function step() {
      node.textContent = g.slice(0, ++i).join("");
      if (i < g.length) later(step, speed + rand(-20, 25));
    })();
  }

  /* Label maker: each line prints in left -> right while the previous strip is fed out
     to the left, so the strip is never blank. Reduced motion: plain swap every 4s.
     เรียกซ้ำได้ (เช่นตอนผู้ใช้สลับ reduced motion) — รอบเก่าหยุดเองด้วย gen; ทุกขั้นหยุดรอตอนแท็บถูกซ่อน (later) */
  let bioGen = 0;
  function labelLoop(node, lines, o = {}) {
    const gen = ++bioGen;
    const L = lines.map(graphemes).filter((g) => g.length);
    node.replaceChildren();
    if (!L.length) return;
    if (reduced) {
      let k = 0;
      node.textContent = L[0].join("");
      if (L.length > 1) (function swap() {
        later(() => { if (gen !== bioGen) return; node.textContent = L[++k % L.length].join(""); swap(); }, 4000);
      })();
      return;
    }
    let i = 0, cur = null;
    function next() {
      if (gen !== bioGen) return;
      const g = L[i++ % L.length], old = cur;
      const done = document.createTextNode(""), caret = el("i", { class: "caret" });
      const line = (cur = el("span", { class: "bio-line in" }, done, caret));
      node.append(line);
      if (old) {
        const c = old.querySelector(".caret");
        if (c) c.remove();
        old.classList.remove("in"); old.classList.add("out");
        setTimeout(() => old.remove(), 340);
      }
      let n = 0, fresh = null;
      (function step() {
        if (gen !== bioGen) return;
        n++;
        done.data = g.slice(0, n - 1).join("");
        if (fresh) fresh.remove();
        fresh = el("span", { class: "bio-ch", text: g[n - 1] });
        line.insertBefore(fresh, caret);
        if (n < g.length) later(step, (o.speed ?? 62) + rand(-18, 26));
        else if (L.length > 1) later(next, o.hold ?? 2200);
      })();
    }
    next();
  }

  /* ---------------------------------------------------------
     Render profile from config
     --------------------------------------------------------- */
  // บรรทัด bio ที่ใช้ได้ (ตัดบรรทัดว่างทิ้ง) — bio เป็นอาร์เรย์ของสตริง/{th,en} หรือ { th: [...], en: [...] } ก็ได้
  const bioLines = () => {
    let b = P.bio;
    if (isObj(b)) b = b[lang] ?? b.th ?? b.en;
    return (Array.isArray(b) ? b : b ? [b] : []).map((x) => tx(x).trim()).filter(Boolean);
  };

  // ผลจาก GitHub เก็บไว้ที่นี่ เพื่อวาดซ้ำได้ตอนสลับภาษา (ไม่ต้องยิง API อีก)
  const gh = { user: null, repos: {} };
  let statsDone = false;

  /* renderContent(): วาดข้อความทั้งหมดที่ขึ้นกับ config + ภาษา — เรียกซ้ำได้ (สลับภาษา) เพราะทุกส่วน replaceChildren */
  function renderContent() {
    const name = ownerName();
    document.title = name;
    $('meta[property="og:title"]')?.setAttribute("content", name);

    $("#name").textContent = name;
    $("#handle").textContent = "@" + handleOf();
    const uid = String(P.uid ?? 1).padStart(3, "0");
    $("#uid").textContent = uid;
    $("#role").textContent = tx(P.role) || "Developer";
    $("#badgeLabel").textContent = tx(P.badgeLabel) || "ALL ACCESS";
    $("#stampText").textContent = tx(P.stamp) || "STAFF";
    $("#bandYear").textContent = "★ " + new Date().getFullYear();
    $("#strapText").textContent = Array(14).fill(name + " ★").join("  ");
    $("#codeTxt").textContent = handleOf().toUpperCase() + " · " + uid.padStart(6, "0");
    $("#barcode").replaceChildren(...barcodeBars(handleOf()));
    $("#verified").hidden = !P.verified;
    $("#footName").textContent = name;
    $("#year").textContent = new Date().getFullYear();

    // avatar (alt = ชื่อเจ้าของ; รูปสำรองที่สร้างเองเป็นของตกแต่ง → alt ว่าง)
    const img = $("#avatar");
    const useGenerated = () => { img.dataset.gen = "1"; img.alt = ""; img.src = makeAvatar(); };
    if (P.avatar) {
      if (img.dataset.gen) img.alt = "";
      else {
        img.alt = name;
        if (!img.getAttribute("src")) { img.addEventListener("error", useGenerated, { once: true }); img.src = P.avatar; }
      }
    } else { img.alt = ""; img.src = makeAvatar(); }

    // bio: แถบพิมพ์ดีดซ่อนจากโปรแกรมอ่านจอ (พิมพ์ทีละตัว) — ให้ข้อความเต็มทุกบรรทัดแทน + ตัวคุมความสูงให้แถบไม่กระโดด
    const lines = bioLines();
    $("#bio").hidden = !lines.length;
    $("#bioSr").textContent = lines.join(" · ");
    $("#bioSizer").replaceChildren(...lines.map((x) => el("span", { text: x })));

    // badges: สติกเกอร์ไม่ใช่ปุ่ม → ไม่เป็น tab stop; ชื่อสำหรับโปรแกรมอ่านจออยู่ที่ role=img
    const badges = $("#badges");
    badges.replaceChildren(...(P.badges || []).map((b) =>
      el("li", { class: "tip", "data-tip": tx(b.label) }, el("span", { class: "stk", role: "img", "aria-label": tx(b.label) }, glyph(b, "star")))));
    badges.hidden = !badges.children.length;

    // meta
    const loc = tx(P.location), pro = tx(P.pronouns);
    $("#metaLoc span:last-child").textContent = loc;
    $("#metaLoc").hidden = !loc;
    $("#metaPro span:last-child").textContent = pro;
    $("#metaPro").hidden = !pro;

    // socials
    const socials = $("#socials");
    socials.replaceChildren(...(P.socials || []).map((s) => {
      const ic = BRANDS[s.icon], label = tx(s.label);
      return el("li", {}, el("a", { class: "tip", ...linkAttrs(s.url), "aria-label": label, "data-tip": label },
        ic ? brandIcon(ic.d) : icon(s.icon === "mail" ? "mail" : "link")));
    }));
    socials.hidden = !socials.children.length;

    // wide links
    const links = $("#links");
    links.replaceChildren(...(P.links || []).map((l) =>
      el("a", { class: "link", ...linkAttrs(l.url) },
        el("span", { class: "em" }, glyph(l, "link")),
        el("span", {}, el("b", { text: tx(l.title) }), el("small", { text: tx(l.desc) })),
        el("span", { class: "arrow ico" }, icon("arrow")))));

    // projects
    const projBox = $("#projects");
    projBox.replaceChildren(...(P.projects || []).map((pr) => {
      const tags = el("ul", { class: "p-tags" });
      (pr.tags || []).forEach((x) => tags.append(el("li", { text: tx(x) })));
      const meta = el("ul", { class: "p-meta", "aria-label": "GitHub", lang: "en" });
      const a = el("a", { class: "project", ...linkAttrs(pr.url) },
        el("span", { class: "em" }, glyph(pr, "folder")),
        el("span", {}, el("b", { text: tx(pr.title) }), el("small", { text: tx(pr.desc) }), tags.children.length ? tags : "", meta),
        el("span", { class: "arrow ico" }, icon("arrow")));
      if (REPO_RE.test(pr.repo || "")) { a.dataset.repo = pr.repo; fillRepoMeta(a, gh.repos[pr.repo]); }
      return a;
    }));

    // placeholder links ("#") should not jump to the top
    $$('a[href="#"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));

    // about — ส่วนที่ว่างถูกซ่อนทั้งหัวข้อ+รายการ
    const A = P.about || {};
    const stats = (A.stats || []), skills = (A.skills || []), facts = (A.facts || []);
    $("#aboutText").textContent = tx(A.text);
    $("#stats").replaceChildren(...stats.map((s) => {
      const suf = s.suffix || "";
      return el("div", { class: "stat" }, el("b", { "data-to": s.value, "data-suffix": suf, text: (statsDone ? Math.round(+s.value).toLocaleString() : "0") + suf }), el("span", { text: tx(s.label) }));
    }));
    $("#stats").hidden = !stats.length;
    $("#skills").replaceChildren(...skills.map((x) => el("li", { text: tx(x) })));
    $("#skillsSec").hidden = !skills.length;
    $("#facts").replaceChildren(...facts.map((f) =>
      el("li", {}, el("span", { class: "em" }, glyph(f, "star")), el("span", { text: tx(f.text) }))));
    $("#factsSec").hidden = !facts.length;
    renderGhRow();

    // แท็บที่ไม่มีเนื้อหา = ซ่อน (setupTabs เลือกแท็บแรกที่เหลือ; เหลือแท็บเดียว = ซ่อนแถบแท็บ)
    const hasLinks = socials.children.length || links.children.length;
    const hasAbout = !!(tx(A.text) || stats.length || skills.length || facts.length || USER_RE.test(String(P.github || "").trim()));
    $("#tab-links").hidden = !hasLinks;
    $("#tab-projects").hidden = !projBox.children.length;
    $("#tab-about").hidden = !hasAbout;
  }

  function setupBackground() {
    const bg = P.background || {};
    root.style.setProperty("--dim", bg.dim ?? 0.45);
    const m = $("#bgMedia");
    if (bg.video) {
      const v = el("video", { muted: true, loop: true, autoplay: true, playsinline: true, "aria-hidden": "true" });
      v.muted = true; v.src = bg.video; m.append(v); m.classList.add("has");
      v.play?.().catch(() => {});
    } else if (bg.image) {
      m.style.backgroundImage = `url("${String(bg.image).replace(/"/g, "%22")}")`;
      m.classList.add("has");
    }
  }

  /* ---------------------------------------------------------
     Tabs, clock, views, tab-title
     --------------------------------------------------------- */
  function animateStats() {
    if (statsDone || !entered) return;
    statsDone = true;
    $$(".stat b").forEach((b) => countUp(b, +b.dataset.to, 1200, b.dataset.suffix));
  }

  /* ---------------------------------------------------------
     GitHub API (cached in sessionStorage for 10 min, fails silently)
     --------------------------------------------------------- */
  const GH_TTL = 10 * 60 * 1000;
  const GH_FAIL_TTL = 3 * 60 * 1000;      // ล้มเหลว (เช่นโดนจำกัดโควตา 403) จำไว้สั้นๆ — รีโหลดซ้ำจะไม่ยิง API ซ้ำ

  async function ghFetch(path) {
    const key = "bio.gh:" + path;
    const save = (d) => { try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch { /* ignore */ } };
    try {
      const hit = JSON.parse(sessionStorage.getItem(key) || "null");
      if (hit && Date.now() - hit.t < (hit.d ? GH_TTL : GH_FAIL_TTL)) return hit.d;
    } catch { /* storage blocked or corrupt */ }
    try {
      const r = await fetch("https://api.github.com/" + path, { headers: { Accept: "application/vnd.github+json" } });
      const d = r.ok ? await r.json() : null;
      if (!d || typeof d !== "object") { save(null); return null; }
      save(d);
      return d;
    } catch { save(null); return null; }
  }

  const pill = (name, text, cls) => el("li", { class: cls || "" }, el("span", { class: "ico" }, icon(name)), el("span", { text }));

  // ดาว ★ / ภาษา บนการ์ดโปรเจกต์ (d = ผลจาก GitHub; ไม่มี = ว่างเปล่า → ซ่อน)
  function fillRepoMeta(card, d) {
    const meta = $(".p-meta", card);
    meta.replaceChildren();
    if (!d) return;
    if (Number.isFinite(d.stargazers_count)) meta.append(pill("star", d.stargazers_count.toLocaleString(), "star"));
    if (typeof d.language === "string" && d.language) meta.append(pill("repo", d.language));
  }
  function loadProjectStats() {
    $$("#projects [data-repo]").forEach(async (card) => {
      const repo = card.dataset.repo;
      const d = await ghFetch("repos/" + repo);
      if (!d) return;
      gh.repos[repo] = { stargazers_count: d.stargazers_count, language: d.language };   // เก็บเฉพาะที่ใช้วาด
      $$("#projects [data-repo]").filter((c) => c.dataset.repo === repo).forEach((c) => fillRepoMeta(c, gh.repos[repo]));
    });
  }

  function renderGhRow() {
    const row = $("#ghRow"), d = gh.user;
    row.replaceChildren();
    if (d) {
      const item = (ic, ...kids) => el("li", {}, el("span", { class: "ico" }, icon(ic)), ...kids);
      if (Number.isFinite(d.public_repos)) row.append(item("repo", el("b", { text: d.public_repos.toLocaleString() }), el("span", { text: t("repos") })));
      if (Number.isFinite(d.followers)) row.append(item("people", el("b", { text: d.followers.toLocaleString() }), el("span", { text: t("followers") })));
      const yr = new Date(d.created_at).getFullYear();
      if (Number.isFinite(yr)) row.append(item("cal", el("span", { text: t("since") }), el("b", { text: String(yr) })));
    }
    row.hidden = !row.children.length;
  }
  async function loadGithubUser() {
    const user = String(P.github || "").trim();
    if (!USER_RE.test(user)) return;
    const d = await ghFetch("users/" + user);
    if (!d) return;
    gh.user = { public_repos: d.public_repos, followers: d.followers, created_at: d.created_at };
    renderGhRow();
  }

  /* แท็บ: ซ่อนแท็บที่ไม่มีเนื้อหา (render ตั้ง hidden ไว้แล้ว) — เหลือ 1 แท็บ = ซ่อนแถบแท็บ,
     ไม่เหลือเลย = คงแท็บ Links ไว้ แต่ซ่อนกระดาษทั้งแผ่น */
  const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';
  function setupTabs() {
    const bar = $("#tabs"), all = $$('[role="tab"]', bar);
    if (all.every((t) => t.hidden)) { all[0].hidden = false; $(".sheet").hidden = true; }
    const tabs = all.filter((t) => !t.hidden);
    const panelOf = (t) => document.getElementById(t.getAttribute("aria-controls"));
    const panels = tabs.map(panelOf);
    all.forEach((t) => { panelOf(t).hidden = true; });
    panels.forEach((pn) => { if (!pn.querySelector(FOCUSABLE)) pn.tabIndex = 0; });   // แผงที่ไม่มีอะไรให้โฟกัส → เลื่อน/อ่านด้วยคีย์บอร์ดได้
    bar.hidden = tabs.length < 2;
    let cur = 0;
    const place = () => {
      bar.style.setProperty("--ix", tabs[cur].offsetLeft + "px");
      bar.style.setProperty("--iw", tabs[cur].offsetWidth + "px");
    };
    let placeQ = false;
    const placeSoon = () => { if (!placeQ) { placeQ = true; beforePaint(() => { placeQ = false; place(); }); } };   // ฟอนต์ทยอยโหลด → วัดครั้งเดียวต่อเฟรม
    function select(i, focus, batched) {
      cur = i;
      tabs.forEach((t, j) => {
        t.setAttribute("aria-selected", String(j === i));
        t.tabIndex = j === i ? 0 : -1;
        panels[j].hidden = j !== i;
      });
      if (batched) placeSoon(); else place();            // ครั้งแรกตอนเปิดหน้า: วัดในคิวก่อนวาดเฟรมแรก (ไม่ใช่กลางสคริปต์)
      if (focus) tabs[i].focus();
      if (panels[i].id === "panel-about") animateStats();
    }
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(i));
      t.addEventListener("keydown", (e) => {
        const n = tabs.length;
        if (e.key === "ArrowRight") { e.preventDefault(); select((i + 1) % n, true); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); select((i - 1 + n) % n, true); }
        else if (e.key === "Home") { e.preventDefault(); select(0, true); }
        else if (e.key === "End") { e.preventDefault(); select(n - 1, true); }
      });
    });
    select(0, false, true);
    addEventListener("resize", place);
    document.fonts && document.fonts.ready.then(placeSoon);
    return { current: () => panels[cur], place };
  }

  function setupClock() {
    const out = $("#metaTime span:last-child");
    const opts = { hour: "2-digit", minute: "2-digit", hour12: false, timeZoneName: "short" };
    let fmt;
    try { fmt = new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: P.timezone || undefined }); }
    catch { fmt = new Intl.DateTimeFormat("en-GB", opts); }
    let prev = "";
    const draw = () => {
      const parts = fmt.formatToParts(new Date());
      const g = (t) => (parts.find((p) => p.type === t) || {}).value || "";
      const key = g("hour") + g("minute");
      if (key === prev) return;
      prev = key;
      out.replaceChildren(g("hour"), el("i", { class: "colon", text: ":" }), g("minute") + " ", el("span", { class: "tz", text: g("timeZoneName") }));
    };
    draw();
    loop(draw, 1000, draw);          // หยุดตอนแท็บซ่อน แล้ววาดใหม่ทันทีที่กลับมา
  }

  function setupViews(node) {
    const base = P.views?.base ?? 0;
    let n = +store.get("bio.views") || 0;
    try {
      if (!sessionStorage.getItem("bio.counted")) { n++; store.set("bio.views", n); sessionStorage.setItem("bio.counted", "1"); }
    } catch { n = Math.max(n, 1); }
    return () => countUp(node, base + Math.max(n, 1), 1400);
  }

  /* ชื่อแท็บพิมพ์ดีดแบบ gun.lol: เล่นไม่กี่รอบแล้วหยุดที่ชื่อเฉยๆ (ไม่แก้ document.title ตลอดไป)
     — หยุดตอนแท็บซ่อน, เล่นอีก 1 รอบทุกครั้งที่กลับมา, ไม่เล่นถ้า reduced motion หรือ titleAnimation: false */
  function setupTitleAnimation() {
    if (!P.titleAnimation) return;
    const full = Array.from("@" + handleOf());
    if (full.length < 2) return;
    const frames = [];
    for (let i = 1; i <= full.length; i++) frames.push(full.slice(0, i).join(""));
    for (let i = 0; i < 10; i++) frames.push(full.join(""));
    for (let i = full.length - 1; i >= 1; i--) frames.push(full.slice(0, i).join(""));
    const STEP = 220, rest = () => { document.title = ownerName(); };
    let run = 0;
    function play(cycles) {
      const id = ++run, total = frames.length * cycles;
      let k = 0;
      (function tick() {
        if (id !== run) return;
        if (reduced || k >= total) { rest(); return; }
        document.title = frames[k++ % frames.length] + "​";
        later(tick, STEP);
      })();
    }
    play(3);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) play(1); });
    reducedListeners.push(() => { if (reduced) { run++; rest(); } else play(1); });
  }

  /* ---------------------------------------------------------
     Badge: decorative barcode, name fitting, lanyard physics
     --------------------------------------------------------- */
  // fake (non-scannable) barcode made from the handle's characters — คืนค่าเป็นโหนด <rect>
  function barcodeBars(str) {
    const widths = [2, 1, 1, 2, 1, 3];                       // start guard
    for (const ch of Array.from(String(str).toUpperCase())) {
      const c = ch.codePointAt(0);
      for (let i = 0; i < 6; i++) widths.push(1 + ((c >> i) & 1) + (i % 3 === 0 ? 1 : 0));
    }
    widths.push(3, 1, 1, 2, 1, 2);                           // stop guard
    const total = widths.reduce((a, b) => a + b, 0);
    let x = 0;
    const out = [];
    widths.forEach((w, i) => {
      const wd = (w * 200) / total;
      if (i % 2 === 0) {
        const r = document.createElementNS(SVGNS, "rect");
        r.setAttribute("x", x.toFixed(2)); r.setAttribute("y", "0"); r.setAttribute("width", wd.toFixed(2)); r.setAttribute("height", "10");
        out.push(r);
      }
      x += wd;
    });
    return out;
  }

  /* ชื่อยาว: ลดขนาดจนพอดี 1 บรรทัด (ขั้นต่ำ 28px) → ไม่พอก็ตัดเป็น 2 บรรทัดแล้วลดต่อ (ขั้นต่ำ 14px)
     → สุดท้ายค่อยตัดด้วย … (line-clamp) เรียกซ้ำตอนฟอนต์โหลดเสร็จและตอนปรับขนาดหน้าต่าง */
  function fitName() {
    const text = $("#name"), box = text.closest(".name");
    box.style.fontSize = ""; text.removeAttribute("data-wrap");
    const base = parseFloat(getComputedStyle(box).fontSize);
    const over = () => text.scrollWidth > text.clientWidth + 1 || text.scrollHeight > text.clientHeight + 1;
    const set = (px) => { box.style.fontSize = px + "px"; };
    let size = base;
    while (over() && size > 28) { size = Math.max(28, size - 2); set(size); }
    if (!over()) return;
    text.setAttribute("data-wrap", "");
    size = Math.min(base, 40); set(size);
    while (over() && size > 14) { size = Math.max(14, size - 2); set(size); }
  }

  /* The badge hangs from the lanyard: one angle (degrees) with a damped spring.
     Drag / flick rotates it, release springs back; reduced motion = no swing. */
  const badge = (() => {
    const hang = $("#hang"), pend = $("#pendulum"), swing = $("#swing"), card = $("#flipper");   // ลาก/แตะได้ทั้งสองด้านของบัตร
    const MAX = 18, K = 38, C = 2.6;
    let a = 0, w = 0, drag = null, running = false, last = 0;

    const apply = () => {
      pend.style.transform = `rotate(${(a * 0.3).toFixed(3)}deg)`;
      swing.style.transform = `rotate(${(a * 0.7).toFixed(3)}deg)`;
      hang.dataset.angle = a.toFixed(2);
    };
    function frame(now) {
      if (document.hidden || reduced) { running = false; return; }      // resumes via visibilitychange
      const dt = Math.min((now - last) / 1000, 0.033); last = now;
      if (!drag) {
        w += (-K * a - C * w) * dt;
        a += w * dt;
        if (Math.abs(a) > MAX) { a = Math.sign(a) * MAX; w *= -0.3; }
        if (Math.abs(a) < 0.02 && Math.abs(w) < 0.25) { a = 0; w = 0; apply(); running = false; return; }
      }
      apply();
      requestAnimationFrame(frame);
    }
    function wake() {
      if (running) return;
      running = true; last = performance.now();
      requestAnimationFrame(frame);
    }
    const kick = (v) => { if (reduced) return; w = clamp(w + v, -420, 420); wake(); };
    document.addEventListener("visibilitychange", () => { if (!document.hidden && (a || w || drag)) wake(); });
    // ผู้ใช้เปิด reduced motion ระหว่างใช้งาน: ปล่อยบัตรให้นิ่งทันที
    reducedListeners.push(() => {
      if (!reduced) return;
      drag = null; a = 0; w = 0;
      pend.style.transform = ""; swing.style.transform = ""; delete hang.dataset.angle;
    });

    // angle of the pointer around the lanyard anchor (positive = clockwise on screen)
    const angleAt = (e) => {
      const r = hang.getBoundingClientRect();
      return (-Math.atan2(e.clientX - (r.left + r.width / 2), e.clientY - r.top) * 180) / Math.PI;
    };
    card.addEventListener("pointerdown", (e) => {
      if (reduced || e.button > 0 || (e.target.closest && e.target.closest("a, button, input, select, textarea, [role=tab]"))) return;
      drag = { id: e.pointerId, a0: a, p0: angleAt(e), x: e.clientX, y: e.clientY, moved: 0, t: performance.now(), prev: a };
      try { card.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      w = 0; wake();
    });
    card.addEventListener("pointermove", (e) => {
      if (drag && e.pointerId === drag.id) {
        drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y));
        const now = performance.now(), dt = Math.max((now - drag.t) / 1000, 0.001);
        a = clamp(drag.a0 + angleAt(e) - drag.p0, -MAX, MAX);
        w = w * 0.5 + ((a - drag.prev) / dt) * 0.5;
        drag.prev = a; drag.t = now;
      } else if (!drag && fine && e.pointerType !== "touch") {
        kick(clamp(e.movementX || 0, -30, 30) * 1.1);          // brush past it and it sways
      }
    });
    const release = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const tap = e.type === "pointerup" && drag.moved < 5;   // pointercancel (เบราว์เซอร์รับไปเลื่อนหน้า) ไม่นับเป็นการแตะ
      const r = card.getBoundingClientRect();
      drag = null;
      w = tap ? (e.clientX > r.left + r.width / 2 ? 160 : -160) : clamp(w, -420, 420);
      wake();
    };
    card.addEventListener("pointerup", release);
    card.addEventListener("pointercancel", release);
    card.addEventListener("lostpointercapture", release);
    return { kick };
  })();

  /* ---------------------------------------------------------
     ด้านหลังบัตร: พลิกบัตร · QR ของหน้านี้ · บันทึกรายชื่อ (vCard)
     --------------------------------------------------------- */
  // URL ที่ QR ชี้ไป: config.siteUrl (ถ้าเป็น http/https) ไม่งั้นหน้านี้เอง (ตัด #hash และ ?query)
  const siteUrl = () => {
    const u = String(P.siteUrl || "").trim();
    return /^https?:\/\//i.test(u) ? u : location.href.split("#")[0].split("?")[0];
  };

  /* QR จริงจาก vendor/qrcode-generator.js (MIT) — โหลดตอนจำเป็นเท่านั้น (ประหยัด ~56 KB ตอนเปิดหน้า):
     prefetch ตอนเบราว์เซอร์ว่างหลังเข้าหน้า + โหลดทันทีที่พลิกบัตรครั้งแรก; โหลดไม่ได้ = โชว์ URL เป็นตัวอักษรแทน (ไม่พังเลย์เอาต์)
     วาดเป็นโหนด <rect> (รวมโมดูลมืดที่ติดกันในแถวเดียวเป็นแท่งเดียว) */
  const QR_SRC = "vendor/qrcode-generator.js";
  let qrDone = false, qrTries = 0, qrWait = null, qrLast = 0;
  function loadQrLib() {
    if (window.qrcode) return Promise.resolve(true);
    if (qrWait) return qrWait;
    if (qrTries >= 2 && Date.now() - qrLast < 8000) return Promise.resolve(false);   // สองครั้งแรกลองได้ทันที (prefetch + พลิก); หลังนั้นเว้น 8 วินาที (เน็ตหลุดชั่วคราวแล้วกลับมา → พลิกอีกทีได้ QR; ไม่ยิงซ้ำรัว)
    qrTries++; qrLast = Date.now();
    qrWait = new Promise((resolve) => {
      const sc = document.createElement("script");
      sc.src = QR_SRC; sc.async = true;
      sc.onload = () => { qrWait = null; resolve(!!window.qrcode); };
      sc.onerror = () => { qrWait = null; sc.remove(); resolve(false); };
      document.head.append(sc);
    });
    return qrWait;
  }
  function ensureQr() {
    if (qrDone || OG) return;
    loadQrLib().then(async (ok) => {
      if (qrDone) return;
      if (ok) { await nextTask(); if (!qrDone) buildQr(); }      // คืนเธรดหนึ่งครั้งระหว่างรันไลบรารีกับสร้าง QR — ไม่รวมเป็น long task ก้อนเดียว
      else $(".qr-box").classList.add("fail");
    });
  }
  function prefetchQr() {
    if (qrDone || OG) return;
    const c = navigator.connection;
    if (c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ""))) return;   // โหมดประหยัดข้อมูล: รอจนพลิกจริง
    const go = () => ensureQr();
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 1800);
  }

  function buildQr() {
    const svg = $("#qr"), box = $(".qr-box"), url = siteUrl();
    svg.replaceChildren();
    try {
      const gen = window.qrcode;
      gen.stringToBytes = gen.stringToBytesFuncs["UTF-8"];
      const q = gen(0, "M");
      q.addData(url, "Byte");
      q.make();
      const n = q.getModuleCount(), m = 2, size = n + m * 2;
      const rect = (x, y, w, h, cls) => {
        const r = document.createElementNS(SVGNS, "rect");
        r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", w); r.setAttribute("height", h);
        if (cls) r.setAttribute("class", cls);
        return r;
      };
      svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
      svg.setAttribute("shape-rendering", "crispEdges");
      svg.append(rect(0, 0, size, size, "qr-bg"));
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n;) {
          if (!q.isDark(r, c)) { c++; continue; }
          let e = c;
          while (e < n && q.isDark(r, e)) e++;
          svg.append(rect(c + m, r + m, e - c, 1));
          c = e;
        }
      }
      qrDone = true;
      box.classList.remove("fail");
    } catch { box.classList.add("fail"); }                    // ข้อมูลยาวเกิน/ไลบรารีเสีย → โชว์ URL เป็นตัวอักษร (ปุ่มบันทึกรายชื่อยังใช้ได้)
  }

  // URL ที่โชว์ใต้ QR: ตัด protocol และ index.html ท้ายสุด (ตัวเต็มอยู่ใน title และ aria-label ของ QR)
  const shortUrl = (u) => u.replace(/^https?:\/\//i, "").replace(/index\.html$/i, "");

  function renderBack() {
    const url = siteUrl(), cap = $("#qrCap");
    $("#retName").textContent = "@" + handleOf();
    $("#sigInk").textContent = ownerName();
    $("#fine").replaceChildren(...["fine1", "fine2", "fine3"].map((k) => el("li", { text: t(k) })));
    $("#qr").setAttribute("aria-label", t("qr") + ": " + url);
    cap.textContent = shortUrl(url);
    cap.title = url;
  }

  /* vCard 3.0: ชื่อ, ชื่อเล่น (= handle), ตำแหน่ง, อีเมล/โทรจากลิงก์ mailto:/tel:, URL ของหน้านี้, โซเชียลทุกอันที่เป็น http(s) เป็นฟิลด์ URL พร้อมป้ายชื่อ
     — บรรทัดจบด้วย CRLF และพับบรรทัดที่ 75 ไบต์ตามมาตรฐาน */
  function buildVcard() {
    const ctl = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u2028\u2029]/g;      // ตัวควบคุม (รวม CR เดี่ยวๆ) ทำให้บรรทัดแตก/ฉีดฟิลด์ได้
    const esc = (v) => String(v).replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(ctl, "").replace(/,/g, "\\,").replace(/;/g, "\\;");
    const raw = (v) => String(v).replace(/[\r\n]/g, "").replace(ctl, "");                // ค่า URL: ไม่ต้อง escape แต่ห้ามมีตัวขึ้นบรรทัดใหม่
    const dec = (v) => { try { return decodeURIComponent(v); } catch { return v; } };   // %zz ในลิงก์ mailto:/tel: ต้องไม่ทำให้ทั้งไฟล์พัง
    const enc = new TextEncoder();
    // พับที่ 75 ไบต์ทีละ "ตัวอักษรที่มองเห็น" (ฐาน + สระ/วรรณยุกต์ที่ประกอบ, emoji ZWJ) — ไม่ตัดกลาง UTF-8 และไม่แยกเครื่องหมายผสมไปขึ้นบรรทัดใหม่
    const fold = (line) => {
      let out = "", bytes = 0;
      for (const g of graphemes(line).flatMap((x) => (enc.encode(x).length > 74 ? Array.from(x) : [x]))) {
        const b = enc.encode(g).length;
        if (bytes + b > 75) { out += "\r\n "; bytes = 1; }
        out += g; bytes += b;
      }
      return out;
    };
    const name = ownerName(), handle = handleOf(), role = tx(P.role).trim();
    const all = [...(P.socials || []), ...(P.links || [])];
    const urlOf = (x) => safeHref(x && x.url);
    const mail = all.map(urlOf).find((u) => /^mailto:/i.test(u));
    const tel = all.map(urlOf).find((u) => /^tel:/i.test(u));
    const L = ["BEGIN:VCARD", "VERSION:3.0", "N:;" + esc(name) + ";;;", "FN:" + esc(name), "NICKNAME:" + esc(handle),
      "TITLE:" + esc(role ? role + " (@" + handle + ")" : "@" + handle)];
    if (mail) { const a = dec(mail.slice(7).split("?")[0]).trim(); if (a) L.push("EMAIL;TYPE=INTERNET:" + esc(a)); }
    if (tel) { const a = dec(tel.slice(4)).trim(); if (a) L.push("TEL;TYPE=CELL:" + esc(a)); }
    L.push("URL:" + raw(siteUrl()));
    let k = 0;
    (P.socials || []).forEach((sc) => {
      const u = urlOf(sc);
      if (!/^https?:\/\//i.test(u)) return;
      k++;
      L.push(`item${k}.URL:${raw(u)}`, `item${k}.X-ABLabel:${esc(tx(sc.label) || sc.icon || "link")}`);
    });
    if (tx(P.location)) L.push("NOTE:" + esc(tx(P.location)));
    L.push("END:VCARD");
    return L.map(fold).join("\r\n") + "\r\n";
  }
  function saveContact() {
    const text = buildVcard();
    const safe = handleOf().replace(/[^\w.-]+/g, "");
    const url = URL.createObjectURL(new Blob([text], { type: "text/vcard;charset=utf-8" }));
    const a = el("a", { href: url, download: (safe || "contact") + ".vcf", hidden: true });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast(t("saved"));
  }

  /* พลิกบัตร: .flipper หมุน rotateY 180° (CSS transition; reduced motion = สลับทันที) — ด้านที่ไม่เห็นเป็น inert + aria-hidden + visibility:hidden
     (ชั้นสุดท้ายใช้ได้แม้เบราว์เซอร์ไม่รู้จัก inert) จึงไม่เป็น tab stop และ screen reader ไม่อ่าน; ฟิสิกส์แกว่ง/ลากยังทำงานทั้งสองด้าน */
  const flip = (() => {
    const fl = $("#flipper"), front = $("#badge"), back = $("#badgeBack"), bF = $("#flipFront"), bB = $("#flipBack");
    let flipped = false, dir = 1;
    const face = (node, show) => {
      node.classList.toggle("face-off", !show);
      if (show) { node.removeAttribute("inert"); node.removeAttribute("aria-hidden"); }
      else { node.setAttribute("inert", ""); node.setAttribute("aria-hidden", "true"); }
    };
    function set(on) {
      if (on === flipped) return;
      flipped = on;
      const hidden = on ? front : back, shown = on ? back : front;
      const hadFocus = hidden.contains(document.activeElement);
      fl.classList.toggle("flipped", on);
      face(hidden, false); face(shown, true);
      if (on) ensureQr();
      if (hadFocus) (on ? bB : bF).focus({ preventScroll: true });     // โฟกัสไม่หลุดหายไปกับด้านที่ซ่อน
      dir = -dir; badge.kick(dir * 70);                                // บัตรแกว่งเล็กน้อยตอนพลิก
    }
    const toggle = () => set(!flipped);
    bF.addEventListener("click", toggle);
    bB.addEventListener("click", toggle);
    $("#saveBtn").addEventListener("click", saveContact);
    return { toggle, set, isFlipped: () => flipped };
  })();

  /* ---------------------------------------------------------
     ภาษา: applyI18n (ข้อความ UI ใน HTML) + setLang (วาดเนื้อหาใหม่ทั้งหมด)
     --------------------------------------------------------- */
  function applyI18n() {
    $$("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); if (n.hasAttribute("data-i18n-lang")) n.lang = lang; });
    $$("[data-i18n-aria]").forEach((n) => n.setAttribute("aria-label", t(n.dataset.i18nAria)));
    $$("[data-i18n-tip]").forEach((n) => n.setAttribute("data-tip", t(n.dataset.i18nTip)));
    const lb = $("#langBtn");
    lb.setAttribute("aria-label", t("langBtn"));
    lb.lang = lang; lb.dataset.lang = lang;
  }
  function setLang(l, persist) {
    lang = l === "en" ? "en" : "th";
    root.lang = lang;
    if (persist) store.set("bio.lang", lang);                         // บันทึกเฉพาะตอนผู้ใช้กดเลือกเอง
    applyI18n();
    renderContent();
    renderBack();
    labelThemes();
    player.relabel();
    presence && presence.relabel();
    fitName();
    tabsCtl && tabsCtl.place();
    if (entered && !OG) startBio();
  }

  /* ---------------------------------------------------------
     Audio: procedural lo-fi (no files) or your own track
     --------------------------------------------------------- */
  const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

  // [bass root, pad voicing, pluck pool]
  const AM9 = [45, [57, 60, 64, 67], [60, 64, 67, 71, 72, 76]];
  const FM9 = [41, [57, 60, 64, 67], [60, 64, 65, 67, 69, 72]];
  const CM9 = [48, [55, 59, 62, 64], [64, 67, 71, 72, 74, 76]];
  const G69 = [43, [59, 62, 64, 69], [62, 64, 67, 69, 71, 74]];
  const DM9 = [38, [53, 57, 60, 64], [57, 60, 64, 65, 69, 72]];
  const G13 = [43, [53, 59, 62, 64], [59, 62, 64, 67, 69, 71]];
  const PENTA = [72, 74, 76, 79, 81, 84];
  // เพลง 2: Rain on Tin Roof — D dorian ช้าๆ
  const D2M9 = [38, [53, 57, 60, 64], [57, 60, 62, 64, 65, 69]];
  const BBM9 = [46, [57, 60, 62, 65], [62, 65, 67, 69, 70, 72]];
  const GM9 = [43, [58, 62, 65, 69], [62, 65, 67, 69, 70, 74]];
  const A7S = [45, [55, 60, 64, 67], [60, 64, 67, 69, 72, 76]];
  const FM9B = [41, [57, 60, 64, 67], [60, 64, 67, 69, 72, 76]];
  const EM7 = [40, [55, 59, 62, 67], [59, 62, 64, 67, 69, 71]];
  const PENTA_D = [69, 72, 74, 77, 79, 81];
  // เพลง 3: Sunday Arcade — C major สว่าง เร็ว
  const CM7 = [48, [55, 59, 64, 67], [67, 71, 72, 74, 76, 79]];
  const AM7 = [45, [57, 60, 64, 67], [69, 72, 74, 76, 79, 81]];
  const FM7 = [41, [57, 60, 64, 69], [69, 72, 74, 77, 79, 81]];
  const G7 = [43, [59, 62, 65, 67], [67, 71, 74, 76, 79, 83]];
  const EM7B = [40, [55, 59, 62, 67], [67, 71, 74, 76, 79, 83]];
  const PENTA_C = [76, 79, 81, 84, 86, 88];

  /* เพลงที่สร้างสด 3 อารมณ์ = พารามิเตอร์ของเอนจินตัวเดียวกัน
     bpm · progs (คอร์ด 4 ตัว × 2 ชุดสลับกัน) · swing (สัดส่วนเลื่อนโน้ตจังหวะ off-beat) · cutoff (โทนรวม, Hz) · vinyl (เสียงแผ่นเสียง) · rain (เสียงฝน)
     pluckP = ความน่าจะเป็นของโน้ต pluck ในแต่ละ step · bellP = ระฆัง · bassAlt = เบสเสริม · beat = ความดังกลอง (0 = ไม่มี) · snare · arp = ลีดชิปแบบอาร์เพจโจ */
  const TRACKS = [
    { key: "midnight", title: "Midnight Drive", artist: "generated live · lo-fi", bpm: 74, progs: [[AM9, FM9, CM9, G69], [DM9, G13, CM9, AM9]], penta: PENTA,
      swing: 0.16, cutoff: 4200, vinyl: 0.14, rain: 0, pluckWave: "sine", pluckLP: 20000, pluckGain: 0.11, pluckP: [0.8, 0.2, 0.55, 0.4, 0.7, 0.25, 0.5, 0.35],
      bellP: 0.24, bassAlt: 0.5, beat: 1, snare: true, arp: 0 },
    { key: "rain", title: "Rain on Tin Roof", artist: "generated live · rain + keys", bpm: 62, progs: [[D2M9, BBM9, GM9, A7S], [FM9B, EM7, D2M9, CM9]], penta: PENTA_D,
      swing: 0.24, cutoff: 2700, vinyl: 0.07, rain: 0.04, pluckWave: "triangle", pluckLP: 2400, pluckGain: 0.1, pluckP: [0.7, 0.12, 0.4, 0.22, 0.55, 0.12, 0.38, 0.2],
      bellP: 0.34, bassAlt: 0.3, beat: 0.45, snare: false, arp: 0, trim: 1.05 },
    { key: "arcade", title: "Sunday Arcade", artist: "generated live · chiptune pop", bpm: 98, progs: [[CM7, AM7, FM7, G7], [FM7, G69, EM7B, AM7]], penta: PENTA_C,
      swing: 0.07, cutoff: 6800, vinyl: 0.02, rain: 0, pluckWave: "triangle", pluckLP: 5200, pluckGain: 0.1, pluckP: [0.85, 0.3, 0.6, 0.45, 0.8, 0.35, 0.6, 0.45],
      bellP: 0.12, bassAlt: 0.7, beat: 1.1, snare: true, arp: 1, trim: 1 },
  ];

  const SYNTH_STAGES = 5;                                // ไม่ใช้ static class field: Safari 14.0 แยกวิเคราะห์ไม่ได้ ทั้งสคริปต์จะพัง
  class Synth {
    constructor(o) { this.level = o.volume ?? 0.35; this.beat = o.beat !== false; this.playing = false; this.ctx = null; this.analyser = null; this.ti = 0; this.T = TRACKS[0]; this.stage = 0; }

    /* สร้างเอนจินเป็นขั้นๆ (STAGES): กดเล่น = init() ทำครบทุกขั้นทันทีในจังหวะเดียว (ต้องอยู่ใน gesture); เปิดหน้าแบบข้ามแตะ (#enter)
       = warm() ทำทีละขั้นคั่นด้วยการคืนเธรด จึงไม่เป็น long task ก้อนเดียว — init() เรียกซ้ำกลางทางได้ (ทำขั้นที่เหลือต่อ) */
    ready() { return this.stage >= SYNTH_STAGES; }
    init() { while (!this.ready()) { this.build(this.stage); this.stage++; } }
    async warm() { while (!this.ready()) { this.build(this.stage); this.stage++; await nextTask(); } }
    build(n) {
      if (n === 0) return this.buildGraph();
      if (n === 1) { this.ir = this.impulse(2.8, 2.6); return; }
      if (n === 2) { this.verb.buffer = this.ir; this.ir = null; return; }       // ตั้ง buffer ให้ ConvolverNode (หนักในตัวเอง) แยกจากการสร้างข้อมูล
      if (n === 3) { this.noise = this.noiseBuf(2); this.vinyl(); return; }
      this.rainLayer(); this.tb = null; this.applyTrack(true);
    }
    buildGraph() {
      const AC = window.AudioContext || window.webkitAudioContext;
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* Safari 16.4+: เล่นได้แม้เปิดสวิตช์เงียบ */ }
      const ctx = (this.ctx = new AC());
      ctx.addEventListener("statechange", () => this.halted());
      this.master = ctx.createGain(); this.master.gain.value = 0;
      this.bus = ctx.createGain(); this.bus.gain.value = 0.9;
      this.tone = ctx.createBiquadFilter(); this.tone.type = "lowpass"; this.tone.frequency.value = this.T.cutoff; this.tone.Q.value = 0.3;
      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -20; this.comp.knee.value = 24; this.comp.ratio.value = 3; this.comp.attack.value = 0.01; this.comp.release.value = 0.25;
      this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 128; this.analyser.smoothingTimeConstant = 0.8;
      this.bus.connect(this.tone); this.tone.connect(this.comp);
      this.comp.connect(this.master); this.comp.connect(this.analyser);
      this.master.connect(ctx.destination);

      this.verb = ctx.createConvolver();
      this.send = ctx.createGain();
      const wet = ctx.createGain(); wet.gain.value = 0.55;
      this.send.connect(this.verb); this.verb.connect(wet); wet.connect(this.bus);
    }

    /* เลือกเพลง (ก่อน init = แค่จำไว้) — หลัง init: เพลงเก่า fade ออก เพลงใหม่ fade เข้า (crossfade) แล้วเริ่มนับจังหวะใหม่จาก bar 0 */
    setTrack(i) {
      this.ti = clamp(i | 0, 0, TRACKS.length - 1);
      this.T = TRACKS[this.ti];
      if (this.ready()) this.applyTrack(false);       // ยังสร้างไม่ครบ = applyTrack(true) ขั้นสุดท้ายใช้ this.T ที่เพิ่งเลือกเอง
    }
    applyTrack(first) {
      const ctx = this.ctx, t = ctx.currentTime, T = this.T, old = this.tb;
      if (old) {
        old.g.gain.cancelScheduledValues(t); old.s.gain.cancelScheduledValues(t);
        old.g.gain.setTargetAtTime(0, t, 0.35); old.s.gain.setTargetAtTime(0, t, 0.35);
        setTimeout(() => { try { old.g.disconnect(); old.s.disconnect(); } catch { /* already gone */ } }, 5000);
      }
      const g = ctx.createGain(), s = ctx.createGain();
      g.connect(this.bus); s.connect(this.send);
      const trim = T.trim || 1;                 // ปรับความดังของแต่ละเพลงให้ใกล้กัน
      if (first) { g.gain.value = trim; s.gain.value = trim; }
      else { g.gain.setValueAtTime(0, t); s.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(trim, t + 1.4); s.gain.linearRampToValueAtTime(trim, t + 1.4); }
      this.tb = { g, s };
      this.tone.frequency.setTargetAtTime(T.cutoff, t, 0.5);
      this.vinylG.gain.setTargetAtTime(T.vinyl, t, 0.5);
      this.rainG.gain.setTargetAtTime(T.rain, t, 0.9);
      this.stepDur = 60 / T.bpm / 2;         // กริด 8th-note
      this.next = t + (first ? 0.15 : 0.12);
      this.n = 0; this.lastPluck = 0; this.mel = 2;
    }

    impulse(sec, decay) {
      const ctx = this.ctx, len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = buf.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
      return buf;
    }
    noiseBuf(sec) {
      const ctx = this.ctx, len = Math.floor(ctx.sampleRate * sec), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    }
    vinyl() {
      const ctx = this.ctx, len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * 0.004;
        if (Math.random() < 0.0002) d[i] += (Math.random() * 2 - 1) * (0.2 + Math.random() * 0.5);
      }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900;
      const g = (this.vinylG = ctx.createGain()); g.gain.value = this.T.vinyl;
      src.connect(hp); hp.connect(g); g.connect(this.bus); src.start();
    }
    /* ฝน: นอยส์ที่กรองเป็นแถบความถี่กลาง-สูง วนตลอด (ระดับ 0 = เงียบ; เพลงฝนเปิดระดับขึ้น) + หยดน้ำกระทบสังกะสีเป็นระยะ (drop) */
    rainLayer() {
      const ctx = this.ctx, src = ctx.createBufferSource(); src.buffer = this.noiseBuf(4); src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 700;
      const bp = ctx.createBiquadFilter(); bp.type = "peaking"; bp.frequency.value = 3200; bp.gain.value = 5; bp.Q.value = 0.6;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 7800;
      const g = (this.rainG = ctx.createGain()); g.gain.value = this.T.rain;
      src.connect(hp); hp.connect(bp); bp.connect(lp); lp.connect(g); g.connect(this.bus); src.start();
    }

    /* route a node to the current track's dry bus + reverb send */
    out(node, dry = 1, wet = 0.4) {
      const ctx = this.ctx, tb = this.tb;
      if (dry) { const d = ctx.createGain(); d.gain.value = dry; node.connect(d); d.connect(tb.g); }
      if (wet) { const w = ctx.createGain(); w.gain.value = wet; node.connect(w); w.connect(tb.s); }
    }
    osc(type, freq, t, stop, detune = 0) {
      const o = this.ctx.createOscillator();
      o.type = type; o.frequency.value = freq; o.detune.value = detune;
      o.start(t); o.stop(stop);
      return o;
    }

    padNote(note, t, dur) {
      const ctx = this.ctx, f = midi(note), g = ctx.createGain();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1300;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.034, t + 1.2);
      g.gain.setTargetAtTime(0, t + dur, 0.55);
      const end = t + dur + 3;
      const a = this.osc("sine", f, t, end), b = this.osc("triangle", f, t, end, 7);
      const gb = ctx.createGain(); gb.gain.value = 0.55;
      a.connect(lp); b.connect(gb); gb.connect(lp); lp.connect(g);
      this.out(g, 0.8, 0.7);
    }
    pluck(note, t, vel) {
      const ctx = this.ctx, T = this.T, f = midi(note), g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(T.pluckGain * vel, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.7);
      const end = t + 1.8;
      const a = this.osc(T.pluckWave, f, t, end), b = this.osc("sine", f * 2, t, end), c = this.osc("triangle", f * 4, t, t + 0.25);
      const gb = ctx.createGain(); gb.gain.value = 0.22; const gc = ctx.createGain(); gc.gain.value = 0.05;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = T.pluckLP;
      a.connect(lp); lp.connect(g); b.connect(gb); gb.connect(g); c.connect(gc); gc.connect(g);
      this.out(g, 1, 0.5);
    }
    bell(note, t) {
      const ctx = this.ctx, f = midi(note), g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 2.8);
      const end = t + 3;
      const a = this.osc("sine", f, t, end), b = this.osc("triangle", f * 2.005, t, end);
      const gb = ctx.createGain(); gb.gain.value = 0.18;
      a.connect(g); b.connect(gb); gb.connect(g);
      this.out(g, 0.7, 1.3);
    }
    /* โน้ตชิปสั้นๆ (เพลง arcade): คลื่นสี่เหลี่ยมที่กรองให้นุ่ม ดีดเร็ว */
    chip(note, t, len) {
      const ctx = this.ctx, f = midi(note), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 2600;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.032, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, t + len);
      const o = this.osc("square", f, t, t + len + 0.05);
      o.connect(lp); lp.connect(g);
      this.out(g, 0.9, 0.25);
    }
    /* หยดฝนกระทบหลังคา: คลิกสั้นๆ + โทนสูงแบบโลหะที่ดับเร็ว */
    drop(t) {
      const ctx = this.ctx, f = rand(1700, 4300), g = ctx.createGain();
      const v = rand(0.012, 0.034);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0006, t + rand(0.05, 0.13));
      const o = this.osc("sine", f, t, t + 0.16), o2 = this.osc("triangle", f * 1.51, t, t + 0.1);
      const g2 = ctx.createGain(); g2.gain.value = 0.4;
      o.connect(g); o2.connect(g2); g2.connect(g);
      this.out(g, 0.8, 0.9);
    }
    bass(note, t, len, vel) {
      const ctx = this.ctx, f = midi(note), g = ctx.createGain();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.2 * vel, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      const end = t + len + 0.1;
      const a = this.osc("sine", f, t, end), b = this.osc("triangle", f, t, end);
      const gb = ctx.createGain(); gb.gain.value = 0.3;
      a.connect(lp); b.connect(gb); gb.connect(lp); lp.connect(g);
      this.out(g, 1, 0);
    }
    kick(t, v) {
      const ctx = this.ctx, g = ctx.createGain(), o = this.osc("sine", 130, t, t + 0.4);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.15);
      g.gain.setValueAtTime(0.4 * v, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      o.connect(g); this.out(g, 1, 0.05);
    }
    snare(t, v) {
      const ctx = this.ctx, src = ctx.createBufferSource(); src.buffer = this.noise;
      const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1800; bp.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.13 * v, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      src.connect(bp); bp.connect(g); src.start(t, rand(0, 1.5), 0.2);
      this.out(g, 1, 0.3);
    }
    hat(t, v) {
      const ctx = this.ctx, src = ctx.createBufferSource(); src.buffer = this.noise;
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 7000;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05 * v, t + 0.002);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      src.connect(hp); hp.connect(g); src.start(t, rand(0, 1.5), 0.08);
      this.out(g, 1, 0.08);
    }

    step(n, t) {
      const T = this.T, s = n % 8, bar = Math.floor(n / 8);
      const chord = T.progs[Math.floor(bar / 8) % T.progs.length][Math.floor(bar / 2) % 4];
      const [root, pad, pool] = chord;
      const swung = t + (s % 2 ? this.stepDur * T.swing : 0);
      const hum = () => rand(-0.008, 0.008);

      if (n % 16 === 0) pad.forEach((note, i) => this.padNote(note, t + i * 0.04, this.stepDur * 16));
      if (s === 0) this.bass(root, t, this.stepDur * 3.4, 1);
      if (s === 5 && Math.random() < T.bassAlt) this.bass(root + (Math.random() < 0.5 ? 0 : 7), swung, this.stepDur * 1.8, 0.7);

      if (Math.random() < T.pluckP[s]) {
        let i = Math.floor(rand(0, pool.length));
        if (i === this.lastPluck) i = (i + 1) % pool.length;
        this.lastPluck = i;
        this.pluck(pool[i], swung + hum(), rand(0.5, 1));
      }
      if ((s === 0 || s === 4) && Math.random() < T.bellP) {
        this.mel = clamp(this.mel + Math.round(rand(-2, 2)), 0, T.penta.length - 1);
        this.bell(T.penta[this.mel], swung + 0.02);
      }
      if (T.arp) this.chip(pad[[0, 1, 2, 1, 3, 2, 1, 2][s]] + 12, swung, this.stepDur * 0.8);
      if (T.rain > 0 && Math.random() < 0.55) this.drop(t + rand(0, this.stepDur));

      if (this.beat && T.beat > 0) {
        const b = T.beat;
        if (s === 0 || (s === 3 && Math.random() < 0.55) || (s === 4 && Math.random() < 0.45)) this.kick(t + hum(), (s === 0 ? 1 : 0.7) * b);
        if (T.snare && (s === 2 || s === 6)) this.snare(t + hum() + 0.004, rand(0.8, 1) * b);
        this.hat(swung + hum(), [1, 0.45, 0.8, 0.5, 1, 0.45, 0.8, 0.6][s] * rand(0.7, 1) * b);
      }
    }

    schedule() {
      while (this.next < this.ctx.currentTime + 0.35) { this.step(this.n++, this.next); this.next += this.stepDur; }
    }

    /* ระบบหยุด context เอง (iOS interrupted: สายเข้า/แท็บถูกพัก, suspend จากข้างนอก) ขณะที่เรายังถือว่าเล่นอยู่ → ปรับสถานะเป็น "หยุด"
       ปุ่ม Play จะได้เล่นต่อได้ด้วยการกดครั้งเดียว (ไม่ใช่ต้องกด Pause ก่อน) — การ suspend จาก pause() ตั้ง playing=false ไว้ก่อนแล้ว จึงไม่เข้าเงื่อนไขนี้ */
    halted() {
      if (!this.playing || !this.ctx || this.ctx.state === "running") return;
      this.playing = false;
      clearTimeout(this.sus); clearInterval(this.timer); this.timer = 0;
      if (this.onhalt) this.onhalt();
    }
    gain() { return 1.6 * Math.pow(this.level, 0.7); }
    fade(to) { this.master.gain.setTargetAtTime(to, this.ctx.currentTime, 0.08); }

    async start() {
      this.init();
      clearTimeout(this.sus);
      await this.ctx.resume();
      this.playing = true;
      this.fade(this.gain());
      if (!this.timer) { this.schedule(); this.timer = setInterval(() => this.schedule(), 80); }
    }
    pause() {
      this.playing = false;
      this.fade(0);
      clearTimeout(this.sus);
      this.sus = setTimeout(() => { if (!this.playing) { this.ctx.suspend(); clearInterval(this.timer); this.timer = 0; } }, 350);
    }
    setVolume(v) { this.level = v; if (this.playing) this.fade(this.gain()); }
  }

  class FileTrack {
    /* loop = true เมื่อเป็นไฟล์เดียว; หลายไฟล์ (music.tracks) = จบแล้วเรียก onEnd เพื่อไปไฟล์ถัดไป */
    constructor(src, vol, loop = true, onEnd = null) {
      // preload none: ไม่ยิงโหลดไฟล์ (และไม่ 404) จนกว่าจะกดเล่น; ถ้าไฟล์เสีย/หาไม่เจอ → failed = true แล้ว player สลับไปใช้ Synth
      this.el = new Audio(); this.el.loop = loop; this.el.preload = "none"; this.el.volume = clamp(vol ?? 0.35, 0, 1);
      this.el.src = src;
      this.playing = false; this.analyser = null; this.wired = false; this.failed = false;
      this.el.addEventListener("error", () => { this.failed = true; });
      if (onEnd) this.el.addEventListener("ended", onEnd);
      // ระบบสั่งหยุดเอง (ถอดหูฟัง, สายเข้า, ปุ่มสื่อของเบราว์เซอร์) → สถานะ/ปุ่มต้องตามจริง; pause() ของเรา และตอนเพลงจบ ไม่เข้าเงื่อนไข
      this.el.addEventListener("pause", () => { if (this.playing && !this.el.ended) { this.playing = false; if (this.onhalt) this.onhalt(); } });
      this.sameOrigin = false;
      try { this.sameOrigin = /^https?:$/.test(location.protocol) && new URL(src, location.href).origin === location.origin; } catch { /* ignore */ }
    }
    async start() {
      if (this.sameOrigin && !this.wired) {
        this.wired = true;
        try {
          const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
          const srcNode = ctx.createMediaElementSource(this.el);
          this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 128; this.analyser.smoothingTimeConstant = 0.8;
          srcNode.connect(this.analyser); this.analyser.connect(ctx.destination);
          this.ctx = ctx;
        } catch { this.analyser = null; }
      }
      if (this.ctx) await this.ctx.resume();
      try { await this.el.play(); }
      catch (e) { if (e && e.name === "NotSupportedError") this.failed = true; throw e; }
      this.playing = true;
    }
    pause() { this.el.pause(); this.playing = false; }
    setVolume(v) { this.el.volume = clamp(v, 0, 1); }
  }

  /* ---------------------------------------------------------
     Player UI + Media Session
     playlist: เพลงสังเคราะห์ 3 เพลง (ค่าเริ่มต้น) | music.src = ไฟล์เดียว | music.tracks = [{ title, artist, src }]
     --------------------------------------------------------- */
  const player = (() => {
    const M = P.music || {};
    const box = $("#player"), btn = $("#playBtn"), vol = $("#vol"), volIcon = $("#volIcon");
    const prevBtn = $("#prevBtn"), nextBtn = $("#nextBtn"), mini = $("#plMini"), collapseBtn = $("#plCollapse");
    const vu = $("#vu"), vctx = vu.getContext("2d");

    const synthList = () => TRACKS.map((T, i) => ({
      kind: "synth", ti: i,
      title: i === 0 ? (M.title || T.title) : T.title,                                  // เพลงที่ 1 = เสียงเดิม ใช้ชื่อ/ศิลปินจาก config
      artist: i === 0 && M.artist != null ? M.artist : T.artist,
    }));
    const fileItems = Array.isArray(M.tracks) ? M.tracks.filter((x) => x && x.src) : [];
    let list = fileItems.length
      ? fileItems.map((f) => ({ kind: "file", src: f.src, title: f.title, artist: f.artist }))
      : M.src ? [{ kind: "file", src: M.src, title: M.title || "Lo-fi", artist: M.artist }] : synthList();
    let idx = 0, synth = null;
    const files = new Map();
    const startVol = M.volume ?? 0.35;
    function engineOf(i) {
      const it = list[i];
      if (it.kind === "synth") {
        if (!synth) { synth = new Synth({ ...M, volume: +vol.value || startVol }); const me = synth; me.onhalt = () => { if (synth === me) paint(); }; }
        return synth;
      }
      let e = files.get(i);
      if (!e) { e = new FileTrack(it.src, +vol.value || startVol, list.length < 2, () => go(1)); e.onhalt = () => { if (engine === e) paint(); }; files.set(i, e); }
      return e;
    }
    let engine = engineOf(0);
    let lastVol = startVol, bins = null, needle = 0.05, needleV = 0, vuRaf = 0, vuShown = true, vuCheck = true;
    const vw = 60, vh = 34;

    // ---- Media Session: หน้าจอล็อก/ศูนย์ควบคุมของมือถือ (artwork = ไอคอนบัตร) ----
    const ms = "mediaSession" in navigator ? navigator.mediaSession : null;
    const abs = (u) => new URL(u, location.href).href;
    let keep = null;                  // <audio> เงียบๆ: Chrome มือถือแสดงตัวควบคุมล็อกสกรีนเมื่อมี media element เล่นอยู่ (Web Audio ล้วนไม่พอ)
    function silentAudio() {
      const n = 8000, b = new Uint8Array(44 + n), dv = new DataView(b.buffer);
      const w = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
      w(0, "RIFF"); dv.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, "data"); dv.setUint32(40, n, true);
      b.fill(128, 44);
      const a = new Audio(URL.createObjectURL(new Blob([b], { type: "audio/wav" })));
      a.loop = true;
      return a;
    }
    const itemTitle = (it) => tx(it.title) || "Lo-fi";
    const itemArtist = (it) => tx(it.artist);
    function msSync() {
      if (!ms) return;
      const it = list[idx];
      try {
        ms.metadata = new MediaMetadata({
          title: itemTitle(it), artist: itemArtist(it), album: ownerName(),
          artwork: [{ src: abs("icons/icon-192.png"), sizes: "192x192", type: "image/png" }, { src: abs("icons/icon-512.png"), sizes: "512x512", type: "image/png" }],
        });
      } catch { /* MediaMetadata unsupported */ }
      try { ms.playbackState = engine.playing ? "playing" : "paused"; } catch { /* ignore */ }
      const many = list.length > 1;
      const set = (a, fn) => { try { ms.setActionHandler(a, fn); } catch { /* action unsupported */ } };
      set("play", () => play());
      set("pause", () => pausePlayback());
      set("previoustrack", many ? () => go(-1) : null);
      set("nexttrack", many ? () => go(1) : null);
    }

    function sizeVU() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      vu.width = vw * dpr; vu.height = vh * dpr;
      vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wakeVU();
    }
    function labels() {
      const it = list[idx], title = itemTitle(it), artist = itemArtist(it);
      const tt = $("#trackTitle"), ta = $("#trackArtist");
      tt.textContent = title; ta.textContent = artist;
      tt.lang = langOf(title); ta.lang = langOf(artist);
      prevBtn.hidden = nextBtn.hidden = list.length < 2;
    }
    function miniLabel() {
      mini.setAttribute("aria-label", t("openPlayer") + " — " + (engine.playing ? t("statePlaying") : t("statePaused")));
    }
    function relabel() {
      labels(); miniLabel(); msSync();
      btn.setAttribute("aria-label", engine.playing ? t("pause") : t("play"));
      volIcon.setAttribute("aria-label", +vol.value === 0 ? t("unmute") : t("mute"));
    }
    function paint() {
      btn.replaceChildren(icon(engine.playing ? "pause" : "play"));
      btn.setAttribute("aria-label", engine.playing ? t("pause") : t("play"));
      box.classList.toggle("playing", !!engine.playing);
      miniLabel();
      $("#miniState").replaceChildren(icon(engine.playing ? "pause" : "play"));
      if (ms) { try { ms.playbackState = engine.playing ? "playing" : "paused"; } catch { /* ignore */ } }
      if (engine instanceof Synth) {
        if (engine.playing) { keep = keep || silentAudio(); keep.play().catch(() => {}); }   // สร้างตอนเล่นจริงเท่านั้น (ไม่สร้าง Blob/Audio ตอนเปิดหน้า)
        else if (keep) keep.pause();
      } else if (keep) keep.pause();
      wakeVU();
    }
    // ไฟล์เพลงใช้ไม่ได้ (หาไม่เจอ / ถอดรหัสไม่ได้) → แจ้งแล้วใช้เพลงที่สร้างสดแทน (3 เพลงสังเคราะห์)
    async function useSynth() {
      files.forEach((e) => e.pause());
      list = synthList(); idx = 0; synth = null; files.clear();
      engine = engineOf(0);
      bins = null;
      toast(t("noFile"));
      labels(); msSync();
      await engine.start();
    }
    let toggles = 0;                                          // นับการสั่งเล่น/หยุด: ถ้ามีคนกดระหว่างรอ idle → ไม่เล่นอัตโนมัติทับ
    async function toggle() {
      toggles++;
      try {
        if (engine.playing) engine.pause(); else await engine.start();
      } catch (e) {
        if (engine.failed) { try { await useSynth(); } catch (e2) { console.warn("Audio could not start:", e2); } }
        else console.warn("Audio could not start:", e);
      }
      paint();
    }
    // #enter: เตรียมเอนจินสังเคราะห์แบบคืนเธรดเป็นระยะ แล้วค่อยขอเล่น — ข้ามถ้าระหว่างนั้นผู้ใช้กดเล่น/หยุดเอง (ไม่งั้น toggle จะหยุดเพลงที่เพิ่งกดเล่น)
    const autoPlay = async () => { const n = toggles; if (engine.warm) await engine.warm(); if (toggles === n && !engine.playing) await toggle(); };
    const play = async () => { if (!engine.playing) await toggle(); };
    const pausePlayback = async () => { if (engine.playing) await toggle(); };

    /* ข้ามเพลง: เพลงสังเคราะห์ → crossfade ในเอนจินเดิม; ไฟล์ → หยุดอันเก่า เล่นอันใหม่ต่อถ้ากำลังเล่นอยู่ — สถานะเล่น/หยุดคงเดิม */
    async function go(d) {
      if (list.length < 2) return;
      const was = engine.playing;
      idx = (idx + d + list.length) % list.length;
      const it = list[idx], next = engineOf(idx);
      if (next !== engine) { if (was) engine.pause(); engine = next; bins = null; }
      engine.setVolume(+vol.value);
      if (it.kind === "synth") engine.setTrack(it.ti);
      labels();
      if (was && !engine.playing) {
        try { await engine.start(); }
        catch (e) { if (engine.failed) { try { await useSynth(); } catch { /* give up */ } } else console.warn("Audio could not start:", e); }
      }
      paint(); msSync();
    }

    function setVol(v) {
      vol.value = v;
      vol.style.setProperty("--v", v * 100 + "%");
      vol.setAttribute("aria-valuetext", Math.round(v * 100) + "%");
      volIcon.replaceChildren(icon(v === 0 ? "mute" : "volume"));
      volIcon.setAttribute("aria-label", v === 0 ? t("unmute") : t("mute"));
      engine.setVolume(v);
    }
    btn.addEventListener("click", toggle);
    prevBtn.addEventListener("click", () => go(-1));
    nextBtn.addEventListener("click", () => go(1));
    vol.addEventListener("input", () => { if (+vol.value > 0) lastVol = +vol.value; setVol(+vol.value); });
    volIcon.addEventListener("click", () => setVol(+vol.value > 0 ? 0 : lastVol || 0.35));

    /* จอเตี้ยบนโทรศัพท์ (กว้าง < 760 และสูง ≤ 700): เริ่มแบบย่อเป็นปุ่มกลม แตะเพื่อขยายเป็นแถบ — CSS แสดงปุ่ม/แถบตามคลาส .collapsed เฉพาะใน media query นี้ */
    const mqCompact = matchMedia("(max-width: 759px) and (max-height: 700px)");
    let collapsed = false;
    function setCollapsed(c, focus) {
      collapsed = c;
      box.classList.toggle("collapsed", c);
      mini.setAttribute("aria-expanded", String(!c));
      if (!c) wakeVU();
      if (focus) (c ? mini : btn).focus({ preventScroll: true });
    }
    mini.addEventListener("click", () => setCollapsed(false, true));
    collapseBtn.addEventListener("click", () => setCollapsed(true, true));
    /* เบราว์เซอร์อาจคำนวณสไตล์ใหม่ (ปุ่มที่โฟกัสถูกซ่อน → โฟกัสหลุดไป body) ก่อนที่ event change ของ matchMedia จะทำงาน:
       จึงจำไว้ว่าโฟกัสในเครื่องเล่นหลุดเพราะถูกซ่อน (ไม่ใช่ผู้ใช้กดที่อื่น) แล้วใช้ตอน onCompact */
    let focusHidden = false;
    document.addEventListener("focusin", () => { focusHidden = false; });
    box.addEventListener("focusout", (e) => { focusHidden = !e.relatedTarget && !e.target.getClientRects().length; });
    const onCompact = (e) => { const had = focusHidden || box.contains(document.activeElement); focusHidden = false; setCollapsed(e.matches, had); };   // โฟกัสอยู่ในเครื่องเล่น → ย้ายไปปุ่มที่ยังมองเห็น (ไม่หลุดไป body ตอนปุ่มเดิมถูกซ่อน)
    if (mqCompact.addEventListener) mqCompact.addEventListener("change", onCompact); else mqCompact.addListener(onCompact);
    setCollapsed(mqCompact.matches);

    setVol(startVol);
    labels();
    paint();
    msSync();

    /* The needle only animates while there is something to move: playing, or still settling
       to rest after pause. Then the rAF loop stops (also while the tab is hidden / VU not shown). */
    function wakeVU() {
      vuCheck = true;                                          // เช็กว่าเห็นอยู่ไหมตอนเริ่มเฟรม (ไม่อ่าน offsetParent กลางสคริปต์ → ไม่บังคับเลย์เอาต์)
      if (!vuRaf && !document.hidden) vuRaf = requestAnimationFrame(drawVU);
    }
    document.addEventListener("visibilitychange", wakeVU);

    function drawVU(now) {
      vuRaf = 0;
      if (vuCheck) { vuShown = vu.offsetParent !== null; vuCheck = false; }
      if (document.hidden || !vuShown) return;
      // target needle position 0..1 — analyser energy; no analyser = gentle wobble; paused = rest
      let k;
      if (engine.playing && engine.analyser) {
        bins = bins || new Uint8Array(engine.analyser.frequencyBinCount);
        engine.analyser.getByteFrequencyData(bins);
        let sum = 0;
        for (let i = 1; i < 14; i++) sum += bins[i];
        k = clamp(Math.pow(sum / 13 / 255, 0.9) * 2.1, 0, 1);
      } else if (engine.playing) k = 0.42 + 0.22 * Math.sin(now / 260) * Math.sin(now / 910);
      else k = 0.05;
      needleV = (needleV + (k - needle) * 0.12) * 0.78;       // spring with a little overshoot
      needle = clamp(needle + needleV, -0.04, 1.06);
      const rest = !engine.playing && Math.abs(k - needle) < 0.003 && Math.abs(needleV) < 0.0015;
      if (rest) { needle = k; needleV = 0; } else vuRaf = requestAnimationFrame(drawVU);

      const ink = "#1c1a17", red = "#c8211b", px = vw / 2, py = vh + 1, R = 27;
      vctx.clearRect(0, 0, vw, vh);
      vctx.fillStyle = "#e8dfc9";
      vctx.fillRect(0, 0, vw, vh);
      vctx.lineCap = "round";
      for (let i = 0; i <= 8; i++) {
        const t = -0.95 + (i / 8) * 1.9, hot = i >= 6;
        vctx.strokeStyle = hot ? red : ink; vctx.lineWidth = i % 2 ? 1 : 1.6;
        vctx.beginPath();
        vctx.moveTo(px + Math.sin(t) * (R - (i % 2 ? 3 : 5)), py - Math.cos(t) * (R - (i % 2 ? 3 : 5)));
        vctx.lineTo(px + Math.sin(t) * R, py - Math.cos(t) * R);
        vctx.stroke();
      }
      const ang = lerp(-0.95, 0.95, needle);
      vctx.strokeStyle = ink; vctx.lineWidth = 1.4;
      vctx.beginPath(); vctx.moveTo(px, py); vctx.lineTo(px + Math.sin(ang) * (R - 2), py - Math.cos(ang) * (R - 2)); vctx.stroke();
      vctx.fillStyle = ink; vctx.beginPath(); vctx.arc(px, py, 4, 0, 6.2832); vctx.fill();
      vctx.font = "700 7px 'JetBrains Mono', monospace"; vctx.fillStyle = ink; vctx.fillText("VU", 4, 9);
    }
    sizeVU();
    const toggleMute = () => volIcon.click();
    return { toggle, autoPlay, play, pause: pausePlayback, next: () => go(1), prev: () => go(-1), toggleMute, sizeVU, wakeVU, relabel, isCollapsed: () => collapsed };
  })();

  /* ---------------------------------------------------------
     Share button + toast, keyboard shortcuts
     --------------------------------------------------------- */
  let toastTimer;
  function toast(msg) {
    const tt = $("#toast");
    tt.textContent = msg;
    tt.lang = lang;
    tt.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => tt.classList.remove("show"), 1800);
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
    try {
      const ta = el("textarea", { readonly: "", "aria-hidden": "true", style: "position:fixed;left:-9999px;top:0;opacity:0" });
      ta.value = text; document.body.append(ta); ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch { return false; }
  }

  function setupShare() {
    $("#shareBtn").addEventListener("click", async () => {
      if (navigator.share) {
        try { await navigator.share({ title: ownerName(), url: location.href }); return; }
        catch (e) { if (e && e.name === "AbortError") return; /* otherwise fall back to copy */ }
      }
      toast((await copyText(location.href)) ? t("copied") : t("copyFail"));
    });
  }

  // คีย์ลัดตัวอักษรเดียว (M / K / N / P / F) ปิดได้ด้วย shortcuts: false ใน config.js (WCAG 2.1.4)
  function setupShortcuts() {
    if (P.shortcuts === false) return;
    addEventListener("keydown", (e) => {
      if (!entered || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const t = e.target;
      if (t && t.closest && t.closest("textarea, select, [contenteditable]:not([contenteditable=false])")) return;
      if (t && t.tagName === "INPUT" && t.type !== "range") return;
      // เลย์เอาต์ภาษาไทย (และอื่นๆ) ให้ e.key เป็นอักษรที่ไม่ใช่ a-z → ถอยไปใช้ตำแหน่งปุ่มจริง (e.code = KeyF ฯลฯ) ให้คีย์ลัดใช้ได้โดยไม่ต้องสลับแป้น
      const k = /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : /^\p{L}$/u.test(e.key) && /^Key[A-Z]$/.test(e.code || "") ? e.code.slice(3).toLowerCase() : "";
      if (k === "m") { e.preventDefault(); player.toggleMute(); }
      else if (k === "k") { e.preventDefault(); player.toggle(); }
      else if (k === "n") { e.preventDefault(); player.next(); }
      else if (k === "p") { e.preventDefault(); player.prev(); }
      else if (k === "f") { e.preventDefault(); flip.toggle(); }
    });
  }

  /* ---------------------------------------------------------
     Discord presence via Lanyard (https://github.com/Phineas/Lanyard)
     --------------------------------------------------------- */
  const presence = (() => {
    const id = (P.discord && String(P.discord.id || "").trim()) || "";
    const demo = new URLSearchParams(location.search).has("demo");
    if (!id && !demo) return null;

    const box = $("#presence");
    let data = null, seq = 0, ctl = null, lastKey = "";

    const safeImg = (u) => (typeof u === "string" && /^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net|i\.scdn\.co)\//.test(u) ? u : "");
    const verbKey = { 0: "playing", 1: "streaming", 2: "listening", 3: "watching", 5: "competing" };
    // ข้อมูลที่เอาไปต่อเป็น URL ต้องผ่านรูปแบบที่คาดไว้ก่อน แล้วค่อยผ่าน safeImg อีกชั้น
    const ID_RE = /^\d{5,25}$/, HASH_RE = /^(a_)?[0-9a-f]{32}$/, APP_RE = /^\d+$/, KEY_RE = /^[\w-]+$/, PATH_RE = /^[\w\-./%~+=&?:@]+$/;

    function avatarUrl(u) {
      if (demo) return $("#avatar").src;
      const uid = String(u.id == null ? "" : u.id), av = String(u.avatar == null ? "" : u.avatar);
      if (ID_RE.test(uid) && HASH_RE.test(av)) return safeImg(`https://cdn.discordapp.com/avatars/${uid}/${av}.${av.startsWith("a_") ? "gif" : "png"}?size=128`);
      let idx = 0;
      if (ID_RE.test(uid)) { try { idx = Number((BigInt(uid) >> 22n) % 6n); } catch { /* ignore */ } }
      return safeImg(`https://cdn.discordapp.com/embed/avatars/${idx}.png`);
    }
    function assetUrl(a) {
      const li = a.assets && a.assets.large_image;
      if (typeof li !== "string" || !li) return "";
      if (li.startsWith("mp:")) {
        const ext = li.startsWith("mp:external/"), rest = li.slice(ext ? 12 : 3);
        return PATH_RE.test(rest) && !rest.includes("..") ? safeImg("https://media.discordapp.net/" + (ext ? "external/" : "") + rest) : "";
      }
      const app = String(a.application_id == null ? "" : a.application_id);
      return APP_RE.test(app) && KEY_RE.test(li) ? safeImg(`https://cdn.discordapp.com/app-assets/${app}/${li}.png`) : "";
    }
    // รูปจากภายนอกโหลดไม่ได้ (ตัวบล็อกโฆษณา/เครือข่าย/CDN) → ห้ามเห็นไอคอนรูปเสีย: เรียก onFail ครั้งเดียว
    // (เช็ก complete+naturalWidth===0 ด้วย เผื่อพังไปก่อนผูก listener)
    const onImgFail = (img, onFail) => {
      let done = false;
      const fail = () => { if (!done) { done = true; onFail(); } };
      img.addEventListener("error", fail, { once: true });
      if (img.getAttribute("src") && img.complete && img.naturalWidth === 0) fail();
    };
    const clock = (ms) => {
      const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
      return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0");
    };
    const validSpotify = (sp) => !!(sp && sp.timestamps && Number.isFinite(sp.timestamps.start) && Number.isFinite(sp.timestamps.end) && sp.timestamps.end > sp.timestamps.start);
    const block = (label, title, l1, l2, art, bar) => {
      const img = el("img", { class: "pr-art", alt: "", loading: "lazy" });
      if (art) { img.src = art; onImgFail(img, () => { img.removeAttribute("src"); img.hidden = true; }); }
      return el("div", { class: "pr-act" }, img,
        el("div", { class: "pr-txt" },
          el("small", { text: label }),
          el("b", { text: title }),
          l1 ? el("span", { text: l1 }) : "",
          l2 ? (bar ? el("span", { "data-live": "", text: l2 }) : el("span", { text: l2 })) : "",
          bar ? el("div", { class: "pr-bar" }, el("i")) : ""));
    };
    const isGame = (a) => a.type !== 4 && a.type !== 2 && a.name !== "Spotify";

    function render() {
      const d = data;
      const u = d.discord_user || {};
      const status = ["online", "idle", "dnd"].includes(d.discord_status) ? d.discord_status : "offline";
      const acts = Array.isArray(d.activities) ? d.activities : [];
      const custom = acts.find((a) => a.type === 4);
      const statusText = custom ? ((custom.emoji && !custom.emoji.id ? custom.emoji.name + " " : "") + (custom.state || "")).trim() : t(status);
      const dotAttrs = { class: "status", role: "img", "aria-label": "Discord: " + t(status), "data-state": status };

      const who = u.global_name || u.display_name || u.username || "Discord";
      const avImg = el("img", { src: avatarUrl(u), alt: "" });
      // รูปโปรไฟล์พัง → ป้ายกระดาษเรียบๆ + ตัวอักษรแรกของชื่อ (กล่องขนาดเดิม ไม่ให้เลย์เอาต์ขยับ); ชื่อยังอยู่เป็นข้อความ
      onImgFail(avImg, () => avImg.replaceWith(el("span", { class: "pr-ph", "aria-hidden": "true", text: (Array.from(who.trim())[0] || "?").toUpperCase() })));
      box.replaceChildren(
        el("div", { class: "pr-head" },
          el("div", { class: "pr-av" }, avImg, el("span", dotAttrs)),
          el("div", { class: "pr-who" }, el("b", { text: who }), el("span", { text: statusText })),
          el("span", { class: "pr-logo", role: "img", "aria-label": "Discord" }, brandIcon((BRANDS.discord || {}).d || ""))));

      if (d.listening_to_spotify && validSpotify(d.spotify)) {
        const sp = d.spotify;
        box.append(block(t("listenSpotify"), sp.song || "", sp.artist || "", "0:00", safeImg(sp.album_art_url), true));
        box.lastChild.dataset.kind = "spotify";
      }
      const game = acts.find(isGame);
      if (game) {
        const b = block(t(verbKey[game.type] || "playing") + " " + (game.name || ""), game.details || game.name || "", game.state || "", game.timestamps && game.timestamps.start ? "0:00" : "", assetUrl(game), false);
        b.dataset.kind = "game";
        box.append(b);
      }
      box.hidden = false;
      // จุดสถานะบนบัตร: ซ่อนไว้จนกว่าจะมีข้อมูลจริง (ไม่โชว์ "online" ลอยๆ)
      const dot = $("#status");
      if (dot) {
        dot.dataset.state = status; dot.setAttribute("role", "img"); dot.setAttribute("aria-label", "Discord: " + t(status)); dot.hidden = false;
      }
      tick();
    }

    function tick() {
      if (!data || box.hidden) return;
      const now = Date.now();
      const sp = box.querySelector('[data-kind="spotify"]');
      if (sp && validSpotify(data.spotify)) {
        let { start, end } = data.spotify.timestamps;
        if (demo) { const len = end - start; start = now - ((now - start) % len); end = start + len; }
        const len = end - start, at = clamp(now - start, 0, len);       // ไม่เกินความยาวเพลง (เช่นไม่ขึ้น 4:05 / 3:00)
        sp.querySelector(".pr-bar i").style.setProperty("--p", (at / len) * 100 + "%");
        const t = sp.querySelector("[data-live]");
        if (t) t.textContent = clock(at) + " / " + clock(len);
      }
      const g = box.querySelector('[data-kind="game"]');
      const act = (Array.isArray(data.activities) ? data.activities : []).find(isGame);
      if (g && act && act.timestamps && Number.isFinite(act.timestamps.start)) {
        const spans = g.querySelectorAll(".pr-txt span");
        const last = spans[spans.length - 1];
        if (last) last.textContent = clock(now - act.timestamps.start) + " " + t("elapsed");
      }
    }

    const mock = () => ({
      discord_user: { id: "0", username: "demo_user", global_name: "Demo User" },
      discord_status: "online",
      listening_to_spotify: true,
      spotify: { song: "Midnight Drive", artist: "lo-fi · demo", album_art_url: "", timestamps: { start: Date.now() - 62000, end: Date.now() + 118000 } },
      activities: [
        { type: 4, state: "coding at 3am ☕", emoji: { name: "💻" } },
        { type: 0, name: "Visual Studio Code", details: "Editing script.js", state: "Workspace: portfolio", timestamps: { start: Date.now() - 45 * 60000 } },
      ],
    });

    // เฉพาะฟิลด์ที่ใช้วาดการ์ด — ถ้าเหมือนรอบก่อนไม่ต้องสร้างการ์ดใหม่ (ไม่โหลดรูปซ้ำ, ไม่กระพริบ)
    const keyOf = (d) => JSON.stringify([
      d.discord_status, d.discord_user && [d.discord_user.id, d.discord_user.avatar, d.discord_user.global_name, d.discord_user.display_name, d.discord_user.username],
      d.listening_to_spotify, d.spotify && [d.spotify.song, d.spotify.artist, d.spotify.album_art_url, d.spotify.timestamps],
      (Array.isArray(d.activities) ? d.activities : []).map((a) => [a.type, a.name, a.details, a.state, a.emoji, a.application_id, a.assets && a.assets.large_image, a.timestamps && a.timestamps.start]),
    ]);

    async function load() {
      if (demo) { data = mock(); render(); return; }
      const n = ++seq;
      if (ctl) ctl.abort();                                   // คำขอเก่าที่ยังค้างถูกยกเลิก
      const c = (ctl = new AbortController());
      const timer = setTimeout(() => c.abort(), 10000);       // timeout 10 วินาที
      try {
        const r = await fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(id)}`, { cache: "no-store", signal: c.signal });
        const j = await r.json();
        if (n !== seq) return;                                // ตอบมาช้ากว่าคำขอที่ใหม่กว่า → ทิ้ง
        if (j && j.success && j.data) {
          data = j.data;
          const k = keyOf(data);
          if (k !== lastKey) { lastKey = k; render(); }
        }
      } catch (e) { /* offline, blocked or timed out — keep the last state */ }
      finally { clearTimeout(timer); }
    }
    return {
      relabel() { if (data) render(); },                      // สลับภาษา: วาดการ์ดใหม่จากข้อมูลล่าสุด
      start() {
        load();
        if (!demo) loop(load, 20000, load);                   // กลับมาที่แท็บ = ดึงใหม่ทันที
        loop(tick, 1000, tick);
      },
    };
  })();

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  const splash = $("#splash"), splashWrap = $("#splashWrap");
  let entered = false;
  let tabsCtl = null;

  // ระหว่างอยู่หน้า splash ทั้งหน้าที่เหลือ inert (คีย์บอร์ด/screen reader เข้าไม่ถึง) จนกว่าจะ enter()
  // เบราว์เซอร์ที่ไม่รู้จัก inert (เช่น Safari < 15.5): ซ่อนด้วย visibility:hidden + aria-hidden แทน (โฟกัส/screen reader เข้าไม่ถึงเช่นกัน)
  const HAS_INERT = "inert" in HTMLElement.prototype;
  const behindSplash = () => [$("#stage"), $(".themes")].filter(Boolean);
  const setInert = (on) => behindSplash().forEach((n) => {
    if (on) n.setAttribute("inert", ""); else n.removeAttribute("inert");
    if (HAS_INERT) return;
    if (on) { n.setAttribute("aria-hidden", "true"); n.style.visibility = "hidden"; }
    else { n.removeAttribute("aria-hidden"); n.style.visibility = ""; }
  });

  function startBio() {
    const lines = bioLines();
    if (lines.length) labelLoop($("#typed"), lines);          // ไม่มี bio = ไม่เริ่มตัวจับเวลาเลย
  }

  async function enter(auto) {                                 // auto = ข้าม splash ด้วย #enter (ไม่มีการแตะจริง)
    if (entered) return;
    entered = true;
    setInert(false);
    splashWrap.classList.add("gone");
    setTimeout(() => { splashWrap.hidden = true; }, 900);       // หลังเฟดจบ: display:none (หยุด animation วนของ splash)
    document.body.classList.add("entered");
    const focusStage = () => $("#stage").focus({ preventScroll: true });   // โฟกัสไม่หลุดหาย (ปุ่ม splash หายไปแล้ว) — Tab ถัดไปเริ่มจากต้นเนื้อหา
    if (auto) beforePaint(focusStage); else focusStage();
    let playPromise = null;
    if (!(P.music && P.music.autoplay === false)) {
      // inside the click = allowed by autoplay policy (ทำทันที); #enter ไม่มี gesture → เตรียมเอนจินตอนว่างทีละขั้น แล้วค่อยขอเล่น (รอ gesture แรกเหมือนเดิม)
      const gesture = !auto || !navigator.userActivation || navigator.userActivation.isActive;
      playPromise = gesture ? player.toggle() : new Promise((res) => idle(() => res(player.autoPlay()), 1500));
    }
    setTimeout(() => badge.kick(110), 650);                    // the pass drops in and swings
    setTimeout(startBio, 1100);
    setTimeout(showViews, 700);
    if (tabsCtl && tabsCtl.current().id === "panel-about") animateStats();
    presence && presence.start();
    prefetchQr();
    idle(() => { loadProjectStats(); loadGithubUser(); }, 1500);   // เครือข่าย GitHub ไม่ต้องแย่งเธรดหลักตอนเริ่ม — ผลไปเติมแถวสถิติ (ซ่อนอยู่จนกว่าจะมีข้อมูล) ตอนมาถึง
    await playPromise;
  }

  let showViews = () => {};

  /* ?og — the 1200x630 share image: badge + name on the desk, nothing else (see README) */
  const OG = new URLSearchParams(location.search).has("og");
  function setupOg() {
    document.body.classList.add("entered");
    $("#typed").textContent = bioLines()[0] || "";
    showViews();
    $(".layout").append(el("div", { class: "og-side" },
      el("p", { class: "og-handle mono", text: "@" + handleOf() }),
      el("h2", { class: "og-name", text: ownerName() }),
      el("p", { class: "og-role", text: tx(P.role) || "Developer" })));
  }

  function boot() {
    if (OG) root.classList.add("og");
    lang = pickLang();
    root.lang = lang;
    applyI18n();
    renderContent();
    renderBack();
    setupBackground();
    setupThemePicker();
    let fitQ = false;
    const fitSoon = () => { if (!fitQ) { fitQ = true; beforePaint(() => { fitQ = false; fitName(); }); } };      // ฟอนต์ทยอยโหลดหลายก้อน → ปรับชื่อครั้งเดียวต่อเฟรม (ไม่บังคับเลย์เอาต์ซ้ำ)
    fitSoon();                                            // ชื่อ: วัดในคิวก่อนวาดเฟรมแรก (ก่อนวัดแท็บ: อ่านก่อนเขียน) — ไม่บังคับเลย์เอาต์กลางสคริปต์
    document.fonts && document.fonts.ready.then(fitSoon);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", fitSoon);
    tabsCtl = setupTabs();
    setupShare();
    setupShortcuts();
    $("#langBtn").addEventListener("click", () => { setLang(lang === "th" ? "en" : "th", true); toast(t("langSet")); });
    setupClock();
    showViews = setupViews($("#views"));
    if (!OG) setupTitleAnimation();

    const saved = store.get("bio.theme");
    applyTheme(saved ? themeName(saved) : themeName(P.theme), false, true);

    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { fitName(); player.sizeVU(); }, 120); });
    reducedListeners.push(() => { if (entered && !OG) startBio(); });   // สลับ reduced motion ระหว่างใช้งาน → เริ่มลูป bio ใหม่ในโหมดที่ถูกต้อง

    if (OG) return setupOg();

    // splash
    setInert(true);
    const word = $("#splashTyped");
    const line = t("splashLine");
    if (reduced) word.textContent = line;
    else setTimeout(() => typeOnce(word, line, 70), 350);
    splash.addEventListener("click", () => enter(false));   // ไม่ส่ง Event เป็น auto
    beforePaint(() => splash.focus({ preventScroll: true }));   // โฟกัสต้องรู้เลย์เอาต์ → รวมในคิวก่อนวาดเฟรมแรก

    // Preview helpers: add #enter to the URL to skip the splash (handy while editing)
    if (location.hash === "#enter") enter(true);
  }

  boot();
})();
