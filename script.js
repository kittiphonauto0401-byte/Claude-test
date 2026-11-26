const splash = document.getElementById("splash");
const card = document.getElementById("card");
const typed = document.getElementById("typed");

/* ---------- ข้อความพิมพ์ดีด (แก้ได้เลย) ---------- */
const lines = [
  "สวัสดี ยินดีที่ได้รู้จัก 👋",
  "นักพัฒนาที่ชอบสร้างอะไรเท่ๆ",
  "coffee → code → repeat",
];

let li = 0, ci = 0, deleting = false;
function type() {
  const text = lines[li];
  typed.textContent = text.slice(0, ci);
  if (!deleting && ci === text.length) { deleting = true; return setTimeout(type, 1800); }
  if (deleting && ci === 0) { deleting = false; li = (li + 1) % lines.length; }
  ci += deleting ? -1 : 1;
  setTimeout(type, deleting ? 35 : 80);
}

/* ---------- คลิกเพื่อเข้า ---------- */
splash.addEventListener("click", () => {
  splash.classList.add("gone");
  card.classList.remove("hidden");
  type();
  // ใส่เพลงได้: music.src = "song.mp3"; music.play();
}, { once: true });

/* ---------- จำนวนผู้เข้าชม (เก็บในเครื่อง) ---------- */
let views = +localStorage.getItem("views") || 1000;
localStorage.setItem("views", ++views);
document.getElementById("views").textContent = views.toLocaleString();

/* ---------- การ์ดเอียงตามเมาส์ ---------- */
document.addEventListener("mousemove", (e) => {
  if (card.classList.contains("hidden")) return;
  const x = (e.clientX / innerWidth - .5) * 10;
  const y = (e.clientY / innerHeight - .5) * -10;
  card.style.transform = `perspective(900px) rotateX(${y}deg) rotateY(${x}deg)`;
});

/* ---------- ดาวลอย ---------- */
const cv = document.getElementById("stars");
const ctx = cv.getContext("2d");
let stars = [];
function resize() {
  cv.width = innerWidth; cv.height = innerHeight;
  stars = Array.from({ length: Math.min(140, innerWidth / 8) }, () => ({
    x: Math.random() * cv.width, y: Math.random() * cv.height,
    r: Math.random() * 1.6 + .3, v: Math.random() * .4 + .1, t: Math.random() * 6,
  }));
}
addEventListener("resize", resize); resize();

(function draw() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  for (const s of stars) {
    s.y -= s.v; s.t += .03;
    if (s.y < -5) { s.y = cv.height + 5; s.x = Math.random() * cv.width; }
    ctx.globalAlpha = .4 + Math.sin(s.t) * .4;
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
  }
  requestAnimationFrame(draw);
})();
