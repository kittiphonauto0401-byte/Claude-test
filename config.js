/* ==========================================================
   แก้ข้อมูลของตัวเองที่ไฟล์นี้ไฟล์เดียวได้เลย
   (ไม่ต้องแตะ HTML / CSS / script.js)
   ========================================================== */
window.PROFILE = {
  /* ---------- ตัวตน ---------- */
  name: "kittiphon",
  handle: "kittiphon",            // แสดงเป็น @handle
  uid: 1,                         // เลข ID NO. ที่พิมพ์บนบัตร (001) และใช้ทำบาร์โค้ด
  verified: true,                 // ติ๊กถูกข้างชื่อ
  role: "Developer",              // บรรทัดตำแหน่งใต้ @handle บนบัตร
  badgeLabel: "ALL ACCESS",       // ข้อความบนแถบสีของบัตร
  stamp: "STAFF",                 // ข้อความบนตราประทับที่เอียงๆ ข้างรูป
  avatar: "",                     // path หรือ URL รูปโปรไฟล์ — เว้นว่าง = สร้างรูปให้อัตโนมัติ

  /* ข้อความพิมพ์ดีดใต้ชื่อ (วนไปเรื่อยๆ) — เว้นว่างทั้งอาร์เรย์ (bio: []) = ซ่อนแถบนี้ */
  bio: [
    "สวัสดี ยินดีที่ได้รู้จัก 👋",
    "นักพัฒนาที่ชอบสร้างอะไรเท่ๆ",
    "coffee → code → repeat",
    "night owl 🌙",
  ],

  location: "Thailand",
  timezone: "Asia/Bangkok",       // ใช้แสดงนาฬิกาสด (IANA timezone)
  pronouns: "",                   // เช่น "he/him" — เว้นว่างถ้าไม่แสดง

  /* ---------- แบดจ์ = สติกเกอร์ไดคัทที่แปะขอบล่างบัตร (เอาเมาส์ชี้เพื่อดูคำอธิบาย) ---------- */
  badges: [
    { emoji: "💻", label: "Developer" },
    { emoji: "🎮", label: "Gamer" },
    { emoji: "🌙", label: "Night owl" },
    { emoji: "☕", label: "Coffee addict" },
    { emoji: "⚡", label: "Fast learner" },
  ],

  /* ---------- ไอคอนโซเชียล ----------
     icon ที่ใช้ได้: github discord instagram youtube x tiktok twitch spotify
                    telegram facebook line steam reddit soundcloud snapchat
                    pinterest threads bluesky  และ  mail (อีเมล) / link (ลิงก์ทั่วไป) */
  socials: [
    { icon: "github",    label: "GitHub",    url: "https://github.com/kittiphonauto0401-byte" },
    { icon: "discord",   label: "Discord",   url: "#" },
    { icon: "instagram", label: "Instagram", url: "#" },
    { icon: "youtube",   label: "YouTube",   url: "#" },
    { icon: "tiktok",    label: "TikTok",    url: "#" },
    { icon: "line",      label: "LINE",      url: "#" },
    { icon: "mail",      label: "Email",     url: "mailto:you@example.com" },
  ],

  /* ---------- ลิงก์ปุ่มกว้าง (แท็บ Links) ---------- */
  links: [
    { emoji: "🚀", title: "My Projects",  desc: "ผลงานและโปรเจกต์ทั้งหมด", url: "https://github.com/kittiphonauto0401-byte?tab=repositories" },
    { emoji: "📬", title: "Contact me",   desc: "ทักมาคุยกันได้เลย",       url: "mailto:you@example.com" },
  ],

  /* ---------- แท็บ Projects ----------
     emoji = ไอคอนบนการ์ด | title = ชื่อโปรเจกต์ | desc = คำอธิบายสั้นๆ | tags = ป้ายเทคโนโลยี
     url = ลิงก์เมื่อกดการ์ด
     repo = (ไม่บังคับ) "เจ้าของ/ชื่อ repo" บน GitHub — ถ้าใส่ จะดึงดาว ★ และภาษามาแสดงบนการ์ดอัตโนมัติ
     เว้นว่างทั้งอาร์เรย์ (projects: []) = ซ่อนแท็บ Projects
     (ทุกแท็บซ่อนเองเมื่อไม่มีเนื้อหา — เหลือแท็บเดียวจะซ่อนแถบแท็บ)
     url รับเฉพาะ https: http: mailto: tel: # และลิงก์ในเว็บ (relative) — แบบอื่น เช่น javascript: จะถูกเปลี่ยนเป็น # */
  projects: [
    { emoji: "🌐", title: "Bio Link Page", desc: "หน้าโปรไฟล์ส่วนตัวสไตล์ gun.lol — หน้านี้เองครับ", tags: ["HTML", "CSS", "JavaScript"], url: "https://github.com/kittiphonauto0401-byte/Claude-test", repo: "kittiphonauto0401-byte/Claude-test" },
    { emoji: "🤖", title: "Auto Helper", desc: "สคริปต์ช่วยทำงานซ้ำๆ ให้อัตโนมัติ ประหยัดเวลาทุกวัน", tags: ["Python", "Automation"], url: "#" },
    { emoji: "🎮", title: "Mini Game", desc: "เกมเล็กๆ เล่นบนเบราว์เซอร์ ทำไว้ผ่อนคลายตอนดึก", tags: ["Canvas", "Game"], url: "#" },
  ],

  /* ---------- GitHub stats (แสดงในแท็บ About) ----------
     ใส่ username GitHub — จะดึง public repos / followers / ปีที่สมัครมาแสดง
     เว้นว่าง = ซ่อน */
  github: "kittiphonauto0401-byte",

  /* ---------- แท็บ About ---------- */
  about: {
    text: "ผมชอบสร้างเว็บและเครื่องมือเล็กๆ ที่ใช้งานได้จริง สนใจงานดีไซน์ งานอัตโนมัติ และการเรียนรู้เทคโนโลยีใหม่ๆ อยู่เสมอ",
    skills: ["HTML", "CSS", "JavaScript", "Python", "Git", "Automation"],
    facts: [
      { emoji: "🎧", text: "ฟังเพลงตอนเขียนโค้ดทุกครั้ง" },
      { emoji: "🧪", text: "ชอบลองของใหม่ก่อนใคร" },
      { emoji: "🌏", text: "อยากทำโปรเจกต์ที่คนทั่วโลกใช้" },
    ],
    stats: [
      { value: 12, suffix: "+", label: "Projects" },
      { value: 3,  suffix: "+", label: "Years coding" },
      { value: 99, suffix: "%", label: "Coffee" },
    ],
  },

  /* ---------- Discord แบบ real-time (ผ่าน Lanyard) ----------
     1) เข้าเซิร์ฟเวอร์ https://discord.gg/lanyard  2) ใส่ Discord User ID ของตัวเอง
     (เปิด Developer Mode → คลิกขวาที่ตัวเอง → Copy User ID)
     เว้นว่าง = ไม่แสดงการ์ด   | ลองดูหน้าตาการ์ดได้โดยเติม ?demo ท้าย URL */
  discord: { id: "" },

  /* ---------- เพลง ----------
     src เว้นว่าง = เพลง lo-fi ambient ที่สร้างสดในเบราว์เซอร์ (ไม่ต้องมีไฟล์เสียง)
     ใส่ path ไฟล์ของตัวเองได้ เช่น "assets/song.mp3" */
  music: {
    title: "Midnight Drive",
    artist: "generated live · lo-fi",
    src: "",
    volume: 0.35,
    autoplay: true,               // เริ่มเล่นตอนแตะหน้า splash ("tap to pick up your pass")
    // ถ้า src ใช้ไม่ได้ (หาไฟล์ไม่เจอ) จะมีข้อความแจ้งแล้วสลับไปเล่นเพลงที่สร้างสดแทนอัตโนมัติ
  },

  /* ---------- พื้นหลัง ----------
     image / video = path หรือ URL (เว้นว่างใช้พื้นโต๊ะสีเข้มเริ่มต้น) */
  background: { image: "", video: "", dim: 0.45 },

  shortcuts: true,                // คีย์ลัดตัวอักษรเดียว: M = ปิด/เปิดเสียง, K = เล่น/หยุด — ตั้งเป็น false เพื่อปิด (WCAG 2.1.4)
  theme: "orange",                // orange | lime | cobalt | red | pink  (สีหมึก / สีสายคล้องบัตร)
  titleAnimation: true,           // ชื่อแท็บเบราว์เซอร์พิมพ์ดีดแบบ gun.lol (เล่นไม่กี่รอบแล้วหยุด, หยุดตอนซ่อนแท็บ, ปิดเมื่อ reduced motion)
  views: { base: 0 },             // ตัวนับนี้นับในเบราว์เซอร์ของผู้ชมแต่ละคน (ไม่ใช่ยอดรวมจริง)
};
