/* ==========================================================
   Bio page engine — reads everything from config.js
   Sections: helpers · i18n · icons · themes · render · nav/tabs · github · QR/vCard · sheets · audio · player · discord · boot
   กติกา: ข้อมูลจากภายนอก (Lanyard / GitHub / config) ใส่ผ่าน textContent เท่านั้น — innerHTML ใช้กับสตริงค่าคงที่ของไอคอน UI (ฟังก์ชัน icon()) เท่านั้น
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
  const rand = (a = 0, b = 1) => a + Math.random() * (b - a);
  const root = document.documentElement;

  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = mqReduce.matches;                       // อัปเดตสดเมื่อผู้ใช้เปลี่ยนค่าระบบ
  const reducedListeners = [];
  const onMq = (fn) => (mqReduce.addEventListener ? mqReduce.addEventListener("change", fn) : mqReduce.addListener(fn));
  onMq((e) => { reduced = e.matches; reducedListeners.forEach((f) => f()); });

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
      welcome: "ยินดีต้อนรับ", splashLine: "แตะเพื่อเปิด", splashHint: "♪ เปิดเสียงไว้เพื่อบรรยากาศที่ดีที่สุด",
      appearance: "การแสดงผล", accent: "สีเน้น", solid: "ลดความโปร่งใส", close: "ปิด",
      profile: "โปรไฟล์", verified: "ยืนยันแล้ว", location: "ที่อยู่", localTime: "เวลาท้องถิ่น", pronouns: "สรรพนาม",
      sections: "ส่วนต่างๆ", tabLinks: "ลิงก์", tabProjects: "โปรเจกต์", tabAbout: "เกี่ยวกับ",
      social: "โซเชียล", links: "ลิงก์", highlights: "จุดเด่น", info: "ข้อมูล", skills: "ทักษะ", facts: "เรื่องสนุก",
      discord: "สถานะ Discord", github: "GitHub",
      player: "เครื่องเล่นเพลง", play: "เล่น", pause: "หยุด", mute: "ปิดเสียง", unmute: "เปิดเสียง", volume: "ระดับเสียง",
      prevTrack: "เพลงก่อนหน้า", nextTrack: "เพลงถัดไป", nowPlaying: "กำลังเล่นอยู่", upNext: "รายการเพลง", openPlayer: "เปิดเครื่องเล่นเพลง", statePlaying: "กำลังเล่น", statePaused: "หยุดอยู่",
      shareTitle: "แชร์รายชื่อติดต่อ", actShare: "แชร์", actShareX: "รายชื่อติดต่อ", actSave: "บันทึก", actSaveX: "รายชื่อติดต่อ", email: "อีเมล", shareLink: "แชร์ลิงก์…", copyLink: "คัดลอกลิงก์", save: "บันทึกรายชื่อติดต่อ", qr: "คิวอาร์โค้ดของหน้านี้",
      langSr: ": สลับเป็นภาษาอังกฤษ", langSet: "เปลี่ยนเป็นภาษาไทยแล้ว",
      copied: "คัดลอกลิงก์แล้ว", copyFail: "คัดลอกไม่สำเร็จ", saved: "ดาวน์โหลดไฟล์รายชื่อติดต่อแล้ว",
      noFile: "ไม่พบไฟล์เพลง — เปลี่ยนไปเล่นเพลง lo-fi ที่สร้างสดแทน",
      repos: "รีโพสิทอรี", followers: "ผู้ติดตาม", since: "สมาชิกตั้งแต่", elapsed: "ผ่านไปแล้ว",
      online: "ออนไลน์", idle: "ไม่อยู่", dnd: "ห้ามรบกวน", offline: "ออฟไลน์",
      listenSpotify: "กำลังฟัง Spotify", playing: "กำลังเล่น", streaming: "กำลังสตรีม", listening: "กำลังฟัง", watching: "กำลังดู", competing: "กำลังแข่งใน",
      blue: "น้ำเงิน", indigo: "คราม", purple: "ม่วง", pink: "ชมพู", red: "แดง", orange: "ส้ม", green: "เขียว", teal: "เขียวน้ำทะเล",
    },
    en: {
      welcome: "Welcome", splashLine: "Tap to open", splashHint: "♪ sound on for the best vibe",
      appearance: "Appearance", accent: "Accent colour", solid: "Reduce transparency", close: "Close",
      profile: "Profile", verified: "Verified", location: "Location", localTime: "Local time", pronouns: "Pronouns",
      sections: "Sections", tabLinks: "Links", tabProjects: "Projects", tabAbout: "About",
      social: "Social", links: "Links", highlights: "Highlights", info: "Info", skills: "Skills", facts: "Fun facts",
      discord: "Discord status", github: "GitHub",
      player: "Music player", play: "Play", pause: "Pause", mute: "Mute", unmute: "Unmute", volume: "Volume",
      prevTrack: "Previous track", nextTrack: "Next track", nowPlaying: "Now playing", upNext: "Tracks", openPlayer: "Open music player", statePlaying: "playing", statePaused: "paused",
      shareTitle: "Share contact", actShare: "Share", actShareX: " contact", actSave: "Save", actSaveX: " contact", email: "Email", shareLink: "Share link…", copyLink: "Copy link", save: "Save contact", qr: "QR code for this page",
      langSr: ": switch to Thai", langSet: "Switched to English",
      copied: "Link copied", copyFail: "Couldn't copy", saved: "Contact file downloaded",
      noFile: "Music file not found — playing the generated lo-fi instead",
      repos: "Repositories", followers: "Followers", since: "Member since", elapsed: "elapsed",
      online: "online", idle: "idle", dnd: "do not disturb", offline: "offline",
      listenSpotify: "Listening to Spotify", playing: "Playing", streaming: "Streaming", listening: "Listening to", watching: "Watching", competing: "Competing in",
      blue: "blue", indigo: "indigo", purple: "purple", pink: "pink", red: "red", orange: "orange", green: "green", teal: "teal",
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

  /* ---------------------------------------------------------
     UI icons — เส้น 24×24 หน้าตาแบบไอคอนระบบ: เส้นหนา 1.7, ปลายและมุมมน, สัดส่วนแสงเท่ากันทุกตัว
     (ไม่ใช้ SF Symbols — วาดเองทั้งหมด) · คลาส .fillable = รูปปิดที่ถมสีได้ตอนเป็นแท็บที่เลือก
     --------------------------------------------------------- */
  const UI = {
    pin: '<path d="M12 21s-6.5-5.7-6.5-10.6a6.5 6.5 0 0 1 13 0C18.5 15.3 12 21 12 21z"/><circle cx="12" cy="10.3" r="2.4"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.5V12l3.2 1.9"/>',
    user: '<circle class="fillable" cx="12" cy="8" r="3.8"/><path class="fillable" d="M4.6 19.8c0-3.6 3.3-5.8 7.4-5.8s7.4 2.2 7.4 5.8z"/>',
    mail: '<rect x="3.2" y="5.2" width="17.6" height="13.6" rx="3.2"/><path d="m4 7.7 8 5.4 8-5.4"/>',
    link: '<path d="M10.2 13.8a4.2 4.2 0 0 0 5.9 0l2.8-2.8a4.2 4.2 0 0 0-5.9-5.9l-1 1"/><path d="M13.8 10.2a4.2 4.2 0 0 0-5.9 0L5.1 13a4.2 4.2 0 0 0 5.9 5.9l1-1"/>',
    chevron: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
    ext: '<path d="M8 16 16 8M9 8h7v7"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    play: '<path d="M8 5.6v12.8a.6.6 0 0 0 .9.5l10-6.4a.6.6 0 0 0 0-1L8.9 5.1a.6.6 0 0 0-.9.5z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>',
    pause: '<rect x="6" y="5" width="4.2" height="14" rx="1.4" fill="currentColor" stroke="none"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.4" fill="currentColor" stroke="none"/>',
    prev: '<path d="M11.6 6.7v10.6a.5.5 0 0 1-.8.4L4.4 12.4a.5.5 0 0 1 0-.8l6.4-5.3a.5.5 0 0 1 .8.4zM19.8 6.7v10.6a.5.5 0 0 1-.8.4l-6.4-5.3a.5.5 0 0 1 0-.8L19 6.3a.5.5 0 0 1 .8.4z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
    next: '<path d="M12.4 6.7v10.6a.5.5 0 0 0 .8.4l6.4-5.3a.5.5 0 0 0 0-.8l-6.4-5.3a.5.5 0 0 0-.8.4zM4.2 6.7v10.6a.5.5 0 0 0 .8.4l6.4-5.3a.5.5 0 0 0 0-.8L5 6.3a.5.5 0 0 0-.8.4z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
    volume: '<path d="M10.8 5.4 6.9 9H4.6A1.1 1.1 0 0 0 3.5 10.1v3.8A1.1 1.1 0 0 0 4.6 15h2.3l3.9 3.6a.6.6 0 0 0 1-.4V5.8a.6.6 0 0 0-1-.4z" fill="currentColor" stroke="none"/><path d="M15.4 9.2a4 4 0 0 1 0 5.6M18 6.8a7.5 7.5 0 0 1 0 10.4"/>',
    mute: '<path d="M10.8 5.4 6.9 9H4.6A1.1 1.1 0 0 0 3.5 10.1v3.8A1.1 1.1 0 0 0 4.6 15h2.3l3.9 3.6a.6.6 0 0 0 1-.4V5.8a.6.6 0 0 0-1-.4z" fill="currentColor" stroke="none"/><path d="m15.6 9.6 5 4.8m0-4.8-5 4.8"/>',
    share: '<path d="M12 3.6v11.4M7.9 7.6 12 3.5l4.1 4.1"/><path d="M8.4 10.4H7.3A2.5 2.5 0 0 0 4.8 12.9v5.2a2.5 2.5 0 0 0 2.5 2.5h9.4a2.5 2.5 0 0 0 2.5-2.5v-5.2a2.5 2.5 0 0 0-2.5-2.5h-1.1"/>',
    saveContact: '<circle cx="9.6" cy="8" r="3.6"/><path d="M3.4 19.6c0-3.5 2.8-5.7 6.2-5.7 1 0 1.9.2 2.7.5"/><path d="M18 13.6v6.4M14.8 16.8h6.4"/>',
    copy: '<rect x="8.6" y="8.6" width="11" height="11.4" rx="2.6"/><path d="M15.6 8.6V6.7a2.6 2.6 0 0 0-2.6-2.6H6.7a2.6 2.6 0 0 0-2.6 2.6V13a2.6 2.6 0 0 0 2.6 2.6h1.9"/>',
    xmark: '<path d="m6.6 6.6 10.8 10.8m0-10.8L6.6 17.4"/>',
    star: '<path d="m12 3.4 2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17l-5.3 2.9 1.1-6L3.4 9.7l6-.8z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>',
    repo: '<path d="M5 4.6A1.6 1.6 0 0 1 6.6 3H19v15H6.6A1.6 1.6 0 0 0 5 19.6z"/><path d="M5 19.6A1.6 1.6 0 0 0 6.6 21H19v-3"/>',
    people: '<circle cx="9" cy="8.5" r="3.4"/><path d="M2.6 19.6c0-3.4 2.8-5.6 6.4-5.6s6.4 2.2 6.4 5.6"/><path d="M15.8 5.4a3.3 3.3 0 0 1 0 6.2M18 14.3c2.1.8 3.4 2.6 3.4 5.3"/>',
    cal: '<rect x="3.6" y="5" width="16.8" height="15.4" rx="3.2"/><path d="M3.6 10h16.8M8 3.2v3.6m8-3.6v3.6"/>',
    laptop: '<rect x="4.6" y="5" width="14.8" height="10.4" rx="1.9"/><path d="M2.6 19.4h18.8"/>',
    gamepad: '<path d="M7.3 7.6h9.4a4.6 4.6 0 0 1 4.5 5.4l-.6 3a2.4 2.4 0 0 1-4 1.3L14 15.6h-4l-3.6 1.7a2.4 2.4 0 0 1-4-1.3l-.6-3a4.6 4.6 0 0 1 4.5-5.4z"/><path d="M8 10.3v3.2M6.4 11.9h3.2"/><circle cx="15.4" cy="11.1" r=".7" fill="currentColor"/><circle cx="17.6" cy="13.1" r=".7" fill="currentColor"/>',
    moon: '<path d="M20 14.6A8.6 8.6 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6z"/>',
    coffee: '<path d="M4.6 9.6h11.9v6a4 4 0 0 1-4 4h-3.9a4 4 0 0 1-4-4z"/><path d="M16.5 10.8h1.4a2.4 2.4 0 0 1 0 4.8h-1.4"/><path d="M8.3 3.6c-.8 1 .8 1.8 0 3M12.3 3.6c-.8 1 .8 1.8 0 3"/>',
    bolt: '<path d="m13.2 2.7-8 10.6a.6.6 0 0 0 .5 1h5.1l-1 7a.4.4 0 0 0 .7.3l8-10.6a.6.6 0 0 0-.5-1h-5.1l1-6.9a.4.4 0 0 0-.7-.4z"/>',
    rocket: '<path d="M12 2.6c3.5 2 5 5.5 4.5 10l-2.2 2.3H9.7L7.5 12.6C7 8.1 8.5 4.6 12 2.6z"/><circle cx="12" cy="9.5" r="1.6"/><path d="M7.7 13.6 5 16.6l3 .3M16.3 13.6l2.7 3-3 .3M10.5 18.6 12 21.6l1.5-3"/>',
    mailbox: '<path d="M3.6 19v-8a4.5 4.5 0 0 1 4.5-4.5h8a4.5 4.5 0 0 1 4.5 4.5v8z"/><path d="M13.6 6.5V19M6.9 11h3.2M17.4 3v3.5h2"/>',
    globe: '<circle cx="12" cy="12" r="8.8"/><path d="M3.2 12h17.6M12 3.2c2.8 3 2.8 14.6 0 17.6M12 3.2c-2.8 3-2.8 14.6 0 17.6"/>',
    bot: '<rect x="4.6" y="8" width="14.8" height="11" rx="3.2"/><path d="M12 4.6V8M2.6 12.5v3M21.4 12.5v3"/><circle cx="12" cy="4" r="1"/><circle cx="9" cy="13" r="1" fill="currentColor"/><circle cx="15" cy="13" r="1" fill="currentColor"/><path d="M9.6 16.3h4.8"/>',
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.6" y="14" width="4" height="6.4" rx="1.7"/><rect x="16.4" y="14" width="4" height="6.4" rx="1.7"/>',
    flask: '<path d="M9.6 3.6h4.8M10.5 3.6v6L5.2 18.9a1.6 1.6 0 0 0 1.4 2.4h10.8a1.6 1.6 0 0 0 1.4-2.4L13.5 9.6v-6"/><path d="M7.8 15h8.4"/>',
    folder: '<path class="fillable" d="M3.6 7.4a2.2 2.2 0 0 1 2.2-2.2h3.6c.6 0 1.1.2 1.5.7l.9 1.1c.3.4.8.6 1.3.6h5.1a2.2 2.2 0 0 1 2.2 2.2v7.8a2.2 2.2 0 0 1-2.2 2.2H5.8a2.2 2.2 0 0 1-2.2-2.2z"/>',
    code: '<path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4M13.6 5.5l-3.2 13"/>',
    music: '<path d="M9 18V6.4l10-2V16"/><circle cx="6.6" cy="18" r="2.5"/><circle cx="16.6" cy="16" r="2.5"/>',
    camera: '<path d="M4 8.7a2.1 2.1 0 0 1 2.1-2.1h1.8L9.4 4.6h5.2l1.5 2h1.8A2.1 2.1 0 0 1 20 8.7v8.2a2.1 2.1 0 0 1-2.1 2.1H6.1A2.1 2.1 0 0 1 4 16.9z"/><circle cx="12" cy="12.6" r="3.5"/>',
    book: '<path d="M4.6 5.6A1.6 1.6 0 0 1 6.2 4H19v15H6.2a1.6 1.6 0 0 0-1.6 1.6z"/><path d="M4.6 20.6v-15M8.6 8h6"/>',
    verified: '<path d="' + "M22.1 12.0L21.8 12.8L21.2 13.5L20.5 14.0L20.1 14.6L20.1 15.3L20.3 16.2L20.4 17.2L20.2 17.9L19.5 18.4L18.6 18.6L17.7 18.6L17.0 18.9L16.6 19.4L16.2 20.3L15.8 21.1L15.1 21.6L14.3 21.6L13.5 21.2L12.7 20.7L12.0 20.5L11.3 20.7L10.5 21.2L9.7 21.6L8.9 21.6L8.2 21.1L7.8 20.3L7.4 19.4L7.0 18.9L6.3 18.6L5.4 18.6L4.5 18.4L3.8 17.9L3.6 17.2L3.7 16.2L3.9 15.3L3.9 14.6L3.5 14.0L2.8 13.5L2.2 12.8L1.9 12.0L2.2 11.2L2.8 10.5L3.5 10.0L3.9 9.4L3.9 8.7L3.7 7.8L3.6 6.8L3.8 6.1L4.5 5.6L5.4 5.4L6.3 5.4L7.0 5.1L7.4 4.6L7.8 3.7L8.2 2.9L8.9 2.4L9.7 2.4L10.5 2.8L11.3 3.3L12.0 3.5L12.7 3.3L13.5 2.8L14.3 2.4L15.1 2.4L15.8 2.9L16.2 3.7L16.6 4.6L17.0 5.1L17.7 5.4L18.6 5.4L19.5 5.6L20.2 6.1L20.4 6.8L20.3 7.8L20.1 8.7L20.1 9.4L20.5 10.0L21.2 10.5L21.8 11.2z" + '" fill="currentColor" stroke="none"/><path d="m7.9 12.4 2.8 2.8 5.5-5.8" stroke="#fff" stroke-width="2.3"/>',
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
    const n = svgNode("i", { fill: "none", stroke: "currentColor", "stroke-width": "1.7", "stroke-linecap": "round", "stroke-linejoin": "round" });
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
     Themes — สีเน้นแบบระบบ iOS 8 สี (ค่าจริงอยู่ใน style.css ตาม data-theme)
     --------------------------------------------------------- */
  const THEMES = { blue: "#0088ff", indigo: "#6155f5", purple: "#cb30e0", pink: "#ff2d55", red: "#ff383c", orange: "#ff8d28", green: "#34c759", teal: "#00c3d0" };
  // ชื่อธีมจากดีไซน์ก่อนหน้า (ใน config.js / ค่าที่บันทึกไว้) ยังใช้ได้
  const LEGACY = { lime: "green", cobalt: "blue", violet: "purple", ocean: "teal", rose: "pink", emerald: "green", sunset: "orange" };
  const themeName = (n) => (Object.prototype.hasOwnProperty.call(THEMES, n) ? n : LEGACY[n] || "blue");

  // โมโนแกรมตัวแรกของชื่อ (ใช้ทำรูปสำรองในที่ที่ต้องเป็นรูปภาพ เช่น การ์ด Discord ตัวอย่าง)
  function makeAvatar() {
    const letter = escXml(firstGrapheme(ownerName()).toUpperCase());
    const s =
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#9a9ca8'/><stop offset='1' stop-color='#6e707c'/></linearGradient></defs>` +
      `<rect width='96' height='96' fill='url(#g)'/><text x='48' y='62' text-anchor='middle' font-family='system-ui,Arial,sans-serif' font-size='44' font-weight='600' fill='#fff'>${letter}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }

  // favicon = ไทล์โมโนแกรมสีเน้นปัจจุบัน
  function setFavicon(hex) {
    const letter = escXml(firstGrapheme(ownerName()).toUpperCase());
    const s =
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='${hex}'/>` +
      `<text x='32' y='44' font-size='34' font-family='system-ui,Arial,sans-serif' font-weight='700' text-anchor='middle' fill='#fff'>${letter}</text></svg>`;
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
    if (soon) idle(() => setFavicon(THEMES[root.dataset.theme] || THEMES[name]));   // ตอนเปิดหน้า: ไอคอนแท็บไม่ต้องรอเฟรมแรก
    else setFavicon(THEMES[name]);
  }

  // ชื่อสีของสวอตช์ตามภาษา (aria-label + title)
  function labelThemes() {
    $$("#themeList button").forEach((b) => { const n = t(b.dataset.theme); b.setAttribute("aria-label", n); b.title = n; });
  }

  /* ปุ่ม "การแสดงผล" (มุมขวาบน): สีเน้น 8 แบบ (radiogroup) + สวิตช์ "ลดความโปร่งใส" (Safari ไม่เปิดให้เว็บอ่านค่านี้จากระบบ จึงมีตัวเลือกในหน้า) */
  function setupAppearance() {
    const toggle = $("#themeToggle"), pop = $("#appearance"), list = $("#themeList"), sw = $("#solidSw"), box = toggle.parentElement;
    if ("switch" in HTMLInputElement.prototype) root.classList.add("has-switch");   // Safari 17.4+: สวิตช์ของระบบ (มี haptic บน iOS 18+) — ที่อื่นใช้ CSS เลียนแบบ
    for (const [name, hex] of Object.entries(THEMES)) {
      list.append(el("button", { type: "button", role: "radio", "aria-checked": "false", "data-theme": name, class: "sw-btn", style: `--sw:${hex}` }, el("span")));
    }
    labelThemes();
    list.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-theme]");
      if (b) applyTheme(b.dataset.theme, true);
    });
    // radiogroup: ←↑ / →↓ / Home / End ย้ายโฟกัสพร้อมเลือกสี (เหมือน radio ปกติ)
    list.addEventListener("keydown", (e) => {
      const btns = $$("button", list), i = btns.indexOf(document.activeElement), n = btns.length;
      if (i < 0) return;
      const j = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (j === undefined) return;
      e.preventDefault();
      btns[j].focus();
      applyTheme(btns[j].dataset.theme, true);
    });
    const setOpen = (open, focus) => {
      pop.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      if (open && focus) { const cur = $('button[aria-checked="true"]', list); (cur || $("button", list)).focus({ preventScroll: true }); }
    };
    toggle.addEventListener("click", (e) => { e.stopPropagation(); setOpen(pop.hidden, pop.hidden); });
    document.addEventListener("click", (e) => { if (!pop.hidden && !box.contains(e.target)) setOpen(false); });
    box.addEventListener("focusout", (e) => { if (!pop.hidden && e.relatedTarget && !box.contains(e.relatedTarget)) setOpen(false); });   // Tab ออกนอกกลุ่ม = ปิด
    addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || pop.hidden) return;
      const inside = box.contains(document.activeElement);
      setOpen(false);
      if (inside) toggle.focus();
    });
    const setSolid = (on, persist) => {
      root.toggleAttribute("data-solid", on);
      sw.checked = on;
      if (persist) store.set("bio.solid", on ? "1" : "0");
    };
    sw.addEventListener("change", () => setSolid(sw.checked, true));
    setSolid(store.get("bio.solid") === "1", false);
    return { close: () => setOpen(false) };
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

  // ข้อความรองใต้ชื่อลิงก์: โดเมน+พาธของ URL / อีเมล / เบอร์ (ลิงก์ "#" = ไม่มี)
  function hostPath(url) {
    const u = safeHref(url);
    if (/^mailto:/i.test(u)) return u.slice(7).split("?")[0];
    if (/^tel:/i.test(u)) return u.slice(4);
    if (/^https?:\/\//i.test(u)) return u.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
    return "";
  }
  const isExt = (url) => /^https?:/i.test(safeHref(url));
  const endMark = (url) => el("span", { class: "row-end" }, icon(isExt(url) ? "ext" : "chevron"));
  const TILE_COLORS = ["blue", "green", "orange", "pink", "indigo", "teal", "purple", "red"];
  // สีตัวอักษร/ไอคอนบนสีแบรนด์: พื้นอ่อน (เช่น Snapchat เหลือง) ใช้ดำ ที่เหลือขาว
  function brandInk(hex) {
    const n = parseInt(hex, 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return 0.299 * r + 0.587 * g + 0.114 * b > 170 ? "#000" : "#fff";
  }

  /* โปรไฟล์ → ปุ่มกลมใต้ชื่อ: แชร์ · บันทึกรายชื่อ · อีเมล · GitHub (สองอันหลังแสดงเมื่อมีใน config) */
  function renderActions() {
    const all = [...(P.socials || []), ...(P.links || [])];
    const mail = all.map((x) => safeHref(x && x.url)).find((u) => /^mailto:/i.test(u));
    let ghUrl = (P.socials || []).filter((s) => s && s.icon === "github").map((s) => safeHref(s.url)).find((u) => /^https:/i.test(u));
    if (!ghUrl && USER_RE.test(String(P.github || "").trim())) ghUrl = "https://github.com/" + String(P.github).trim();
    const acts = [
      { ic: "share", label: t("actShare"), more: t("actShareX"), id: "actShare" },
      { ic: "saveContact", label: t("actSave"), more: t("actSaveX"), id: "actSave" },
    ];
    if (mail) acts.push({ ic: "mail", label: t("email"), href: mail, id: "actMail" });
    if (ghUrl) acts.push({ brand: (BRANDS.github || {}).d, label: "GitHub", href: ghUrl, id: "actGh" });
    $("#actions").replaceChildren(...acts.map((a) => {
      // ชื่อที่เข้าถึงได้ = ข้อความที่เห็น + ส่วนต่อที่ซ่อน (เช่น "บันทึก" + " รายชื่อติดต่อ") จึงขึ้นต้นด้วยข้อความที่เห็นเสมอ
      const inner = [el("span", { class: "act-ic" }, a.brand ? brandIcon(a.brand) : icon(a.ic)), el("span", { class: "act-lb", text: a.label }), a.more ? el("span", { class: "sr-only", text: a.more }) : ""];
      return a.href
        ? el("a", { class: "act", id: a.id, ...linkAttrs(a.href) }, ...inner)
        : el("button", { class: "act", id: a.id, type: "button" }, ...inner);
    }));
    $("#actShare").addEventListener("click", (e) => sheets.open("shareSheet", e.currentTarget));
    $("#actSave").addEventListener("click", saveContact);
    const brandIc = $("#actGh .brand"); if (brandIc) brandIc.style.cssText = "width:24px;height:24px;fill:currentColor";
  }

  /* renderContent(): วาดข้อความทั้งหมดที่ขึ้นกับ config + ภาษา — เรียกซ้ำได้ (สลับภาษา) เพราะทุกส่วน replaceChildren */
  function renderContent() {
    const name = ownerName(), letter = firstGrapheme(name).toUpperCase(), role = tx(P.role).trim();
    document.title = name;
    $('meta[property="og:title"]')?.setAttribute("content", name);

    $("#name").textContent = name;
    $("#navTitle").textContent = name;
    $("#role").textContent = role ? role + " · @" + handleOf() : "@" + handleOf();
    $("#verified").hidden = !P.verified;
    $("#footName").textContent = name;
    $("#year").textContent = new Date().getFullYear();
    $("#lockName").textContent = name;
    $("#lockRole").textContent = role || "@" + handleOf();
    $("#lockCta").textContent = t("splashLine");
    $("#shareName").textContent = name;
    $("#shareHandle").textContent = "@" + handleOf();
    $("#avLetter").textContent = letter;
    $("#lockAv").textContent = letter;
    $("#shareAv").textContent = letter;

    // รูปโปรไฟล์: ใช้ไฟล์จริงถ้าโหลดได้ ไม่งั้นโมโนแกรมตัวแรก (ตัวอักษรอยู่ใต้รูปเสมอ จึงไม่มีกรอบว่าง/รูปเสีย)
    const img = $("#avatar");
    if (P.avatar && !img.dataset.tried) {
      img.dataset.tried = "1";
      img.addEventListener("load", () => { img.hidden = false; img.alt = ownerName(); $$(".lock-av, .share-av").forEach((n) => { n.replaceChildren(el("img", { src: P.avatar, alt: "" })); }); }, { once: true });
      img.addEventListener("error", () => { img.hidden = true; img.removeAttribute("src"); }, { once: true });
      img.src = P.avatar;
    }
    img.alt = img.hidden ? "" : name;

    // bio: บรรทัดทั้งหมดซ้อนในช่องเดียว (ความสูงเท่าบรรทัดที่ยาวที่สุด) สลับด้วย cross-fade — โปรแกรมอ่านจออ่านทุกบรรทัดจากข้อความซ่อน
    const lines = bioLines();
    $("#bio").hidden = !lines.length;
    $("#bioSr").textContent = lines.join(" · ");
    $("#bioVis").replaceChildren(...lines.map((x, i) => el("span", { class: "bio-line" + (i ? "" : " on"), text: x })));

    renderActions();

    // socials: แถวสไตล์ Settings — ไทล์สีแบรนด์ + ชื่อ + โดเมน
    const socials = $("#socials");
    socials.replaceChildren(...(P.socials || []).map((s) => {
      const ic = Object.prototype.hasOwnProperty.call(BRANDS, s.icon) ? BRANDS[s.icon] : null, label = tx(s.label), sub = hostPath(s.url);
      const hex = ic && /^[0-9a-f]{6}$/i.test(ic.hex || "") ? ic.hex : "";
      const tile = el("span", { class: "tile" + (hex ? "" : s.icon === "mail" ? " t-blue" : " t-gray"), style: hex ? `background:#${hex};color:${brandInk(hex)}` : null },
        ic ? brandIcon(ic.d) : icon(s.icon === "mail" ? "mail" : "link"));
      return el("li", {}, el("a", { class: "row", ...linkAttrs(s.url) }, tile,
        el("span", { class: "row-t" }, el("b", { text: label }), sub ? el("span", { class: "row-s one", text: sub }) : ""), endMark(s.url)));
    }));
    $("#socialSec").hidden = !socials.children.length;

    // wide links
    const links = $("#links");
    links.replaceChildren(...(P.links || []).map((l, i) => {
      const desc = tx(l.desc);
      return el("li", {}, el("a", { class: "row", ...linkAttrs(l.url) },
        el("span", { class: "tile t-" + TILE_COLORS[i % TILE_COLORS.length] }, glyph(l, "link")),
        el("span", { class: "row-t" }, el("b", { text: tx(l.title) }), desc ? el("span", { class: "row-s", text: desc }) : ""), endMark(l.url)));
    }));
    $("#linksSec").hidden = !links.children.length;

    // projects
    const projBox = $("#projects");
    projBox.replaceChildren(...(P.projects || []).map((pr, i) => {
      const tags = (pr.tags || []).map(tx).filter(Boolean).join(" · "), desc = tx(pr.desc);
      const meta = el("ul", { class: "p-meta", "aria-label": "GitHub", lang: "en" });
      const a = el("a", { class: "row row-p", ...linkAttrs(pr.url) },
        el("span", { class: "tile t-" + TILE_COLORS[(i + 2) % TILE_COLORS.length] }, glyph(pr, "folder")),
        el("span", { class: "row-t" }, el("b", { text: tx(pr.title) }), desc ? el("span", { class: "row-s", text: desc }) : "", tags ? el("span", { class: "p-tags", text: tags }) : "", meta), endMark(pr.url));
      if (REPO_RE.test(pr.repo || "")) { a.dataset.repo = pr.repo; fillRepoMeta(a, gh.repos[pr.repo]); }
      return el("li", {}, a);
    }));

    // placeholder links ("#") should not jump to the top
    $$('a[href="#"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));

    // about — ส่วนที่ว่างถูกซ่อนทั้งหัวข้อ+รายการ
    const A = P.about || {};
    const stats = (A.stats || []), skills = (A.skills || []), facts = (A.facts || []), badges = (P.badges || []);
    $("#aboutText").textContent = tx(A.text);
    $("#textSec").hidden = !tx(A.text);
    $("#stats").replaceChildren(...stats.map((s) => el("div", { class: "stat" }, el("b", { text: Math.round(+s.value || 0).toLocaleString() + (s.suffix || "") }), el("span", { text: tx(s.label) }))));
    $("#statsW").hidden = !stats.length;
    $("#badges").replaceChildren(...badges.map((b) => el("li", {}, el("span", { class: "ico" }, glyph(b, "star")), tx(b.label))));
    $("#badgeSec").hidden = !badges.length;
    $("#skills").replaceChildren(...skills.map((x) => el("li", { text: tx(x) })));
    $("#skillsSec").hidden = !skills.length;
    $("#facts").replaceChildren(...facts.map((f) => el("li", {}, el("div", { class: "row" }, el("span", { class: "tile t-" + TILE_COLORS[(facts.indexOf(f) + 1) % TILE_COLORS.length] }, glyph(f, "star")), el("span", { class: "row-t", text: tx(f.text) })))));
    $("#factsSec").hidden = !facts.length;

    // info rows: ที่อยู่ / เวลา / สรรพนาม
    const loc = tx(P.location), pro = tx(P.pronouns);
    $("#metaLoc .row-v").textContent = loc;
    $("#metaLoc").hidden = !loc;
    $("#metaPro .row-v").textContent = pro;
    $("#metaPro").hidden = !pro;
    $("#metaTime").hidden = !P.timezone;
    $("#infoSec").hidden = !(loc || pro || P.timezone);
    markFirst($("#info"));
    renderGhRow();
    clockDraw && clockDraw(true);
    syncTabs();
  }

  // ขีดคั่นอยู่บน "แถวที่ 2 เป็นต้นไป": แถวแรกที่มองเห็นของลิสต์ที่มีแถวซ่อนได้ ต้องไม่มีขีดด้านบน
  const markFirst = (ul) => { let seen = false; Array.from(ul.children).forEach((li) => { li.classList.toggle("first", !li.hidden && !seen); if (!li.hidden) seen = true; }); };

  function setupBackground() {
    const bg = P.background || {};
    root.style.setProperty("--dim", bg.dim ?? 0.45);
    const wall = $("#lockWall");
    if (bg.video) {
      const v = el("video", { muted: true, loop: true, autoplay: true, playsinline: true, "aria-hidden": "true" });
      v.muted = true; v.src = bg.video; wall.prepend(v); wall.classList.add("has");
      v.play?.().catch(() => {});
    } else if (bg.image) {
      wall.style.backgroundImage = `url("${String(bg.image).replace(/"/g, "%22")}")`;
      wall.classList.add("has");
    }
  }

  /* bio: เปลี่ยนบรรทัดด้วย cross-fade ทุก ~4 วินาที (หยุดตอนซ่อนแท็บ); reduced motion = สลับทันทีด้วยเวลาเดิม (CSS ตัด transition) */
  let bioGen = 0;
  function startBio() {
    const gen = ++bioGen, vis = $("#bioVis"), n = vis.children.length;
    if (n < 2) return;
    let k = Math.max(0, Array.from(vis.children).findIndex((c) => c.classList.contains("on")));
    (function step() {
      later(() => {
        if (gen !== bioGen) return;
        const ls = vis.children;
        ls[k].classList.remove("on"); k = (k + 1) % ls.length; ls[k].classList.add("on");
        step();
      }, 4200);
    })();
  }

  /* ---------------------------------------------------------
     Clock: นาฬิกาหน้าล็อก (เวลา/วันที่ของผู้ชม) + แถว "เวลาท้องถิ่น" ของเจ้าของ (ตาม config.timezone)
     --------------------------------------------------------- */
  let clockDraw = null;
  function setupClock() {
    const out = $("#metaTime .row-v"), lt = $("#lockTime"), ld = $("#lockDate");
    const opts = { hour: "2-digit", minute: "2-digit", hour12: false, timeZoneName: "short" };
    let fmt, dfmt = null, dLang = "";
    try { fmt = new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: P.timezone || undefined }); }
    catch { fmt = new Intl.DateTimeFormat("en-GB", opts); }
    let prev = "";
    const draw = (force) => {
      const now = new Date();
      const key = now.getHours() + ":" + now.getMinutes() + lang;
      if (key === prev && force !== true) return;
      prev = key;
      if (!entered) {
        lt.textContent = now.getHours() + ":" + String(now.getMinutes()).padStart(2, "0");
        if (dLang !== lang) { dLang = lang; try { dfmt = new Intl.DateTimeFormat(lang === "th" ? "th-TH" : "en-US", { weekday: "long", day: "numeric", month: "long" }); } catch { dfmt = null; } }
        ld.textContent = dfmt ? dfmt.format(now) : "";
      }
      const parts = fmt.formatToParts(now);
      const g = (k) => (parts.find((p) => p.type === k) || {}).value || "";
      out.textContent = g("hour") + ":" + g("minute") + " " + g("timeZoneName");
    };
    clockDraw = draw;
    draw(true);
    loop(draw, 1000, draw);          // หยุดตอนแท็บซ่อน แล้ววาดใหม่ทันทีที่กลับมา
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
     แถบนำทาง: แถบกระจกโผล่เมื่อเลื่อนลง + ชื่อเล็กโผล่เมื่อ Large Title เลื่อนพ้นใต้แถบ (IntersectionObserver ล้วน ไม่มี scroll listener)
     --------------------------------------------------------- */
  function setupNav() {
    if (!("IntersectionObserver" in window)) return;
    const nav = $("#navbar");
    new IntersectionObserver(([e]) => nav.classList.toggle("scrolled", !e.isIntersecting)).observe($("#topSentinel"));
    // วิดเจ็ต Now playing อยู่บนจอ → ซ่อนมินิเพลเยอร์ (CSS เฉพาะมือถือ)
    new IntersectionObserver(([e]) => document.body.classList.toggle("np-seen", e.isIntersecting && e.intersectionRatio > 0.6), { threshold: [0, 0.6, 1] }).observe($("#npWidget"));
    beforePaint(() => {
      const h = Math.max(40, Math.round(nav.getBoundingClientRect().height));
      new IntersectionObserver(([e]) => nav.classList.toggle("show-title", !e.isIntersecting && e.boundingClientRect.bottom < h + 2), { rootMargin: `-${h}px 0px 0px 0px` }).observe($("#name"));
    });
  }

  /* ---------------------------------------------------------
     Tabs (tablist: แถบกระจกล่างบนมือถือ · sidebar ≥ 900px) — ซ่อนแท็บที่ไม่มีเนื้อหา; เหลือแท็บเดียว = ซ่อนทั้งแถบ
     --------------------------------------------------------- */
  const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';
  let tabsCtl = null;
  const syncTabs = () => { tabsCtl && tabsCtl.sync(); };
  function setupTabs() {
    const bar = $("#tabs"), all = $$('[role="tab"]', bar);
    const mqSide = matchMedia("(min-width: 900px)");
    const panelOf = (tb) => document.getElementById(tb.getAttribute("aria-controls"));
    let tabs = [], panels = [], cur = 0;
    const place = () => {
      if (!tabs[cur]) return;
      bar.style.setProperty("--ix", tabs[cur].offsetLeft + "px");
      bar.style.setProperty("--iw", tabs[cur].offsetWidth + "px");
    };
    let placeQ = false;
    const placeSoon = () => { if (!placeQ) { placeQ = true; beforePaint(() => { placeQ = false; place(); bar.classList.add("ready"); }); } };
    function select(i, focus, user) {
      cur = i;
      tabs.forEach((tb, j) => {
        tb.setAttribute("aria-selected", String(j === i));
        tb.tabIndex = j === i ? 0 : -1;
        panels[j].hidden = j !== i;
      });
      placeSoon();
      if (focus) tabs[i].focus();
      if (user) {                                          // เปลี่ยนแท็บตอนเลื่อนลงมาไกล → เลื่อนกลับให้ต้นแผงอยู่ใต้แถบนำทาง (ไม่ค้างกลางหน้า)
        const top = $("#panels").getBoundingClientRect().top + scrollY - $("#navbar").offsetHeight - 8;
        if (scrollY > top) scrollTo({ top: Math.max(0, top), behavior: reduced ? "auto" : "smooth" });
      }
    }
    function sync() {                                      // เรียกหลังวาดเนื้อหาใหม่ (สลับภาษา): ตัดสินใจว่าแท็บไหนซ่อน
      const has = {
        "tab-links": !!($("#socials").children.length || $("#links").children.length),
        "tab-projects": !!$("#projects").children.length,
        "tab-about": true,                                 // วิดเจ็ต Now playing อยู่ในแท็บนี้เสมอ
      };
      all.forEach((tb) => { tb.hidden = !has[tb.id]; });
      if (all.every((tb) => tb.hidden)) all[0].hidden = false;
      const keep = tabs[cur];
      tabs = all.filter((tb) => !tb.hidden);
      panels = tabs.map(panelOf);
      all.forEach((tb) => { if (tb.hidden) panelOf(tb).hidden = true; });
      panels.forEach((pn) => { if (!pn.querySelector(FOCUSABLE)) pn.tabIndex = 0; else pn.removeAttribute("tabindex"); });   // แผงที่ไม่มีอะไรให้โฟกัส → เลื่อน/อ่านด้วยคีย์บอร์ดได้
      bar.hidden = tabs.length < 2;
      document.body.classList.toggle("no-tabs", tabs.length < 2);
      select(Math.max(0, tabs.indexOf(keep)), false);
    }
    all.forEach((tb) => {
      tb.addEventListener("click", () => { const i = tabs.indexOf(tb); if (i >= 0) select(i, false, true); });
      tb.addEventListener("keydown", (e) => {
        const i = tabs.indexOf(tb), n = tabs.length;
        const next = e.key === "ArrowRight" || e.key === "ArrowDown", prev = e.key === "ArrowLeft" || e.key === "ArrowUp";
        if (next) { e.preventDefault(); select((i + 1) % n, true, true); }
        else if (prev) { e.preventDefault(); select((i - 1 + n) % n, true, true); }
        else if (e.key === "Home") { e.preventDefault(); select(0, true, true); }
        else if (e.key === "End") { e.preventDefault(); select(n - 1, true, true); }
      });
    });
    const orient = () => { bar.setAttribute("aria-orientation", mqSide.matches ? "vertical" : "horizontal"); placeSoon(); };
    (mqSide.addEventListener ? mqSide.addEventListener("change", orient) : mqSide.addListener(orient));
    orient();
    addEventListener("resize", placeSoon);
    return { sync, place: placeSoon, current: () => panels[cur] };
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
      const item = (ic, label, value) => el("li", {}, el("div", { class: "row" }, el("span", { class: "ico" }, icon(ic)), el("span", { class: "row-t", text: label }), el("span", { class: "row-v", text: value })));
      if (Number.isFinite(d.public_repos)) row.append(item("repo", t("repos"), d.public_repos.toLocaleString()));
      if (Number.isFinite(d.followers)) row.append(item("people", t("followers"), d.followers.toLocaleString()));
      const yr = new Date(d.created_at).getFullYear();
      if (Number.isFinite(yr)) row.append(item("cal", t("since"), String(yr)));
    }
    $("#ghSec").hidden = !row.children.length;
  }
  async function loadGithubUser() {
    const user = String(P.github || "").trim();
    if (!USER_RE.test(user)) return;
    const d = await ghFetch("users/" + user);
    if (!d) return;
    gh.user = { public_repos: d.public_repos, followers: d.followers, created_at: d.created_at };
    renderGhRow();
  }

  // URL ที่ QR ชี้ไป: config.siteUrl (ถ้าเป็น http/https) ไม่งั้นหน้านี้เอง (ตัด #hash และ ?query)
  const siteUrl = () => {
    const u = String(P.siteUrl || "").trim();
    return /^https?:\/\//i.test(u) ? u : location.href.split("#")[0].split("?")[0];
  };

  /* QR จริงจาก vendor/qrcode-generator.js (MIT) — โหลดตอนจำเป็นเท่านั้น (ประหยัด ~56 KB ตอนเปิดหน้า):
     prefetch ตอนเบราว์เซอร์ว่างหลังเข้าหน้า + โหลดทันทีที่เปิด sheet แชร์ครั้งแรก; โหลดไม่ได้ = โชว์ URL เป็นตัวอักษรแทน (ไม่พังเลย์เอาต์)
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

  // sheet แชร์: ชื่อใต้ QR (aria-label เต็ม) + URL ย่อใต้ภาพ (ตัวเต็มอยู่ใน title)
  function renderShare() {
    const url = siteUrl(), cap = $("#qrCap");
    $("#qr").setAttribute("aria-label", t("qr") + ": " + url);
    cap.textContent = shortUrl(url);
    cap.title = url;
  }

  /* ---------------------------------------------------------
     Sheets: แผ่นเลื่อนขึ้นจากล่าง (≥ 900px = แผ่นกลางจอแบบ iPad)
     กั้นโฟกัส (Tab วน + แอปด้านหลัง inert), Esc / ปุ่มปิด / แตะฉากหลัง / ลากลงเพื่อปิด, คืนโฟกัสให้ปุ่มที่เปิด
     --------------------------------------------------------- */
  const HAS_INERT = "inert" in HTMLElement.prototype;
  // inert (เบราว์เซอร์ที่ไม่รู้จัก เช่น Safari < 15.5: aria-hidden + visibility:hidden แทน — โฟกัส/screen reader เข้าไม่ถึงเช่นกัน)
  function setInert(nodes, on) {
    nodes.forEach((n) => {
      if (!n) return;
      if (on) n.setAttribute("inert", ""); else n.removeAttribute("inert");
      if (HAS_INERT) return;
      if (on) { n.setAttribute("aria-hidden", "true"); n.style.visibility = "hidden"; }
      else { n.removeAttribute("aria-hidden"); n.style.visibility = ""; }
    });
  }

  const sheets = (() => {
    const layer = $("#sheetLayer"), dim = $("#sheetDim"), app = $("#app");
    const mqBottom = matchMedia("(max-width: 899px)");
    const hooks = { shareSheet: () => { renderShare(); ensureQr(); } };
    let cur = null, opener = null;

    const focusables = (sheet) => $$(FOCUSABLE, sheet).filter((n) => !n.disabled && !n.closest("[hidden]") && n.getClientRects().length);
    function open(id, from) {
      if (cur) return;
      const sheet = document.getElementById(id);
      if (!sheet) return;
      cur = sheet; opener = from || document.activeElement;
      layer.hidden = false; sheet.hidden = false;
      setInert([app], true);
      if (hooks[id]) hooks[id]();
      void sheet.offsetWidth;                                // ให้เบราว์เซอร์รู้ตำแหน่งเริ่มต้นก่อนเริ่ม transition
      requestAnimationFrame(() => { if (cur === sheet) { layer.classList.add("open"); sheet.classList.add("open"); } });
      const first = $("[data-close]", sheet);
      if (first) first.focus({ preventScroll: true });
    }
    function close(restore = true) {
      if (!cur) return;
      const sheet = cur; cur = null;
      layer.classList.remove("open"); sheet.classList.remove("open", "dragging");
      sheet.style.transform = ""; dim.style.opacity = "";
      setInert([app], false);
      setTimeout(() => { if (cur === sheet) return; sheet.hidden = true; if (!cur) layer.hidden = true; }, reduced ? 30 : 520);
      if (restore && opener && opener.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true });
    }
    layer.addEventListener("click", (e) => { if (e.target === dim || e.target.closest("[data-close]")) close(); });
    document.addEventListener("keydown", (e) => {
      if (!cur) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key !== "Tab") return;
      const f = focusables(cur);
      if (!f.length) return;
      const a = document.activeElement, first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (a === first || !cur.contains(a))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (a === last || !cur.contains(a))) { e.preventDefault(); first.focus(); }
    }, true);

    /* ลากลงเพื่อปิด: ลากที่แถบหัว/ที่จับ (pointer) หรือลากเนื้อหาลงเมื่อเลื่อนอยู่บนสุด (touch) — เกิน 120px หรือปัดเร็ว = ปิด ไม่งั้นเด้งกลับ */
    let drag = null;
    const dragStart = (sheet, y) => { drag = { sheet, y0: y, y: y, t: performance.now(), dy: 0, v: 0 }; sheet.classList.add("dragging"); };
    const dragMove = (y) => {
      const now = performance.now(), dy = Math.max(0, y - drag.y0);
      drag.v = (dy - drag.dy) / Math.max(1, now - drag.t); drag.dy = dy; drag.t = now;
      drag.sheet.style.transform = `translateY(${dy}px)`;
      dim.style.opacity = String(Math.max(0, 1 - dy / Math.max(1, drag.sheet.offsetHeight)));
    };
    const dragEnd = () => {
      const d = drag; drag = null;
      if (!d) return;
      d.sheet.classList.remove("dragging");
      if (d.dy > 120 || d.v > 0.6) close();
      else { d.sheet.style.transform = ""; dim.style.opacity = ""; }
    };
    $$(".sheet-top").forEach((top) => {
      top.addEventListener("pointerdown", (e) => {
        if (!cur || !mqBottom.matches || e.button > 0 || e.target.closest("button")) return;
        dragStart(cur, e.clientY);
        try { top.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      });
      top.addEventListener("pointermove", (e) => { if (drag) dragMove(e.clientY); });
      top.addEventListener("pointerup", dragEnd);
      top.addEventListener("pointercancel", dragEnd);
    });
    $$(".sheet-body").forEach((body) => {
      let y0 = 0, active = false;
      body.addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; active = false; }, { passive: true });
      body.addEventListener("touchmove", (e) => {
        if (!cur || !mqBottom.matches) return;
        const y = e.touches[0].clientY;
        if (!active && body.scrollTop <= 0 && y - y0 > 6) { active = true; dragStart(cur, y0); }
        if (active) { if (e.cancelable) e.preventDefault(); dragMove(y); }
      }, { passive: false });
      body.addEventListener("touchend", () => { if (active) { active = false; dragEnd(); } });
      body.addEventListener("touchcancel", () => { if (active) { active = false; dragEnd(); } });
    });
    return { open, close, isOpen: () => !!cur, current: () => cur };
  })();

  function setupShare() {
    const nat = $("#shareNative");
    if (!navigator.share) nat.parentElement.remove();                       // ไม่มี Web Share API (เดสก์ท็อปส่วนใหญ่): ไม่แสดงแถวนี้
    else nat.addEventListener("click", async () => {
      try { await navigator.share({ title: ownerName(), url: siteUrl() }); return; }
      catch (e) { if (e && e.name === "AbortError") return; /* otherwise fall back to copy */ }
      toast((await copyText(siteUrl())) ? t("copied") : t("copyFail"));
    });
    markFirst($("#shareList"));
    $("#copyBtn").addEventListener("click", async () => toast((await copyText(siteUrl())) ? t("copied") : t("copyFail")));
    $("#saveBtn").addEventListener("click", saveContact);
  }

  /* ---------------------------------------------------------
     ภาษา: applyI18n (ข้อความ UI ใน HTML) + setLang (วาดเนื้อหาใหม่ทั้งหมด)
     --------------------------------------------------------- */
  function applyI18n() {
    $$("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
    $$("[data-i18n-aria]").forEach((n) => n.setAttribute("aria-label", t(n.dataset.i18nAria)));
    const lb = $("#langBtn");                                       // ชื่อที่เข้าถึงได้มาจากเนื้อหา: "ไทย EN" ที่เห็น + ส่วนต่อที่ซ่อน (": switch to Thai")
    $("#langSr").textContent = t("langSr"); $("#langSr").lang = lang;
    lb.dataset.lang = lang;
  }
  function setLang(l, persist) {
    lang = l === "en" ? "en" : "th";
    root.lang = lang;
    if (persist) store.set("bio.lang", lang);                         // บันทึกเฉพาะตอนผู้ใช้กดเลือกเอง
    applyI18n();
    renderContent();
    renderShare();
    labelThemes();
    player.relabel();
    presence && presence.relabel();
    tabsCtl && tabsCtl.place();
    if (entered && !OG) startBio();
  }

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

  const SYNTH_STAGES = 8;                                // ไม่ใช้ static class field: Safari 14.0 แยกวิเคราะห์ไม่ได้ ทั้งสคริปต์จะพัง
  class Synth {
    constructor(o) { this.level = o.volume ?? 0.35; this.beat = o.beat !== false; this.playing = false; this.ctx = null; this.analyser = null; this.ti = 0; this.T = TRACKS[0]; this.stage = 0; }

    /* สร้างเอนจินเป็นขั้นๆ (STAGES): กดเล่น = init() ทำครบทุกขั้นทันทีในจังหวะเดียว (ต้องอยู่ใน gesture); เปิดหน้าแบบข้ามแตะ (#enter)
       = warm() ทำทีละขั้นคั่นด้วยการคืนเธรด จึงไม่เป็น long task ก้อนเดียว — init() เรียกซ้ำกลางทางได้ (ทำขั้นที่เหลือต่อ) */
    ready() { return this.stage >= SYNTH_STAGES; }
    init() { while (!this.ready()) { this.build(this.stage); this.stage++; } }
    async warm() { while (!this.ready()) { this.build(this.stage); this.stage++; await nextTask(); } }
    // 8 ขั้น เล็กลงเพื่อไม่ให้ขั้นใดยาวเป็น long task บนมือถือ (impulse ซ้าย/ขวา · นอยส์ · เสียงแผ่น · ฝน แยกกัน)
    build(n) {
      if (n === 0) return this.buildGraph();
      if (n === 1) { const sr = this.ctx.sampleRate; this.ir = this.ctx.createBuffer(2, Math.floor(sr * 2.8), sr); this.fillIr(0, 2.6); return; }
      if (n === 2) { this.fillIr(1, 2.6); return; }
      if (n === 3) { this.verb.buffer = this.ir; this.ir = null; return; }       // ตั้ง buffer ให้ ConvolverNode (หนักในตัวเอง) แยกจากการสร้างข้อมูล
      if (n === 4) { this.noise = this.noiseBuf(2); return; }
      if (n === 5) { this.vinyl(); return; }
      if (n === 6) { this.rainLayer(); return; }
      this.tb = null; this.applyTrack(true);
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

    fillIr(c, decay) {                                      // เสียงสะท้อน (reverb impulse) ทีละช่อง
      const d = this.ir.getChannelData(c), len = d.length;
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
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
     UI: มินิเพลเยอร์ (แถบกระจกเหนือแท็บ) · วิดเจ็ต Now playing (แท็บ About) · sheet Now Playing (ควบคุมครบ + เสียง + รายการเพลง) — ใช้สถานะชุดเดียวกัน
     --------------------------------------------------------- */
  const player = (() => {
    const M = P.music || {};
    const vol = $("#vol"), volIcon = $("#volIcon");
    const PLAY_IDS = ["miniPlay", "wPlay", "playBtn"];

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
    let lastVol = startVol;

    // ---- Media Session: หน้าจอล็อก/ศูนย์ควบคุมของมือถือ (artwork = ไอคอนแอป) ----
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

    function renderUpNext() {
      $("#upNextSec").hidden = list.length < 2;
      $("#upNext").replaceChildren(...list.map((it, i) => {
        const on = i === idx, artist = itemArtist(it);
        const b = el("button", { class: "row up-row", type: "button", "aria-current": on ? "true" : null },
          el("span", { class: "tile t-" + ["indigo", "teal", "orange", "pink"][i % 4] }, icon("music")),
          el("span", { class: "row-t" }, el("b", { text: itemTitle(it) }), artist ? el("span", { class: "row-s", text: artist }) : ""),
          on ? el("span", { class: "row-end" }, icon("volume")) : "");
        b.addEventListener("click", () => go(i - idx));
        return el("li", {}, b);
      }));
    }
    function labels() {
      const it = list[idx], title = itemTitle(it), artist = itemArtist(it);
      for (const [a, b] of [["trackTitle", "trackArtist"], ["miniTitle", "miniArtist"], ["wTitle", "wArtist"]]) {
        const A = $("#" + a), B = $("#" + b);
        A.textContent = title; B.textContent = artist;
        A.lang = langOf(title); B.lang = langOf(artist);
      }
      root.dataset.track = it.kind === "synth" ? TRACKS[it.ti].key : "file";     // สีปกติของอาร์ตเวิร์ก
      $("#prevBtn").hidden = $("#nextBtn").hidden = $("#miniNext").hidden = list.length < 2;
      renderUpNext();
    }
    function setPlayIcons() {
      const playing = !!engine.playing;
      PLAY_IDS.forEach((id) => { const b = $("#" + id); b.replaceChildren(icon(playing ? "pause" : "play")); b.setAttribute("aria-label", playing ? t("pause") : t("play")); });
    }
    function relabel() {
      labels(); msSync(); setPlayIcons();
      volIcon.setAttribute("aria-label", +vol.value === 0 ? t("unmute") : t("mute"));
    }
    function paint() {
      setPlayIcons();
      root.classList.toggle("is-playing", !!engine.playing);
      if (ms) { try { ms.playbackState = engine.playing ? "playing" : "paused"; } catch { /* ignore */ } }
      if (engine instanceof Synth) {
        if (engine.playing) { keep = keep || silentAudio(); keep.play().catch(() => {}); }   // สร้างตอนเล่นจริงเท่านั้น (ไม่สร้าง Blob/Audio ตอนเปิดหน้า)
        else if (keep) keep.pause();
      } else if (keep) keep.pause();
    }
    // ไฟล์เพลงใช้ไม่ได้ (หาไม่เจอ / ถอดรหัสไม่ได้) → แจ้งแล้วใช้เพลงที่สร้างสดแทน (3 เพลงสังเคราะห์)
    async function useSynth() {
      files.forEach((e) => e.pause());
      list = synthList(); idx = 0; synth = null; files.clear();
      engine = engineOf(0);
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
    // since = จำนวนการกดตอนเข้าหน้า (enter): ถ้าผู้ใช้กดเล่น/หยุดเองหลังจากนั้นไม่ว่าเมื่อไร (ก่อนหรือระหว่างเตรียมเอนจิน) → ไม่เล่นอัตโนมัติ
    const autoPlay = async (since = toggles) => { if (engine.warm) await engine.warm(); if (toggles === since && !engine.playing) await toggle(); };
    const play = async () => { if (!engine.playing) await toggle(); };
    const pausePlayback = async () => { if (engine.playing) await toggle(); };

    /* ข้ามเพลง: เพลงสังเคราะห์ → crossfade ในเอนจินเดิม; ไฟล์ → หยุดอันเก่า เล่นอันใหม่ต่อถ้ากำลังเล่นอยู่ — สถานะเล่น/หยุดคงเดิม */
    async function go(d) {
      if (list.length < 2) return;
      const was = engine.playing;
      idx = (idx + d + list.length) % list.length;
      const it = list[idx], next = engineOf(idx);
      if (next !== engine) { if (was) engine.pause(); engine = next; }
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
    PLAY_IDS.forEach((id) => $("#" + id).addEventListener("click", toggle));
    $("#prevBtn").addEventListener("click", () => go(-1));
    $("#nextBtn").addEventListener("click", () => go(1));
    $("#miniNext").addEventListener("click", () => go(1));
    $("#plOpen").addEventListener("click", (e) => sheets.open("npSheet", e.currentTarget));
    $("#wOpen").addEventListener("click", (e) => sheets.open("npSheet", e.currentTarget));
    vol.addEventListener("input", () => { if (+vol.value > 0) lastVol = +vol.value; setVol(+vol.value); });
    volIcon.addEventListener("click", () => setVol(+vol.value > 0 ? 0 : lastVol || 0.35));

    setVol(startVol);
    labels();
    paint();
    msSync();
    const toggleMute = () => volIcon.click();
    return { toggle, autoPlay, toggles: () => toggles, play, pause: pausePlayback, next: () => go(1), prev: () => go(-1), toggleMute, relabel };
  })();

  /* ---------------------------------------------------------
     Toast + คัดลอก, คีย์ลัด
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

  // คีย์ลัดตัวอักษรเดียว (M / K / N / P / S) ปิดได้ด้วย shortcuts: false ใน config.js (WCAG 2.1.4)
  function setupShortcuts() {
    if (P.shortcuts === false) return;
    addEventListener("keydown", (e) => {
      if (!entered || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const t = e.target;
      if (t && t.closest && t.closest("textarea, select, [contenteditable]:not([contenteditable=false])")) return;
      if (t && t.tagName === "INPUT" && t.type !== "range") return;
      // เลย์เอาต์ภาษาไทย (และอื่นๆ) ให้ e.key เป็นอักษรที่ไม่ใช่ a-z → ถอยไปใช้ตำแหน่งปุ่มจริง (e.code = KeyS ฯลฯ) ให้คีย์ลัดใช้ได้โดยไม่ต้องสลับแป้น
      const k = /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : /^\p{L}$/u.test(e.key) && /^Key[A-Z]$/.test(e.code || "") ? e.code.slice(3).toLowerCase() : "";
      if (k === "m") { e.preventDefault(); player.toggleMute(); }
      else if (k === "k") { e.preventDefault(); player.toggle(); }
      else if (k === "n") { e.preventDefault(); player.next(); }
      else if (k === "p") { e.preventDefault(); player.prev(); }
      else if (k === "s") {
        e.preventDefault();
        if (!sheets.isOpen()) sheets.open("shareSheet", $("#actShare"));
        else if (sheets.current().id === "shareSheet") sheets.close();
      }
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
      if (demo) return makeAvatar();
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
      // จุดสถานะที่รูปโปรไฟล์: ซ่อนไว้จนกว่าจะมีข้อมูลจริง (ไม่โชว์ "online" ลอยๆ)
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

  async function enter(auto) {                                 // auto = ข้ามหน้าล็อกด้วย #enter (ไม่มีการแตะจริง)
    if (entered) return;
    entered = true;
    setInert([$("#app")], false);                              // ระหว่างอยู่หน้าล็อก ทั้งแอป inert จนกว่าจะแตะ
    splashWrap.classList.add("gone");
    setTimeout(() => { splashWrap.hidden = true; }, 900);       // หลังเฟดจบ: display:none
    document.body.classList.add("entered");
    const focusStage = () => $("#stage").focus({ preventScroll: true });   // โฟกัสไม่หลุดหาย (ปุ่มหน้าล็อกหายไปแล้ว) — Tab ถัดไปเริ่มจากต้นเนื้อหา
    if (auto) beforePaint(focusStage); else focusStage();
    let playPromise = null;
    if (!(P.music && P.music.autoplay === false)) {
      // inside the click = allowed by autoplay policy (ทำทันที); #enter ไม่มี gesture → เตรียมเอนจินตอนว่างทีละขั้น แล้วค่อยขอเล่น (รอ gesture แรกเหมือนเดิม)
      const gesture = !auto || !navigator.userActivation || navigator.userActivation.isActive;
      const since = player.toggles();
      playPromise = gesture ? player.toggle() : new Promise((res) => idle(() => res(player.autoPlay(since)), 1500));
    }
    setTimeout(startBio, 900);
    presence && presence.start();
    prefetchQr();
    idle(() => { loadProjectStats(); loadGithubUser(); }, 1500);   // เครือข่าย GitHub ไม่ต้องแย่งเธรดหลักตอนเริ่ม — ผลไปเติมแถวสถิติ (ซ่อนอยู่จนกว่าจะมีข้อมูล) ตอนมาถึง
    await playPromise;
  }

  /* ?og — โปสเตอร์ 1200x630 สำหรับ og.png: วอลเปเปอร์ + โมโนแกรม + ชื่อ/@handle/role (ดู README) */
  const OG = new URLSearchParams(location.search).has("og");
  function setupOg() {
    document.body.classList.add("entered");
    const card = $("#ogCard"), role = tx(P.role).trim();
    card.hidden = false;
    card.replaceChildren(
      el("div", { class: "og-av" }, P.avatar ? el("img", { src: P.avatar, alt: "" }) : firstGrapheme(ownerName()).toUpperCase()),
      el("h2", { class: "og-name", text: ownerName() }),
      el("p", { class: "og-sub", text: (role ? role + " · " : "") + "@" + handleOf() }));
  }

  function boot() {
    if (OG) root.classList.add("og");
    lang = pickLang();
    root.lang = lang;
    document.addEventListener("touchstart", () => {}, { passive: true });   // iOS: ให้ :active (สถานะกด) ทำงานทันที
    addEventListener("keydown", () => root.classList.add("kbd"), true);       // วงโฟกัสของหน้าล็อกแสดงเฉพาะตอนใช้คีย์บอร์ด
    addEventListener("pointerdown", () => root.classList.remove("kbd"), true);
    tabsCtl = setupTabs();
    applyI18n();
    renderContent();
    renderShare();
    setupBackground();
    setupAppearance();
    setupNav();
    setupShare();
    setupShortcuts();
    $("#langBtn").addEventListener("click", () => { setLang(lang === "th" ? "en" : "th", true); toast(t("langSet")); });
    setupClock();
    if (!OG) setupTitleAnimation();

    const saved = store.get("bio.theme");
    applyTheme(saved ? themeName(saved) : themeName(P.theme), false, true);
    reducedListeners.push(() => { if (entered && !OG) startBio(); });   // สลับ reduced motion ระหว่างใช้งาน → เริ่มลูป bio ใหม่ในโหมดที่ถูกต้อง

    if (OG) return setupOg();

    // หน้าล็อก: ทั้งแอปเป็น inert จนกว่าจะแตะ (คีย์บอร์ด/screen reader เข้าไม่ถึง)
    setInert([$("#app")], true);
    splash.addEventListener("click", () => enter(false));   // ไม่ส่ง Event เป็น auto
    beforePaint(() => splash.focus({ preventScroll: true }));   // โฟกัสต้องรู้เลย์เอาต์ → รวมในคิวก่อนวาดเฟรมแรก

    // Preview helpers: add #enter to the URL to skip the lock screen (handy while editing)
    if (location.hash === "#enter") enter(true);
  }

  boot();
})();
