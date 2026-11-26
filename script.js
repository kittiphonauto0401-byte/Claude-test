/* ==========================================================
   Bio page engine — reads everything from config.js
   Sections: helpers · icons · render · effects · audio · discord · boot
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
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const root = document.documentElement;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches && matchMedia("(hover: hover)").matches;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };

  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "html") n.innerHTML = v;
      else if (k === "style") n.style.cssText = v;
      else n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids);
    return n;
  }

  const rgbArr = (name) => getComputedStyle(root).getPropertyValue(name).trim().split(/\s+/).map(Number);
  const rgbStr = (name) => rgbArr(name).join(",");
  const luminance = (hex) => {
    const n = parseInt(hex, 16);
    return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  };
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
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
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
  const svg = (name) =>
    `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${UI[name] || UI.link}</svg>`;
  $$("[data-icon]").forEach((n) => (n.innerHTML = svg(n.dataset.icon)));

  /* ---------------------------------------------------------
     Themes
     --------------------------------------------------------- */
  const THEMES = {
    violet: ["#8b5cf6", "#f472b6"],
    ocean: ["#38bdf8", "#6366f1"],
    rose: ["#fb7185", "#fbbf24"],
    emerald: ["#34d399", "#a3e635"],
    sunset: ["#f97316", "#ec4899"],
  };

  let avatarIsGenerated = false;

  function makeAvatar() {
    const [a, b] = [rgbStr("--a-rgb"), rgbStr("--b-rgb")];
    const letter = escXml(graphemes(P.name || "?")[0].toUpperCase());
    const s =
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><defs>` +
      `<linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='rgb(${a})'/><stop offset='1' stop-color='rgb(${b})'/></linearGradient>` +
      `<radialGradient id='h' cx='.28' cy='.2' r='.9'><stop offset='0' stop-color='#fff' stop-opacity='.4'/><stop offset='1' stop-color='#fff' stop-opacity='0'/></radialGradient></defs>` +
      `<rect width='200' height='200' fill='url(#g)'/><circle cx='160' cy='170' r='70' fill='#000' opacity='.18'/><circle cx='30' cy='20' r='60' fill='#fff' opacity='.12'/>` +
      `<rect width='200' height='200' fill='url(#h)'/>` +
      `<text x='100' y='134' text-anchor='middle' font-family='Helvetica,Arial,sans-serif' font-size='104' font-weight='700' fill='#fff'>${letter}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  }

  function setFavicon() {
    const [a, b] = [rgbStr("--a-rgb"), rgbStr("--b-rgb")];
    const letter = escXml(graphemes(P.name || "?")[0].toUpperCase());
    const s =
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
      `<stop offset='0' stop-color='rgb(${a})'/><stop offset='1' stop-color='rgb(${b})'/></linearGradient></defs>` +
      `<circle cx='32' cy='32' r='32' fill='url(#g)'/><text x='32' y='44' font-size='34' font-family='Helvetica,Arial,sans-serif' font-weight='700' text-anchor='middle' fill='#fff'>${letter}</text></svg>`;
    let link = $('link[rel="icon"]');
    if (!link) { link = el("link", { rel: "icon" }); document.head.append(link); }
    link.href = "data:image/svg+xml," + encodeURIComponent(s);
  }

  const col = { a: "139,92,246", b: "34,211,238", c: "244,114,182" };

  function applyTheme(name, persist) {
    if (!THEMES[name]) name = "violet";
    root.dataset.theme = name;
    if (persist) store.set("bio.theme", name);
    col.a = rgbStr("--a-rgb"); col.b = rgbStr("--b-rgb"); col.c = rgbStr("--c-rgb");
    $$("#themeList button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.theme === name)));
    net.colors();
    fx.colors();
    setFavicon();
    if (avatarIsGenerated) $("#avatar").src = makeAvatar();
  }

  function setupThemePicker() {
    const box = $(".themes"), toggle = $("#themeToggle"), list = $("#themeList");
    for (const [name, [c1, c2]] of Object.entries(THEMES)) {
      list.append(el("button", {
        type: "button", role: "radio", "aria-checked": "false", "aria-label": name, title: name,
        "data-theme": name, style: `--t1:${c1};--t2:${c2}`,
      }));
    }
    list.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-theme]");
      if (b) applyTheme(b.dataset.theme, true);
    });
    const setOpen = (open) => { box.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open)); };
    toggle.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!box.classList.contains("open")); });
    document.addEventListener("click", (e) => { if (!box.contains(e.target)) setOpen(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  }

  /* ---------------------------------------------------------
     Typewriter
     --------------------------------------------------------- */
  function typeOnce(node, text, speed = 70, done) {
    const g = graphemes(text);
    let i = 0;
    (function step() {
      node.textContent = g.slice(0, ++i).join("");
      if (i < g.length) setTimeout(step, speed + rand(-20, 25));
      else done && done();
    })();
  }

  function typeLoop(node, lines, o = {}) {
    const L = lines.map(graphemes);
    let i = 0, n = 0, del = false;
    (function tick() {
      const cur = L[i];
      if (!del) {
        n++;
        node.textContent = cur.slice(0, n).join("");
        if (n >= cur.length) { del = true; return setTimeout(tick, o.hold ?? 1800); }
        return setTimeout(tick, (o.speed ?? 75) + rand(-20, 30));
      }
      n--;
      node.textContent = cur.slice(0, n).join("");
      if (n <= 0) { del = false; i = (i + 1) % L.length; return setTimeout(tick, o.pause ?? 380); }
      setTimeout(tick, o.back ?? 32);
    })();
  }

  /* ---------------------------------------------------------
     Render profile from config
     --------------------------------------------------------- */
  function renderProfile() {
    const name = P.name || "your name";
    document.title = name;
    $('meta[property="og:title"]')?.setAttribute("content", name);

    $("#name").textContent = name;
    $("#handle").textContent = "@" + (P.handle || name);
    $("#uid").textContent = "#" + String(P.uid ?? 1).padStart(3, "0");
    $("#verified").hidden = !P.verified;
    $("#footName").textContent = name;
    $("#year").textContent = new Date().getFullYear();

    // avatar
    const img = $("#avatar");
    const useGenerated = () => { avatarIsGenerated = true; img.src = makeAvatar(); };
    if (P.avatar) {
      img.addEventListener("error", useGenerated, { once: true });
      img.src = P.avatar;
    } else useGenerated();

    // sparkles around the name
    const wrap = $(".name-wrap");
    [["-14px", "8%", 1.1, 3.4, 0], ["46%", "-12px", 0.8, 4.2, 1.2], ["102%", "26%", 1, 3.8, 2.1], ["16%", "92%", 0.75, 4.6, 0.6], ["78%", "96%", 0.9, 3.6, 1.7]]
      .forEach(([x, y, s, d, dl]) => wrap.append(el("i", { class: "spark", "aria-hidden": "true", style: `--x:${x};--y:${y};--s:${s};--d:${d}s;--dl:${dl}s` })));

    // badges
    const badges = $("#badges");
    (P.badges || []).forEach((b) =>
      badges.append(el("li", { class: "tip", tabindex: "0", "data-tip": b.label, "aria-label": b.label, text: b.emoji })));
    badges.hidden = !badges.children.length;

    // meta
    $("#metaLoc span:last-child").textContent = P.location || "";
    $("#metaLoc").hidden = !P.location;
    if (P.pronouns) { $("#metaPro span:last-child").textContent = P.pronouns; $("#metaPro").hidden = false; }

    // socials
    const socials = $("#socials");
    (P.socials || []).forEach((s) => {
      const ic = BRANDS[s.icon];
      const a = el("a", {
        class: "tip", href: s.url || "#", "aria-label": s.label, "data-tip": s.label,
        html: ic ? `<svg class="brand" viewBox="0 0 24 24" aria-hidden="true"><path d="${ic.d}"/></svg>` : svg(s.icon === "mail" ? "mail" : "link"),
      });
      if (/^https?:/i.test(s.url || "")) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      if (ic && luminance(ic.hex) > 0.28) a.style.setProperty("--brand", "#" + ic.hex);
      socials.append(el("li", {}, a));
    });
    socials.hidden = !socials.children.length;

    // wide links
    const links = $("#links");
    (P.links || []).forEach((l) => {
      const a = el("a", { class: "link", href: l.url || "#" },
        el("span", { class: "em", text: l.emoji || "🔗" }),
        el("span", {}, el("b", { text: l.title || "" }), el("small", { text: l.desc || "" })),
        el("span", { class: "arrow ico", html: svg("arrow") }));
      if (/^https?:/i.test(l.url || "")) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      links.append(a);
    });

    // projects
    const projBox = $("#projects");
    (P.projects || []).forEach((pr) => {
      const tags = el("ul", { class: "p-tags" });
      (pr.tags || []).forEach((t) => tags.append(el("li", { text: t })));
      const meta = el("ul", { class: "p-meta", "aria-label": "GitHub" });
      const a = el("a", { class: "link project", href: pr.url || "#" },
        el("span", { class: "em", text: pr.emoji || "📁" }),
        el("span", {}, el("b", { text: pr.title || "" }), el("small", { text: pr.desc || "" }), tags.children.length ? tags : "", meta),
        el("span", { class: "arrow ico", html: svg("arrow") }));
      if (/^https?:/i.test(pr.url || "")) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      if (REPO_RE.test(pr.repo || "")) { a.dataset.repo = pr.repo; }
      projBox.append(a);
    });
    $("#tab-projects").hidden = !projBox.children.length;
    $("#panel-projects").hidden = true;

    // placeholder links ("#") should not jump to the top
    $$('a[href="#"]').forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));

    // about
    const A = P.about || {};
    $("#aboutText").textContent = A.text || "";
    (A.stats || []).forEach((s) =>
      $("#stats").append(el("div", { class: "stat" }, el("b", { "data-to": s.value, "data-suffix": s.suffix || "", text: "0" + (s.suffix || "") }), el("span", { text: s.label }))));
    $("#stats").hidden = !(A.stats || []).length;
    (A.skills || []).forEach((s) => $("#skills").append(el("li", { text: s })));
    (A.facts || []).forEach((f) =>
      $("#facts").append(el("li", {}, el("span", { class: "em", text: f.emoji || "✨" }), el("span", { text: f.text }))));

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
    if (statsDone) return;
    statsDone = true;
    $$(".stat b").forEach((b) => countUp(b, +b.dataset.to, 1200, b.dataset.suffix));
  }

  /* ---------------------------------------------------------
     GitHub API (cached in sessionStorage for 10 min, fails silently)
     --------------------------------------------------------- */
  const GH_TTL = 10 * 60 * 1000;

  async function ghFetch(path) {
    const key = "bio.gh:" + path;
    try {
      const hit = JSON.parse(sessionStorage.getItem(key) || "null");
      if (hit && Date.now() - hit.t < GH_TTL) return hit.d;
    } catch { /* storage blocked or corrupt */ }
    try {
      const r = await fetch("https://api.github.com/" + path, { headers: { Accept: "application/vnd.github+json" } });
      if (!r.ok) return null;
      const d = await r.json();
      if (!d || typeof d !== "object") return null;
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch { /* ignore */ }
      return d;
    } catch { return null; }
  }

  const pill = (icon, text, cls) => el("li", { class: cls || "" }, el("span", { class: "ico", html: svg(icon) }), el("span", { text }));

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
    if (Number.isFinite(d.public_repos)) row.append(el("li", {}, el("span", { class: "ico", html: svg("repo") }), el("b", { text: d.public_repos.toLocaleString() }), el("span", { text: "repos" })));
    if (Number.isFinite(d.followers)) row.append(el("li", {}, el("span", { class: "ico", html: svg("people") }), el("b", { text: d.followers.toLocaleString() }), el("span", { text: "followers" })));
    const yr = new Date(d.created_at).getFullYear();
    if (Number.isFinite(yr)) row.append(el("li", {}, el("span", { class: "ico", html: svg("cal") }), el("span", { text: "member since" }), el("b", { text: String(yr) })));
    row.hidden = !row.children.length;
  }

  function setupTabs() {
    const bar = $("#tabs");
    const tabs = $$('[role="tab"]', bar).filter((t) => !t.hidden);
    bar.style.setProperty("--tabs", tabs.length);
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    function select(i, focus) {
      tabs.forEach((t, j) => {
        t.setAttribute("aria-selected", String(j === i));
        t.tabIndex = j === i ? 0 : -1;
        panels[j].hidden = j !== i;
      });
      bar.style.setProperty("--tab", i);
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
      out.innerHTML = `${g("hour")}<i class="colon">:</i>${g("minute")} <span style="opacity:.55">${escXml(g("timeZoneName"))}</span>`;
    };
    draw();
    setInterval(draw, 1000);
  }

  function setupViews(node) {
    const base = P.views?.base ?? 0;
    let n = +store.get("bio.views") || 0;
    try {
      if (!sessionStorage.getItem("bio.counted")) { n++; store.set("bio.views", n); sessionStorage.setItem("bio.counted", "1"); }
    } catch { n = Math.max(n, 1); }
    return () => countUp(node, base + Math.max(n, 1), 1400);
  }

  function setupTitleAnimation() {
    if (!P.titleAnimation || reduced) return;
    const full = Array.from("@" + (P.handle || P.name || ""));
    if (full.length < 2) return;
    const frames = [];
    for (let i = 1; i <= full.length; i++) frames.push(full.slice(0, i).join(""));
    for (let i = 0; i < 10; i++) frames.push(full.join(""));
    for (let i = full.length - 1; i >= 1; i--) frames.push(full.slice(0, i).join(""));
    let k = 0;
    setInterval(() => { document.title = frames[k++ % frames.length] + "​"; }, 170);
  }

  /* ---------------------------------------------------------
     Shared pointer state
     --------------------------------------------------------- */
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, active: false, moved: false, dirty: false };

  /* ---------------------------------------------------------
     Background: particle network
     --------------------------------------------------------- */
  const net = (() => {
    const cv = $("#net"), ctx = cv.getContext("2d");
    let w = 0, h = 0, pts = [], ca = [139, 92, 246], cb = [34, 211, 238];
    const colors = () => { ca = rgbArr("--a-rgb"); cb = rgbArr("--b-rgb"); if (reduced) draw(0); };

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(clamp((w * h) / 15000, 34, 110));
      pts = Array.from({ length: n }, () => ({ x: rand(0, w), y: rand(0, h), vx: rand(-0.3, 0.3), vy: rand(-0.3, 0.3), r: rand(0.7, 2), ph: rand(0, 6.28) }));
      if (reduced) draw(0);
    }

    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      const R = w < 640 ? 90 : 125, R2 = R * R;
      for (const p of pts) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.ph += 0.02 * dt;
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
        if (mouse.active) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 150 && d > 0.1) { const f = (150 - d) * 0.012 * dt; p.x += (dx / d) * f; p.y += (dy / d) * f; }
        }
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            ctx.strokeStyle = `rgba(${ca[0]},${ca[1]},${ca[2]},${((1 - Math.sqrt(d2) / R) * 0.3).toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        if (mouse.active) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 170) {
            ctx.strokeStyle = `rgba(${cb[0]},${cb[1]},${cb[2]},${((1 - d / 170) * 0.5).toFixed(3)})`;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        ctx.fillStyle = `rgba(${cb[0]},${cb[1]},${cb[2]},${(0.5 + Math.sin(p.ph) * 0.3).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
    }
    return { resize, draw, colors };
  })();

  /* ---------------------------------------------------------
     FX layer: click bursts + soft cursor trail
     --------------------------------------------------------- */
  const fx = (() => {
    const cv = $("#fx"), ctx = cv.getContext("2d");
    let w = 0, h = 0, pal = ["139,92,246", "34,211,238", "244,114,182", "255,255,255"];
    const ps = [];
    const colors = () => { pal = [rgbStr("--a-rgb"), rgbStr("--b-rgb"), rgbStr("--c-rgb"), "255,255,255"]; };

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth; h = innerHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function burst(x, y) {
      if (reduced) return;
      ps.push({ kind: "ring", x, y, life: 0, max: 30, c: pal[1] });
      for (let i = 0; i < 18; i++) {
        const a = rand(0, 6.2832), s = rand(1.5, 5.5);
        ps.push({ kind: "dot", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, g: 0.07, s: rand(1.6, 3.6), a: 1, life: 0, max: rand(34, 64), c: pick(pal) });
      }
    }
    function trail(x, y) {
      if (reduced) return;
      ps.push({ kind: "dot", x: x + rand(-3, 3), y: y + rand(-3, 3), vx: rand(-0.25, 0.25), vy: rand(-0.1, 0.4), g: 0.01, s: rand(1.2, 2.6), a: 0.6, life: 0, max: rand(20, 34), c: pick(pal) });
    }
    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      if (!ps.length) return;
      ctx.globalCompositeOperation = "lighter";
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.life += dt;
        if (p.life >= p.max) { ps.splice(i, 1); continue; }
        const k = p.life / p.max;
        if (p.kind === "ring") {
          ctx.strokeStyle = `rgba(${p.c},${((1 - k) * 0.7).toFixed(3)})`;
          ctx.lineWidth = 2 * (1 - k) + 0.5;
          ctx.beginPath(); ctx.arc(p.x, p.y, 6 + k * 54, 0, 6.2832); ctx.stroke();
          continue;
        }
        p.vx *= Math.pow(0.96, dt); p.vy = p.vy * Math.pow(0.96, dt) + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = (1 - k) * p.a, r = p.s * (1 - k * 0.55);
        ctx.fillStyle = `rgba(${p.c},${(a * 0.22).toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.6, 0, 6.2832); ctx.fill();
        ctx.fillStyle = `rgba(${p.c},${a.toFixed(3)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }
    return { resize, draw, burst, trail, colors };
  })();

  /* ---------------------------------------------------------
     Custom cursor + 3D tilt + glare
     --------------------------------------------------------- */
  const cursor = (() => {
    if (!fine) return null;
    const c = $("#cursor"), dot = $(".dot", c), ring = $(".ring", c);
    let rx = -100, ry = -100;
    const hoverSel = "a,button,input,label,[role=tab],.badges li";
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      c.classList.add("on");
      c.classList.toggle("hover", !!(e.target.closest && e.target.closest(hoverSel)));
    }, { passive: true });
    root.addEventListener("mouseleave", () => c.classList.remove("on"));
    addEventListener("pointerdown", () => c.classList.add("down"));
    addEventListener("pointerup", () => c.classList.remove("down"));
    root.classList.add("has-cursor");
    return {
      frame() {
        rx = lerp(rx, mouse.x, reduced ? 1 : 0.2); ry = lerp(ry, mouse.y, reduced ? 1 : 0.2);
        dot.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
        ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
      },
    };
  })();

  const tilt = (() => {
    const t = $("#tilt"), card = $("#card");
    let rx = 0, ry = 0, last = { x: 0, y: 0 };
    return {
      frame() {
        if (!fine || reduced || !mouse.moved) return;
        const tx = (mouse.y / innerHeight - 0.5) * -8, ty = (mouse.x / innerWidth - 0.5) * 11;
        rx = lerp(rx, tx, 0.07); ry = lerp(ry, ty, 0.07);
        if (Math.abs(rx - last.x) > 0.001 || Math.abs(ry - last.y) > 0.001) {
          last = { x: rx, y: ry };
          t.style.transform = `perspective(1200px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
        }
        if (mouse.dirty) {
          mouse.dirty = false;
          const r = card.getBoundingClientRect();
          const inside = mouse.x >= r.left && mouse.x <= r.right && mouse.y >= r.top && mouse.y <= r.bottom;
          card.style.setProperty("--g", inside ? 1 : 0);
          card.style.setProperty("--mx", ((mouse.x - r.left) / r.width * 100).toFixed(1) + "%");
          card.style.setProperty("--my", ((mouse.y - r.top) / r.height * 100).toFixed(1) + "%");
        }
      },
    };
  })();

  let trailDist = 0, tx0 = 0, ty0 = 0;
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; mouse.moved = true; mouse.dirty = true;
    if (fine && e.pointerType !== "touch") {
      trailDist += Math.hypot(e.clientX - tx0, e.clientY - ty0);
      tx0 = e.clientX; ty0 = e.clientY;
      if (trailDist > 26) { trailDist = 0; fx.trail(e.clientX, e.clientY); }
    }
  }, { passive: true });
  root.addEventListener("mouseleave", () => { mouse.active = false; $("#card").style.setProperty("--g", 0); });
  addEventListener("pointerdown", (e) => fx.burst(e.clientX, e.clientY));
  addEventListener("touchend", () => { mouse.active = false; }, { passive: true });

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
      this.sus = setTimeout(() => { if (!this.playing) this.ctx.suspend(); }, 350);
    }
    setVolume(v) { this.level = v; if (this.playing) this.fade(this.gain()); }
  }

  class FileTrack {
    constructor(src, vol) {
      this.el = new Audio(src); this.el.loop = true; this.el.preload = "auto"; this.el.volume = clamp(vol ?? 0.35, 0, 1);
      this.playing = false; this.analyser = null; this.wired = false;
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
      await this.el.play();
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
    const viz = $("#viz"), vctx = viz.getContext("2d");
    const engine = M.src ? new FileTrack(M.src, M.volume) : new Synth(M);
    let lastVol = M.volume ?? 0.35, vw = 56, vh = 26, bins = null;

    function sizeViz() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      viz.width = vw * dpr; viz.height = vh * dpr;
      vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function paint() {
      btn.innerHTML = svg(engine.playing ? "pause" : "play");
      btn.setAttribute("aria-label", engine.playing ? "Pause" : "Play");
      box.classList.toggle("playing", !!engine.playing);
    }
    async function toggle() {
      try {
        if (engine.playing) engine.pause(); else await engine.start();
      } catch (e) { console.warn("Audio could not start:", e); }
      paint();
    }
    function setVol(v) {
      vol.value = v;
      vol.style.setProperty("--v", v * 100 + "%");
      volIcon.innerHTML = svg(v === 0 ? "mute" : "volume");
      engine.setVolume(v);
    }
    btn.addEventListener("click", toggle);
    vol.addEventListener("input", () => { if (+vol.value > 0) lastVol = +vol.value; setVol(+vol.value); });
    volIcon.addEventListener("click", () => setVol(+vol.value > 0 ? 0 : lastVol || 0.35));
    setVol(M.volume ?? 0.35);
    paint();
    sizeViz();

    function drawViz(now) {
      vctx.clearRect(0, 0, vw, vh);
      const N = 8, gap = 3, bw = (vw - gap * (N - 1)) / N;
      const map = [1, 2, 3, 4, 6, 8, 11, 15];
      let live = false;
      if (engine.playing && engine.analyser) {
        bins = bins || new Uint8Array(engine.analyser.frequencyBinCount);
        engine.analyser.getByteFrequencyData(bins);
        live = true;
      }
      const grad = vctx.createLinearGradient(0, vh, 0, 0);
      grad.addColorStop(0, `rgb(${col.a})`); grad.addColorStop(1, `rgb(${col.b})`);
      vctx.fillStyle = grad;
      for (let i = 0; i < N; i++) {
        let k;
        if (live) k = clamp(Math.pow(bins[map[i]] / 255, 1.25) * 1.5, 0, 1);
        else if (engine.playing) k = 0.25 + 0.55 * Math.abs(Math.sin(now / 210 + i * 1.3));
        else k = 0.08 + 0.04 * Math.sin(now / 700 + i);
        const hh = Math.max(3, k * vh);
        const x = i * (bw + gap), y = vh - hh, r = Math.min(bw / 2, 2);
        vctx.beginPath(); vctx.roundRect ? vctx.roundRect(x, y, bw, hh, r) : vctx.rect(x, y, bw, hh); vctx.fill();
      }
    }
    const toggleMute = () => volIcon.click();
    return { toggle, toggleMute, drawViz, sizeViz, engine };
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

  function setupShortcuts() {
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
    let data = null;

    const safeImg = (u) => (typeof u === "string" && /^https:\/\/(cdn\.discordapp\.com|media\.discordapp\.net|i\.scdn\.co)\//.test(u) ? u : "");
    const verbs = { 0: "Playing", 1: "Streaming", 2: "Listening to", 3: "Watching", 5: "Competing in" };

    function avatarUrl(u) {
      if (demo) return $("#avatar").src;
      if (u.avatar) return `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.${u.avatar.startsWith("a_") ? "gif" : "png"}?size=128`;
      let idx = 0; try { idx = Number((BigInt(u.id) >> 22n) % 6n); } catch { /* ignore */ }
      return `https://cdn.discordapp.com/embed/avatars/${idx}.png`;
    }
    function assetUrl(a) {
      const li = a.assets && a.assets.large_image;
      if (!li) return "";
      if (li.startsWith("mp:external/")) return safeImg("https://media.discordapp.net/external/" + li.slice(12));
      if (li.startsWith("mp:")) return safeImg("https://media.discordapp.net/" + li.slice(3));
      return safeImg(`https://cdn.discordapp.com/app-assets/${a.application_id}/${li}.png`);
    }
    const clock = (ms) => {
      const s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
      return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0");
    };
    const block = (label, title, l1, l2, art, bar) => {
      const img = el("img", { class: "pr-art", alt: "", loading: "lazy" });
      if (art) { img.src = art; img.addEventListener("error", () => img.removeAttribute("src")); }
      return el("div", { class: "pr-act" }, img,
        el("div", { class: "pr-txt" },
          el("small", { text: label }),
          el("b", { text: title }),
          l1 ? el("span", { text: l1 }) : "",
          l2 ? (bar ? el("span", { "data-live": "" , text: l2 }) : el("span", { text: l2 })) : "",
          bar ? el("div", { class: "pr-bar" }, el("i")) : ""));
    };

    function render() {
      const d = data;
      const u = d.discord_user || {};
      const status = ["online", "idle", "dnd"].includes(d.discord_status) ? d.discord_status : "offline";
      const acts = d.activities || [];
      const custom = acts.find((a) => a.type === 4);
      const statusText = custom ? ((custom.emoji && !custom.emoji.id ? custom.emoji.name + " " : "") + (custom.state || "")).trim() : { online: "Online", idle: "Idle", dnd: "Do not disturb", offline: "Offline" }[status];

      box.replaceChildren(
        el("div", { class: "pr-head" },
          el("div", { class: "pr-av" }, el("img", { src: avatarUrl(u), alt: "" }), el("span", { class: "status", "data-state": status })),
          el("div", { class: "pr-who" }, el("b", { text: u.global_name || u.display_name || u.username || "Discord" }), el("span", { text: statusText })),
          el("span", { class: "pr-logo", html: `<svg viewBox="0 0 24 24" aria-label="Discord" style="width:100%;height:100%;fill:currentColor;color:#5865f2"><path d="${(BRANDS.discord || {}).d || ""}"/></svg>` })));

      if (d.listening_to_spotify && d.spotify) {
        const sp = d.spotify;
        box.append(block("Listening to Spotify", sp.song || "", sp.artist || "", "0:00", safeImg(sp.album_art_url), true));
        box.lastChild.dataset.kind = "spotify";
      }
      const game = acts.find((a) => a.type !== 4 && a.type !== 2 && a.name !== "Spotify");
      if (game) {
        const b = block((verbs[game.type] || "Playing") + " " + (game.name || ""), game.details || game.name || "", game.state || "", game.timestamps && game.timestamps.start ? "0:00" : "", assetUrl(game), false);
        b.dataset.kind = "game";
        box.append(b);
      }
      box.hidden = false;
      const dot = $("#status");
      if (dot) { dot.dataset.state = status; }
      tick();
    }

    function tick() {
      if (!data || box.hidden) return;
      const now = Date.now();
      const sp = box.querySelector('[data-kind="spotify"]');
      if (sp && data.spotify && data.spotify.timestamps) {
        let { start, end } = data.spotify.timestamps;
        if (demo) { const len = end - start; start = now - ((now - start) % len); end = start + len; }
        const k = clamp((now - start) / (end - start), 0, 1);
        sp.querySelector(".pr-bar i").style.setProperty("--p", k * 100 + "%");
        const t = sp.querySelector("[data-live]");
        if (t) t.textContent = clock(now - start) + " / " + clock(end - start);
      }
      const g = box.querySelector('[data-kind="game"]');
      const act = (data.activities || []).find((a) => a.type !== 4 && a.type !== 2 && a.name !== "Spotify");
      if (g && act && act.timestamps && act.timestamps.start) {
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

    async function load() {
      if (demo) { data = mock(); render(); return; }
      try {
        const r = await fetch(`https://api.lanyard.rest/v1/users/${encodeURIComponent(id)}`, { cache: "no-store" });
        const j = await r.json();
        if (j && j.success) { data = j.data; render(); }
      } catch (e) { /* offline or blocked — keep the last state */ }
    }
    return {
      start() {
        load();
        if (!demo) setInterval(() => { if (!document.hidden) load(); }, 20000);
        setInterval(tick, 1000);
      },
    };
  })();

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  const splash = $("#splash");
  let entered = false;

  function startBio() {
    const lines = (P.bio && P.bio.length ? P.bio : [""]);
    if (reduced) $("#typed").textContent = lines[0];
    else typeLoop($("#typed"), lines);
  }

  async function enter() {
    if (entered) return;
    entered = true;
    splash.classList.add("gone");
    document.body.classList.add("entered");
    const playPromise = (P.music && P.music.autoplay === false) ? null : player.toggle(); // inside the click = allowed by autoplay policy
    setTimeout(startBio, 1100);
    setTimeout(showViews, 700);
    presence && presence.start();
    loadProjectStats();
    loadGithubUser();
    await playPromise;
  }

  let showViews = () => {};

  function boot() {
    renderProfile();
    setupBackground();
    setupThemePicker();
    setupTabs();
    setupShare();
    setupShortcuts();
    setupClock();
    showViews = setupViews($("#views"));
    setupTitleAnimation();

    const saved = store.get("bio.theme");
    applyTheme(saved && THEMES[saved] ? saved : (THEMES[P.theme] ? P.theme : "violet"));

    const resize = () => { net.resize(); fx.resize(); player.sizeViz(); };
    resize();
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });

    let last = performance.now();
    (function loop(now) {
      const dt = Math.min((now - last) / 16.667, 3); last = now;
      if (!reduced) { net.draw(dt); fx.draw(dt); tilt.frame(); }
      cursor && cursor.frame();
      player.drawViz(now);
      requestAnimationFrame(loop);
    })(last);

    // splash
    const word = $("#splashTyped");
    if (reduced) word.textContent = "click to enter...";
    else setTimeout(() => typeOnce(word, "click to enter...", 85), 350);
    splash.addEventListener("click", enter);
    splash.focus({ preventScroll: true });

    // Preview helpers: add #enter to the URL to skip the splash (handy while editing)
    if (location.hash === "#enter") enter();
  }

  boot();
})();
