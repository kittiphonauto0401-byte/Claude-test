/* ==========================================================
   แก้ข้อมูลของตัวเองที่ไฟล์นี้ไฟล์เดียวได้เลย
   (ไม่ต้องแตะ HTML / CSS / script.js)

   สองภาษา (TH / EN): ข้อความใดๆ จะเขียนเป็นสตริงธรรมดา "..." (แสดงเหมือนกันทั้งสองภาษา)
   หรือเป็น { th: "...", en: "..." } ก็ได้ เช่น role: { th: "นักพัฒนา", en: "Developer" }
   (ถ้าขาดภาษาใดภาษาหนึ่ง จะใช้อีกภาษาแทน) — ใช้ได้กับ role, bio, location, badges, label ของโซเชียล,
   links, projects, about (text / skills / facts / stats) และชื่อเพลง
   ========================================================== */
window.PROFILE = {
  /* ---------- ภาษา ----------
     "th" (ค่าเริ่มต้น) | "en" | "auto" = ตามภาษาของเบราว์เซอร์ (ขึ้นต้น th = ไทย นอกนั้น = อังกฤษ)
     ผู้เข้าชมสลับเองได้ที่ปุ่ม ไทย | EN มุมซ้ายบน — ภาษาที่เลือกเองจะถูกจำไว้ (ถ้าไม่เลือก ใช้ค่านี้เสมอ) */
  lang: "th",

  /* ---------- ตัวตน ---------- */
  name: "kittiphon",
  handle: "kittiphon",            // แสดงเป็น @handle
  verified: true,                 // ตราติ๊กถูกข้างชื่อ
  role: { th: "นักพัฒนา", en: "Developer" },   // ตำแหน่งใต้ชื่อ (และเป็น "ตำแหน่ง" ในไฟล์รายชื่อ .vcf)
  avatar: "",                     // path หรือ URL รูปโปรไฟล์ — เว้นว่าง = โมโนแกรมตัวอักษรแรกของชื่อ (สีตามสีเน้น)

  /* sheet "แชร์รายชื่อติดต่อ" (ปุ่มแชร์ใต้ชื่อ หรือกด S): QR code และลิงก์ที่คัดลอกชี้ไปที่ URL ของหน้านี้โดยอัตโนมัติ (ตัด #hash และ ?query)
     ถ้าจะให้ชี้ที่อื่น (เช่น โดเมนจริงหลังเผยแพร่) ใส่ URL เต็มที่นี่ — ต้องขึ้นต้นด้วย http:// หรือ https:// */
  siteUrl: "",

  /* ข้อความสั้นใต้ชื่อ — ถ้ามีหลายบรรทัดจะสลับแบบ cross-fade ทุก ~4 วินาที — เว้นว่างทั้งอาร์เรย์ (bio: []) = ซ่อน
     เป็นอาร์เรย์ของสตริง/{th,en} หรือแยกภาษาทั้งอาร์เรย์: bio: { th: [...], en: [...] } ก็ได้ */
  bio: [
    { th: "สวัสดี ยินดีที่ได้รู้จัก", en: "Hi, nice to meet you" },
    { th: "นักพัฒนาที่ชอบสร้างอะไรเท่ๆ", en: "a developer who likes building cool things" },
    { th: "ทักมาคุยกันได้เสมอ", en: "always happy to chat" },
  ],

  location: "Thailand",
  timezone: "Asia/Bangkok",       // ใช้แสดงนาฬิกาสด (IANA timezone)
  pronouns: "",                   // เช่น "he/him" — เว้นว่างถ้าไม่แสดง

  /* ---------- ไอคอนวาดเส้น (ใช้กับ badges / links / projects / about.facts ผ่านคีย์ icon: "ชื่อ") ----------
     ชื่อที่ใช้ได้: laptop gamepad moon coffee bolt rocket mailbox mail globe bot headphones flask folder
                  code music camera book star repo link pin user cal people
     ถ้าอยากใช้ emoji แทน ก็เขียน emoji: "🚀" ได้เหมือนเดิม (icon: มาก่อนถ้าใส่ทั้งคู่; ไม่ใส่ทั้งคู่ = ไอคอนสำรอง) */

  /* ---------- แบดจ์ = "จุดเด่น" (แคปซูลไอคอน + ข้อความ) ในแท็บ About ---------- */
  badges: [
    { icon: "laptop", label: { th: "นักพัฒนา", en: "Developer" } },
    { icon: "gamepad", label: { th: "เกมเมอร์", en: "Gamer" } },
    { icon: "moon", label: { th: "นกฮูกยามดึก", en: "Night owl" } },
    { icon: "coffee", label: { th: "ติดกาแฟ", en: "Coffee addict" } },
    { icon: "bolt", label: { th: "เรียนรู้ไว", en: "Fast learner" } },
  ],

  /* ---------- ไอคอนโซเชียล ----------
     icon ที่ใช้ได้: github discord instagram youtube x tiktok twitch spotify
                    telegram facebook line steam reddit soundcloud snapchat
                    pinterest threads bluesky  และ  mail (อีเมล) / link (ลิงก์ทั่วไป)
     แสดงเป็นแถวแบบ Settings (ไทล์สีแบรนด์) ในแท็บ Links; ปุ่มกลม "อีเมล" / "GitHub" ใต้ชื่อมาจากรายการนี้อัตโนมัติ (mailto: แรก / social ชื่อ github แรก)
     ลิงก์ https:// ทุกอันจะถูกใส่ในไฟล์รายชื่อ (.vcf) ที่ปุ่ม "บันทึก" ด้วย; mailto: ใช้เป็นอีเมลในไฟล์นั้น */
  socials: [
    { icon: "github",    label: "GitHub",    url: "https://github.com/kittiphonauto0401-byte" },
    { icon: "discord",   label: "Discord",   url: "#" },
    { icon: "instagram", label: "Instagram", url: "#" },
    { icon: "youtube",   label: "YouTube",   url: "#" },
    { icon: "tiktok",    label: "TikTok",    url: "#" },
    { icon: "line",      label: "LINE",      url: "#" },
    { icon: "mail",      label: { th: "อีเมล", en: "Email" }, url: "mailto:you@example.com" },
  ],

  /* ---------- ลิงก์ (แท็บ Links: แถวไอคอนสี + ชื่อ + คำอธิบาย) ---------- */
  links: [
    { icon: "rocket", title: { th: "ผลงานของฉัน", en: "My Projects" }, desc: { th: "ผลงานและโปรเจกต์ทั้งหมด", en: "All my work and projects" }, url: "https://github.com/kittiphonauto0401-byte?tab=repositories" },
    { icon: "mailbox", title: { th: "ติดต่อฉัน", en: "Contact me" },     desc: { th: "ทักมาคุยกันได้เลย", en: "Say hi any time" },             url: "mailto:you@example.com" },
  ],

  /* ---------- แท็บ Projects ----------
     icon = ไอคอนบนไทล์ (ชื่อจากรายการด้านบน; หรือ emoji: "🌐") | title = ชื่อโปรเจกต์ | desc = คำอธิบายสั้นๆ | tags = เทคโนโลยี (แสดงเป็นข้อความคั่นด้วย ·)
     url = ลิงก์เมื่อกดแถว
     repo = (ไม่บังคับ) "เจ้าของ/ชื่อ repo" บน GitHub — ถ้าใส่ จะดึงดาว ★ และภาษามาแสดงในแถวอัตโนมัติ
     เว้นว่างทั้งอาร์เรย์ (projects: []) = ซ่อนแท็บ Projects
     (ทุกแท็บซ่อนเองเมื่อไม่มีเนื้อหา — เหลือแท็บเดียวจะซ่อนแถบแท็บ)
     url รับเฉพาะ https: http: mailto: tel: # และลิงก์ในเว็บ (relative) — แบบอื่น เช่น javascript: จะถูกเปลี่ยนเป็น # */
  projects: [
    { icon: "globe", title: "Bio Link Page", desc: { th: "หน้าโปรไฟล์ส่วนตัวสไตล์ gun.lol — หน้านี้เองครับ", en: "A gun.lol-style personal profile page — this very page" }, tags: ["HTML", "CSS", "JavaScript"], url: "https://github.com/kittiphonauto0401-byte/Claude-test", repo: "kittiphonauto0401-byte/Claude-test" },
    { icon: "bot", title: "Auto Helper", desc: { th: "สคริปต์ช่วยทำงานซ้ำๆ ให้อัตโนมัติ ประหยัดเวลาทุกวัน", en: "Scripts that automate repetitive work and save time every day" }, tags: ["Python", "Automation"], url: "#" },
    { icon: "gamepad", title: "Mini Game", desc: { th: "เกมเล็กๆ เล่นบนเบราว์เซอร์ ทำไว้ผ่อนคลายตอนดึก", en: "A tiny browser game made for winding down late at night" }, tags: ["Canvas", "Game"], url: "#" },
  ],

  /* ---------- GitHub stats (แสดงในแท็บ About) ----------
     ใส่ username GitHub — จะดึง public repos / followers / ปีที่สมัครมาแสดง
     เว้นว่าง = ซ่อน */
  github: "kittiphonauto0401-byte",

  /* ---------- แท็บ About: วิดเจ็ต Now playing (เสมอ) + สถิติ + การ์ด Discord (ถ้าตั้งค่า) → ข้อความ → จุดเด่น (badges) → ข้อมูล → ทักษะ → เรื่องสนุก ---------- */
  about: {
    text: {
      th: "ผมชอบสร้างเว็บและเครื่องมือเล็กๆ ที่ใช้งานได้จริง สนใจงานดีไซน์ งานอัตโนมัติ และการเรียนรู้เทคโนโลยีใหม่ๆ อยู่เสมอ",
      en: "I like building small web things and tools that actually get used. Always curious about design, automation and learning new tech.",
    },
    skills: ["HTML", "CSS", "JavaScript", "Python", "Git", { th: "งานอัตโนมัติ", en: "Automation" }],
    facts: [
      { icon: "headphones", text: { th: "ฟังเพลงตอนเขียนโค้ดทุกครั้ง", en: "Always codes with music on" } },
      { icon: "flask", text: { th: "ชอบลองของใหม่ก่อนใคร", en: "First in line to try new stuff" } },
      { icon: "book", text: { th: "จดทุกไอเดียที่ยังทำไม่เสร็จไว้ในสมุด", en: "Keeps every half-finished idea in a notebook" } },
    ],
    stats: [
      { value: 12, suffix: "+", label: { th: "โปรเจกต์", en: "Projects" } },
      { value: 3,  suffix: "+", label: { th: "ปีที่เขียนโค้ด", en: "Years coding" } },
      { value: 4,  suffix: "",  label: { th: "ภาษาที่ใช้", en: "Languages" } },
    ],
  },

  /* ---------- Discord แบบ real-time (ผ่าน Lanyard) ----------
     1) เข้าเซิร์ฟเวอร์ https://discord.gg/lanyard  2) ใส่ Discord User ID ของตัวเอง
     (เปิด Developer Mode → คลิกขวาที่ตัวเอง → Copy User ID)
     เว้นว่าง = ไม่แสดง (วิดเจ็ตในแท็บ About + จุดสถานะที่รูปโปรไฟล์)   | ลองดูหน้าตาได้โดยเติม ?demo ท้าย URL */
  discord: { id: "" },

  /* ---------- เพลง ----------
     src เว้นว่าง = เพลง lo-fi ที่สร้างสดในเบราว์เซอร์ (ไม่ต้องมีไฟล์เสียง) มี 3 เพลง กดข้ามด้วยปุ่ม ▶▶ บนมินิเพลเยอร์ หรือเลือกใน sheet "กำลังเล่นอยู่"
       (คีย์ลัด P / N): "Midnight Drive" (เพลงแรก — ใช้ title / artist ด้านล่าง), "Rain on Tin Roof" (มีเสียงฝน), "Sunday Arcade" (สว่าง เร็ว)
     ใส่ path ไฟล์ของตัวเองได้ เช่น "assets/song.mp3" (เพลงเดียว ไม่มีปุ่มข้าม)
     หรือใส่หลายไฟล์ด้วย tracks: [{ title: "...", artist: "...", src: "assets/a.mp3" }, ...] (ถ้าใส่ tracks จะใช้แทน src) */
  music: {
    title: "Midnight Drive",
    artist: "generated live · lo-fi",
    src: "",
    // tracks: [{ title: "Song A", artist: "me", src: "assets/a.mp3" }, { title: "Song B", artist: "me", src: "assets/b.mp3" }],
    volume: 0.35,
    autoplay: true,               // เริ่มเล่นตอนแตะหน้าล็อก ("แตะเพื่อเปิด")
    // ถ้า src ใช้ไม่ได้ (หาไฟล์ไม่เจอ) จะมีข้อความแจ้งแล้วสลับไปเล่นเพลงที่สร้างสดแทนอัตโนมัติ
  },

  /* ---------- วอลเปเปอร์หน้าล็อก ----------
     image / video = path หรือ URL (เว้นว่างใช้ไล่สีตามสีเน้น) | dim = ความเข้มของฟิล์มดำทับ (0–1) */
  background: { image: "", video: "", dim: 0.45 },

  shortcuts: true,                // คีย์ลัดตัวอักษรเดียว: M = ปิด/เปิดเสียง, K = เล่น/หยุด, N / P = เพลงถัดไป / ก่อนหน้า, S = เปิด/ปิด sheet แชร์ — ตั้งเป็น false เพื่อปิด (WCAG 2.1.4)
  theme: "blue",                  // blue | indigo | purple | pink | red | orange | green | teal  (สีเน้น; ชื่อเก่า lime cobalt violet ocean rose emerald sunset ยังใช้ได้)
  titleAnimation: true,           // ชื่อแท็บเบราว์เซอร์พิมพ์ดีดแบบ gun.lol (เล่นไม่กี่รอบแล้วหยุด, หยุดตอนซ่อนแท็บ, ปิดเมื่อ reduced motion)
};
