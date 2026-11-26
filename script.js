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

  /* ตัวจับเวลาที่หยุดเองตอนแท็บถูกซ่อน (document.hidden) แล้วเดินต่อเมื่อกลับมา:
     loop = setInterval ที่หยุด/เริ่มใหม่ (onShow = เรียกทันทีตอนกลับมา), later = setTimeout ที่ค้างไว้จนกว่าแท็บจะมองเห็น */
  const loops = [], waiting = [];
  const later = (fn, ms) => setTimeout(() => (document.hidden ? waiting.push(fn) : fn()), ms);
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

  const graphemes = (s) =>
    typeof Intl !== "undefined" && Intl.Segmenter
      ? Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (x) => x.segment)
      : Array.from(s);

  function countUp(node, to, ms = 1200, suffix = "") {
    const fmt = (v) => Math.round(v).toLocaleString() + suffix;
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
    verified: '<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="m7.8 12.4 2.9 2.9 5.6-6" stroke="#fff" stroke-width="2.2"/>',
  };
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
    n.innerHTML = UI[name] || UI.link;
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
    const letter = escXml(graphemes(P.name || "?")[0].toUpperCase());
    const s =
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 140 170'>` +
      `<rect width='140' height='170' fill='#f1ece0'/><rect y='128' width='140' height='42' fill='#6b665b'/>` +
      `<circle cx='70' cy='62' r='30' fill='#2a2722'/><path d='M14 170c0-42 25-62 56-62s56 20 56 62z' fill='#2a2722'/>` +
      `<text x='70' y='160' text-anchor='middle' font-family='Arial Black,Helvetica,Arial,sans-serif' font-size='44' font-weight='900' fill='#f1ece0'>${letter}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }

  // favicon = tiny badge in the current ink colour
  function setFavicon(hex) {
    const letter = escXml(graphemes(P.name || "?")[0].toUpperCase());
    const s =
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'>` +
      `<rect x='12' y='3' width='40' height='58' rx='5' fill='#efe9dc'/><rect x='25' y='8' width='14' height='4' rx='2' fill='#161513'/>` +
      `<rect x='12' y='17' width='40' height='11' fill='${hex}'/>` +
      `<text x='32' y='53' font-size='22' font-family='Arial Black,Helvetica,Arial,sans-serif' font-weight='900' text-anchor='middle' fill='#1c1a17'>${letter}</text></svg>`;
    let link = $('link[rel="icon"]');
    if (!link) { link = el("link", { rel: "icon" }); document.head.append(link); }
    link.href = "data:image/svg+xml," + encodeURIComponent(s);
  }

  function applyTheme(name, persist) {
    name = themeName(name);
    root.dataset.theme = name;
    if (persist) store.set("bio.theme", name);
    $$("#themeList button").forEach((b) => {
      const on = b.dataset.theme === name;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;                           // roving tabindex: Tab เข้า/ออกกลุ่มครั้งเดียว ลูกศรเลื่อนเลือก
    });
    setFavicon(THEMES[name]);
  }

  function setupThemePicker() {
    const box = $(".themes"), toggle = $("#themeToggle"), list = $("#themeList");
    for (const [name, hex] of Object.entries(THEMES)) {
      list.append(el("button", {
        type: "button", role: "radio", "aria-checked": "false", "aria-label": name, title: name,
        "data-theme": name, style: `--sw:${hex}`,
      }));
    }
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
  // บรรทัด bio ที่ใช้ได้ (ตัดบรรทัดว่างทิ้ง)
  const bioLines = () => (Array.isArray(P.bio) ? P.bio : P.bio ? [P.bio] : []).map((x) => String(x).trim()).filter(Boolean);

  function renderProfile() {
    const name = P.name || "your name";
    document.title = name;
    $('meta[property="og:title"]')?.setAttribute("content", name);

    $("#name").textContent = name;
    $("#handle").textContent = "@" + (P.handle || name);
    const uid = String(P.uid ?? 1).padStart(3, "0");
    $("#uid").textContent = uid;
    $("#role").textContent = P.role || "Developer";
    $("#badgeLabel").textContent = P.badgeLabel || "ALL ACCESS";
    $("#stampText").textContent = P.stamp || "STAFF";
    $("#bandYear").textContent = "★ " + new Date().getFullYear();
    $("#strapText").textContent = Array(14).fill(name + " ★").join("  ");
    $("#codeTxt").textContent = (P.handle || name).toUpperCase() + " · " + uid.padStart(6, "0");
    $("#barcode").replaceChildren(...barcodeBars(P.handle || name));
    $("#verified").hidden = !P.verified;
    $("#footName").textContent = name;
    $("#year").textContent = new Date().getFullYear();

    // avatar (alt = ชื่อเจ้าของ; รูปสำรองที่สร้างเองเป็นของตกแต่ง → alt ว่าง)
    const img = $("#avatar");
    const useGenerated = () => { img.alt = ""; img.src = makeAvatar(); };
    if (P.avatar) {
      img.alt = name;
      img.addEventListener("error", useGenerated, { once: true });
      img.src = P.avatar;
    } else useGenerated();

    // bio: แถบพิมพ์ดีดซ่อนจากโปรแกรมอ่านจอ (พิมพ์ทีละตัว) — ให้ข้อความเต็มทุกบรรทัดแทน + ตัวคุมความสูงให้แถบไม่กระโดด
    const lines = bioLines();
    $("#bio").hidden = !lines.length;
    $("#bioSr").textContent = lines.join(" · ");
    $("#bioSizer").replaceChildren(...lines.map((t) => el("span", { text: t })));

    // badges: สติกเกอร์ไม่ใช่ปุ่ม → ไม่เป็น tab stop; ชื่อสำหรับโปรแกรมอ่านจออยู่ที่ role=img
    const badges = $("#badges");
    (P.badges || []).forEach((b) =>
      badges.append(el("li", { class: "tip", "data-tip": b.label }, el("span", { role: "img", "aria-label": b.label || "", text: b.emoji || "" }))));
    badges.hidden = !badges.children.length;

    // meta
    $("#metaLoc span:last-child").textContent = P.location || "";
    $("#metaLoc").hidden = !P.location;
    if (P.pronouns) { $("#metaPro span:last-child").textContent = P.pronouns; $("#metaPro").hidden = false; }

    // socials
    const socials = $("#socials");
    (P.socials || []).forEach((s) => {
      const ic = BRANDS[s.icon];
      const a = el("a", { class: "tip", ...linkAttrs(s.url), "aria-label": s.label, "data-tip": s.label },
        ic ? brandIcon(ic.d) : icon(s.icon === "mail" ? "mail" : "link"));
      socials.append(el("li", {}, a));
    });
    socials.hidden = !socials.children.length;

    // wide links
    const links = $("#links");
    (P.links || []).forEach((l) => {
      links.append(el("a", { class: "link", ...linkAttrs(l.url) },
        el("span", { class: "em", text: l.emoji || "🔗" }),
        el("span", {}, el("b", { text: l.title || "" }), el("small", { text: l.desc || "" })),
        el("span", { class: "arrow ico" }, icon("arrow"))));
    });

    // projects
    const projBox = $("#projects");
    (P.projects || []).forEach((pr) => {
      const tags = el("ul", { class: "p-tags" });
      (pr.tags || []).forEach((t) => tags.append(el("li", { text: t })));
      const meta = el("ul", { class: "p-meta", "aria-label": "GitHub", lang: "en" });
      const a = el("a", { class: "project", ...linkAttrs(pr.url) },
        el("span", { class: "em", text: pr.emoji || "📁" }),
        el("span", {}, el("b", { text: pr.title || "" }), el("small", { text: pr.desc || "" }), tags.children.length ? tags : "", meta),
        el("span", { class: "arrow ico" }, icon("arrow")));
      if (REPO_RE.test(pr.repo || "")) { a.dataset.repo = pr.repo; }
      projBox.append(a);
    });

    // placeholder links ("#") should not jump to the top
    $$('a[href="#"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));

    // about — ส่วนที่ว่างถูกซ่อนทั้งหัวข้อ+รายการ
    const A = P.about || {};
    const stats = (A.stats || []), skills = (A.skills || []), facts = (A.facts || []);
    $("#aboutText").textContent = A.text || "";
    stats.forEach((s) =>
      $("#stats").append(el("div", { class: "stat" }, el("b", { "data-to": s.value, "data-suffix": s.suffix || "", text: "0" + (s.suffix || "") }), el("span", { text: s.label }))));
    $("#stats").hidden = !stats.length;
    skills.forEach((s) => $("#skills").append(el("li", { text: s })));
    $("#skillsSec").hidden = !skills.length;
    facts.forEach((f) =>
      $("#facts").append(el("li", {}, el("span", { class: "em", text: f.emoji || "✨" }), el("span", { text: f.text }))));
    $("#factsSec").hidden = !facts.length;

    // แท็บที่ไม่มีเนื้อหา = ซ่อน (setupTabs เลือกแท็บแรกที่เหลือ; เหลือแท็บเดียว = ซ่อนแถบแท็บ)
    const hasLinks = socials.children.length || links.children.length;
    const hasAbout = !!(A.text || stats.length || skills.length || facts.length || USER_RE.test(String(P.github || "").trim()));
    $("#tab-links").hidden = !hasLinks;
    $("#tab-projects").hidden = !projBox.children.length;
    $("#tab-about").hidden = !hasAbout;

    // music labels
    const M = P.music || {};
    $("#trackTitle").textContent = M.title || "Lo-fi";
    $("#trackArtist").textContent = M.artist || "";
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
  let statsDone = false;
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

  function loadProjectStats() {
    $$("#projects [data-repo]").forEach(async (card) => {
      const d = await ghFetch("repos/" + card.dataset.repo);
      if (!d) return;
      const meta = $(".p-meta", card);
      if (Number.isFinite(d.stargazers_count)) meta.append(pill("star", d.stargazers_count.toLocaleString(), "star"));
      if (typeof d.language === "string" && d.language) meta.append(pill("repo", d.language));
    });
  }

  async function loadGithubUser() {
    const user = String(P.github || "").trim();
    if (!USER_RE.test(user)) return;
    const d = await ghFetch("users/" + user);
    if (!d) return;
    const row = $("#ghRow");
    const item = (ic, ...kids) => el("li", {}, el("span", { class: "ico" }, icon(ic)), ...kids);
    if (Number.isFinite(d.public_repos)) row.append(item("repo", el("b", { text: d.public_repos.toLocaleString() }), el("span", { text: "repos" })));
    if (Number.isFinite(d.followers)) row.append(item("people", el("b", { text: d.followers.toLocaleString() }), el("span", { text: "followers" })));
    const yr = new Date(d.created_at).getFullYear();
    if (Number.isFinite(yr)) row.append(item("cal", el("span", { text: "member since" }), el("b", { text: String(yr) })));
    row.hidden = !row.children.length;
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
    function select(i, focus) {
      cur = i;
      tabs.forEach((t, j) => {
        t.setAttribute("aria-selected", String(j === i));
        t.tabIndex = j === i ? 0 : -1;
        panels[j].hidden = j !== i;
      });
      place();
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
    select(0);
    addEventListener("resize", place);
    document.fonts && document.fonts.ready.then(place);
    return { current: () => panels[cur] };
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
    const full = Array.from("@" + (P.handle || P.name || ""));
    if (full.length < 2) return;
    const frames = [];
    for (let i = 1; i <= full.length; i++) frames.push(full.slice(0, i).join(""));
    for (let i = 0; i < 10; i++) frames.push(full.join(""));
    for (let i = full.length - 1; i >= 1; i--) frames.push(full.slice(0, i).join(""));
    const STEP = 220, rest = () => { document.title = P.name || "your name"; };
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
    const hang = $("#hang"), pend = $("#pendulum"), swing = $("#swing"), card = $("#badge");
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
  const PROGRESSIONS = [[AM9, FM9, CM9, G69], [DM9, G13, CM9, AM9]];
  const PENTA = [72, 74, 76, 79, 81, 84];

  class Synth {
    constructor(o) { this.level = o.volume ?? 0.35; this.beat = o.beat !== false; this.playing = false; this.ctx = null; this.analyser = null; }

    init() {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = (this.ctx = new AC());
      this.master = ctx.createGain(); this.master.gain.value = 0;
      this.bus = ctx.createGain(); this.bus.gain.value = 0.9;
      this.tone = ctx.createBiquadFilter(); this.tone.type = "lowpass"; this.tone.frequency.value = 4200; this.tone.Q.value = 0.3;
      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -20; this.comp.knee.value = 24; this.comp.ratio.value = 3; this.comp.attack.value = 0.01; this.comp.release.value = 0.25;
      this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 128; this.analyser.smoothingTimeConstant = 0.8;
      this.bus.connect(this.tone); this.tone.connect(this.comp);
      this.comp.connect(this.master); this.comp.connect(this.analyser);
      this.master.connect(ctx.destination);

      this.verb = ctx.createConvolver(); this.verb.buffer = this.impulse(2.8, 2.6);
      this.send = ctx.createGain();
      const wet = ctx.createGain(); wet.gain.value = 0.55;
      this.send.connect(this.verb); this.verb.connect(wet); wet.connect(this.bus);

      this.noise = this.noiseBuf(2);
      this.vinyl();

      this.stepDur = 60 / 74 / 2;         // 74 BPM, 8th-note grid
      this.next = ctx.currentTime + 0.15;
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
      const g = ctx.createGain(); g.gain.value = 0.14;
      src.connect(hp); hp.connect(g); g.connect(this.bus); src.start();
    }

    /* route a node to dry bus + reverb send */
    out(node, dry = 1, wet = 0.4) {
      const ctx = this.ctx;
      if (dry) { const d = ctx.createGain(); d.gain.value = dry; node.connect(d); d.connect(this.bus); }
      if (wet) { const w = ctx.createGain(); w.gain.value = wet; node.connect(w); w.connect(this.send); }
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
      const ctx = this.ctx, f = midi(note), g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.11 * vel, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 1.7);
      const end = t + 1.8;
      const a = this.osc("sine", f, t, end), b = this.osc("sine", f * 2, t, end), c = this.osc("triangle", f * 4, t, t + 0.25);
      const gb = ctx.createGain(); gb.gain.value = 0.22; const gc = ctx.createGain(); gc.gain.value = 0.05;
      a.connect(g); b.connect(gb); gb.connect(g); c.connect(gc); gc.connect(g);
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
      const s = n % 8, bar = Math.floor(n / 8);
      const chord = PROGRESSIONS[Math.floor(bar / 8) % 2][Math.floor(bar / 2) % 4];
      const [root, pad, pool] = chord;
      const swung = t + (s % 2 ? this.stepDur * 0.16 : 0);
      const hum = () => rand(-0.008, 0.008);

      if (n % 16 === 0) pad.forEach((note, i) => this.padNote(note, t + i * 0.04, this.stepDur * 16));
      if (s === 0) this.bass(root, t, this.stepDur * 3.4, 1);
      if (s === 5 && Math.random() < 0.5) this.bass(root + (Math.random() < 0.5 ? 0 : 7), swung, this.stepDur * 1.8, 0.7);

      const pp = [0.8, 0.2, 0.55, 0.4, 0.7, 0.25, 0.5, 0.35][s];
      if (Math.random() < pp) {
        let i = Math.floor(rand(0, pool.length));
        if (i === this.lastPluck) i = (i + 1) % pool.length;
        this.lastPluck = i;
        this.pluck(pool[i], swung + hum(), rand(0.5, 1));
      }
      if ((s === 0 || s === 4) && Math.random() < 0.24) {
        this.mel = clamp(this.mel + Math.round(rand(-2, 2)), 0, PENTA.length - 1);
        this.bell(PENTA[this.mel], swung + 0.02);
      }

      if (this.beat) {
        if (s === 0 || (s === 3 && Math.random() < 0.55) || (s === 4 && Math.random() < 0.45)) this.kick(t + hum(), s === 0 ? 1 : 0.7);
        if (s === 2 || s === 6) this.snare(t + hum() + 0.004, rand(0.8, 1));
        this.hat(swung + hum(), [1, 0.45, 0.8, 0.5, 1, 0.45, 0.8, 0.6][s] * rand(0.7, 1));
      }
    }

    schedule() {
      while (this.next < this.ctx.currentTime + 0.35) { this.step(this.n++, this.next); this.next += this.stepDur; }
    }

    gain() { return 1.6 * Math.pow(this.level, 0.7); }
    fade(to) { this.master.gain.setTargetAtTime(to, this.ctx.currentTime, 0.08); }

    async start() {
      if (!this.ctx) this.init();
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
    constructor(src, vol) {
      // preload none: ไม่ยิงโหลดไฟล์ (และไม่ 404) จนกว่าจะกดเล่น; ถ้าไฟล์เสีย/หาไม่เจอ → failed = true แล้ว player สลับไปใช้ Synth
      this.el = new Audio(); this.el.loop = true; this.el.preload = "none"; this.el.volume = clamp(vol ?? 0.35, 0, 1);
      this.el.src = src;
      this.playing = false; this.analyser = null; this.wired = false; this.failed = false;
      this.el.addEventListener("error", () => { this.failed = true; });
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
     Player UI
     --------------------------------------------------------- */
  const player = (() => {
    const M = P.music || {};
    const box = $("#player"), btn = $("#playBtn"), vol = $("#vol"), volIcon = $("#volIcon");
    const vu = $("#vu"), vctx = vu.getContext("2d");
    let engine = M.src ? new FileTrack(M.src, M.volume) : new Synth(M);
    let lastVol = M.volume ?? 0.35, bins = null, needle = 0.05, needleV = 0, vuRaf = 0, vuShown = true;
    const vw = 60, vh = 34;

    function sizeVU() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      vu.width = vw * dpr; vu.height = vh * dpr;
      vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wakeVU();
    }
    function paint() {
      btn.replaceChildren(icon(engine.playing ? "pause" : "play"));
      btn.setAttribute("aria-label", engine.playing ? "Pause" : "Play");
      box.classList.toggle("playing", !!engine.playing);
      wakeVU();
    }
    // ไฟล์เพลงใช้ไม่ได้ (หาไม่เจอ / ถอดรหัสไม่ได้) → แจ้งเป็นภาษาไทยแล้วใช้เพลงที่สร้างสดแทน
    async function useSynth() {
      engine = new Synth({ ...M, volume: +vol.value });
      bins = null;
      toast("ไม่พบไฟล์เพลง — เปลี่ยนไปเล่นเพลง lo-fi ที่สร้างสดแทน");
      await engine.start();
    }
    async function toggle() {
      try {
        if (engine.playing) engine.pause(); else await engine.start();
      } catch (e) {
        if (engine.failed) { try { await useSynth(); } catch (e2) { console.warn("Audio could not start:", e2); } }
        else console.warn("Audio could not start:", e);
      }
      paint();
    }
    function setVol(v) {
      vol.value = v;
      vol.style.setProperty("--v", v * 100 + "%");
      vol.setAttribute("aria-valuetext", Math.round(v * 100) + "%");
      volIcon.replaceChildren(icon(v === 0 ? "mute" : "volume"));
      volIcon.setAttribute("aria-label", v === 0 ? "Unmute" : "Mute");
      engine.setVolume(v);
    }
    btn.addEventListener("click", toggle);
    vol.addEventListener("input", () => { if (+vol.value > 0) lastVol = +vol.value; setVol(+vol.value); });
    volIcon.addEventListener("click", () => setVol(+vol.value > 0 ? 0 : lastVol || 0.35));
    setVol(M.volume ?? 0.35);
    paint();

    /* The needle only animates while there is something to move: playing, or still settling
       to rest after pause. Then the rAF loop stops (also while the tab is hidden / VU not shown). */
    function wakeVU() {
      vuShown = vu.offsetParent !== null;
      if (!vuRaf && vuShown && !document.hidden) vuRaf = requestAnimationFrame(drawVU);
    }
    document.addEventListener("visibilitychange", wakeVU);

    function drawVU(now) {
      vuRaf = 0;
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
    return { toggle, toggleMute, sizeVU, wakeVU };
  })();

  /* ---------------------------------------------------------
     Share button + toast, keyboard shortcuts
     --------------------------------------------------------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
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
        try { await navigator.share({ title: P.name || "", url: location.href }); return; }
        catch (e) { if (e && e.name === "AbortError") return; /* otherwise fall back to copy */ }
      }
      toast((await copyText(location.href)) ? "คัดลอกลิงก์แล้ว ✓" : "คัดลอกไม่สำเร็จ");
    });
  }

  // คีย์ลัดตัวอักษรเดียว (M / K) ปิดได้ด้วย shortcuts: false ใน config.js (WCAG 2.1.4)
  function setupShortcuts() {
    if (P.shortcuts === false) return;
    addEventListener("keydown", (e) => {
      if (!entered || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const t = e.target;
      if (t && t.closest && t.closest("textarea, select, [contenteditable]:not([contenteditable=false])")) return;
      if (t && t.tagName === "INPUT" && t.type !== "range") return;
      const k = e.key.toLowerCase();
      if (k === "m") { e.preventDefault(); player.toggleMute(); }
      else if (k === "k") { e.preventDefault(); player.toggle(); }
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
    const verbs = { 0: "Playing", 1: "Streaming", 2: "Listening to", 3: "Watching", 5: "Competing in" };
    const STATUS = { online: "online", idle: "idle", dnd: "do not disturb", offline: "offline" };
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
    const clock = (ms) => {
      const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
      return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0");
    };
    const validSpotify = (sp) => !!(sp && sp.timestamps && Number.isFinite(sp.timestamps.start) && Number.isFinite(sp.timestamps.end) && sp.timestamps.end > sp.timestamps.start);
    const block = (label, title, l1, l2, art, bar) => {
      const img = el("img", { class: "pr-art", alt: "", loading: "lazy" });
      if (art) { img.src = art; img.addEventListener("error", () => img.removeAttribute("src")); }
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
      const statusText = custom ? ((custom.emoji && !custom.emoji.id ? custom.emoji.name + " " : "") + (custom.state || "")).trim() : { online: "Online", idle: "Idle", dnd: "Do not disturb", offline: "Offline" }[status];
      const dotAttrs = { class: "status", role: "img", "aria-label": "Discord: " + STATUS[status], "data-state": status };

      box.replaceChildren(
        el("div", { class: "pr-head" },
          el("div", { class: "pr-av" }, el("img", { src: avatarUrl(u), alt: "" }), el("span", dotAttrs)),
          el("div", { class: "pr-who" }, el("b", { text: u.global_name || u.display_name || u.username || "Discord" }), el("span", { text: statusText })),
          el("span", { class: "pr-logo", role: "img", "aria-label": "Discord" }, brandIcon((BRANDS.discord || {}).d || ""))));

      if (d.listening_to_spotify && validSpotify(d.spotify)) {
        const sp = d.spotify;
        box.append(block("Listening to Spotify", sp.song || "", sp.artist || "", "0:00", safeImg(sp.album_art_url), true));
        box.lastChild.dataset.kind = "spotify";
      }
      const game = acts.find(isGame);
      if (game) {
        const b = block((verbs[game.type] || "Playing") + " " + (game.name || ""), game.details || game.name || "", game.state || "", game.timestamps && game.timestamps.start ? "0:00" : "", assetUrl(game), false);
        b.dataset.kind = "game";
        box.append(b);
      }
      box.hidden = false;
      // จุดสถานะบนบัตร: ซ่อนไว้จนกว่าจะมีข้อมูลจริง (ไม่โชว์ "online" ลอยๆ)
      const dot = $("#status");
      if (dot) {
        dot.dataset.state = status; dot.setAttribute("role", "img"); dot.setAttribute("aria-label", "Discord: " + STATUS[status]); dot.hidden = false;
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
        if (last) last.textContent = clock(now - act.timestamps.start) + " elapsed";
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
  const behindSplash = () => [$("#stage"), $(".themes")].filter(Boolean);
  const setInert = (on) => behindSplash().forEach((n) => (on ? n.setAttribute("inert", "") : n.removeAttribute("inert")));

  function startBio() {
    const lines = bioLines();
    if (lines.length) labelLoop($("#typed"), lines);          // ไม่มี bio = ไม่เริ่มตัวจับเวลาเลย
  }

  async function enter() {
    if (entered) return;
    entered = true;
    setInert(false);
    splashWrap.classList.add("gone");
    setTimeout(() => { splashWrap.hidden = true; }, 900);       // หลังเฟดจบ: display:none (หยุด animation วนของ splash)
    document.body.classList.add("entered");
    $("#stage").focus({ preventScroll: true });                 // โฟกัสไม่หลุดหาย (ปุ่ม splash หายไปแล้ว) — Tab ถัดไปเริ่มจากต้นเนื้อหา
    const playPromise = (P.music && P.music.autoplay === false) ? null : player.toggle(); // inside the click = allowed by autoplay policy
    setTimeout(() => badge.kick(110), 650);                    // the pass drops in and swings
    setTimeout(startBio, 1100);
    setTimeout(showViews, 700);
    if (tabsCtl && tabsCtl.current().id === "panel-about") animateStats();
    presence && presence.start();
    loadProjectStats();
    loadGithubUser();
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
      el("p", { class: "og-handle mono", text: "@" + (P.handle || P.name || "") }),
      el("h2", { class: "og-name", text: P.name || "your name" }),
      el("p", { class: "og-role", text: P.role || "Developer" })));
  }

  function boot() {
    if (OG) root.classList.add("og");
    renderProfile();
    setupBackground();
    setupThemePicker();
    tabsCtl = setupTabs();
    setupShare();
    setupShortcuts();
    setupClock();
    showViews = setupViews($("#views"));
    if (!OG) setupTitleAnimation();

    const saved = store.get("bio.theme");
    applyTheme(saved ? themeName(saved) : themeName(P.theme));

    fitName();
    document.fonts && document.fonts.ready.then(fitName);
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", fitName);
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { fitName(); player.sizeVU(); }, 120); });
    reducedListeners.push(() => { if (entered && !OG) startBio(); });   // สลับ reduced motion ระหว่างใช้งาน → เริ่มลูป bio ใหม่ในโหมดที่ถูกต้อง

    if (OG) return setupOg();

    // splash
    setInert(true);
    const word = $("#splashTyped");
    const line = "tap to pick up your pass";
    if (reduced) word.textContent = line;
    else setTimeout(() => typeOnce(word, line, 70), 350);
    splash.addEventListener("click", enter);
    splash.focus({ preventScroll: true });

    // Preview helpers: add #enter to the URL to skip the splash (handy while editing)
    if (location.hash === "#enter") enter();
  }

  boot();
})();
