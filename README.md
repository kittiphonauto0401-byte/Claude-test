# Bio Link Page

หน้าโปรไฟล์ส่วนตัว HTML / CSS / JavaScript ล้วน ไม่ต้อง build และไม่ต้องติดตั้งอะไร
ดีไซน์คือ "บัตร backstage ห้อยสายคล้อง" ที่แกว่งได้ (ลาก / ปัด / แตะ) บนโต๊ะสีเข้ม
มีหน้า "tap to pick up your pass", เพลงเล่นบนเครื่องเล่นเทปคาสเซ็ต, สีหมึก 5 แบบ, แท็บ Links / Projects / About,
โน้ตสถานะ Discord และสถิติ GitHub  (แนวทางดีไซน์อยู่ใน `DESIGN.md`)

## แก้ข้อมูลของตัวเอง

แก้ที่ไฟล์ **`config.js`** ไฟล์เดียว (ในไฟล์มีคอมเมนต์ภาษาไทยอธิบายทุกช่อง) ไม่ต้องแตะ HTML / CSS / `script.js`

| ช่อง | ใช้ทำอะไร |
| --- | --- |
| `name`, `handle`, `uid`, `verified`, `avatar` | ชื่อ, @handle, เลข ID NO. บนบัตร, ติ๊กถูก, รูปโปรไฟล์ (ว่าง = สร้างให้อัตโนมัติ; รูปจริงจะถูกทำเป็นภาพสองสีตามสีหมึกอัตโนมัติ) |
| `role`, `badgeLabel`, `stamp` | ตำแหน่งใต้ชื่อ, ข้อความบนแถบสีของบัตร (ค่าเริ่มต้น `ALL ACCESS`), ข้อความบนตราประทับ (ค่าเริ่มต้น `STAFF`) |
| `bio` | ข้อความพิมพ์ดีดใต้ชื่อ |
| `location`, `timezone`, `pronouns` | ที่อยู่, เขตเวลา (นาฬิกาสด), สรรพนาม |
| `badges` | สติกเกอร์อีโมจิที่แปะขอบล่างบัตร พร้อมคำอธิบายตอนชี้ |
| `socials` | ไอคอนโซเชียล |
| `links` | ลิงก์แบบตั๋ว (ticket stub) ในแท็บ Links |
| `projects` | การ์ดโปรเจกต์แบบ index card ในแท็บ Projects (ใส่ `repo: "เจ้าของ/ชื่อ"` เพื่อดึงดาว ★ และภาษาจาก GitHub; ว่าง = ซ่อนแท็บ) |
| `github` | username GitHub สำหรับแสดงจำนวน repo / followers / ปีที่สมัครในแท็บ About (ว่าง = ซ่อน) |
| `about` | ข้อความแนะนำตัว, สถิติ, skills, fun facts |
| `discord` | Discord User ID สำหรับการ์ดสถานะสด |
| `music` | ชื่อเพลง (เขียนบน J-card ของเทป), ไฟล์เพลง, ระดับเสียง, autoplay |
| `background` | รูป / วิดีโอพื้นหลัง (ว่าง = พื้นโต๊ะสีเข้ม) |
| `shortcuts` | คีย์ลัด `M` / `K` (ค่าเริ่มต้น `true`; ตั้ง `false` เพื่อปิด) |
| `titleAnimation` | ชื่อแท็บพิมพ์ดีดแบบ gun.lol — เล่นไม่กี่รอบแล้วหยุด (ปิดด้วย `false` หรือเมื่อระบบตั้ง reduced motion) |
| `theme` | สีหมึก / สีสายคล้อง: `orange` / `lime` / `cobalt` / `red` / `pink` (ชื่อเก่า violet, ocean, rose, emerald, sunset ยังใช้ได้ — แปลงให้อัตโนมัติ) |

ข้อมูลจาก GitHub API จะถูกแคชในเบราว์เซอร์ 10 นาที ถ้าดึงไม่ได้ (เช่น โดนจำกัดโควตา) ส่วนนั้นจะถูกซ่อนเงียบๆ และจำผลล้มเหลวไว้ 3 นาที (รีโหลดซ้ำจะไม่ยิง API ซ้ำ)

ส่วนที่ไม่มีข้อมูลจะซ่อนเอง: แท็บที่ว่างจะหายไป (เหลือแท็บเดียวแถบแท็บจะหายด้วย), หัวข้อ Skills / Fun facts ที่ไม่มีรายการ, แถบ bio เมื่อ `bio: []`
ลิงก์ (`url`) รับเฉพาะ `https:` `http:` `mailto:` `tel:` `#` และลิงก์ในเว็บเดียวกัน — แบบอื่น (เช่น `javascript:`) จะถูกเปลี่ยนเป็น `#`

## ดูตัวอย่างระหว่างแก้

เปิด `index.html` ในเบราว์เซอร์ได้เลย หรือรันเซิร์ฟเวอร์ในเครื่อง:

```
python3 -m http.server 8000
```

- เติม `#enter` ท้าย URL (เช่น `index.html#enter`) เพื่อข้ามหน้า splash
- เติม `?demo` ท้าย URL เพื่อดูโน้ตสถานะ Discord แบบตัวอย่าง
- ลาก / ปัด / แตะที่บัตรเพื่อให้แกว่ง (ปิดเมื่อระบบตั้งค่า reduced motion)

- เติม `?og` ท้าย URL (ที่ขนาดหน้าต่าง 1200×630) เพื่อดูโหมดสำหรับถ่ายรูปแชร์ `og.png`

## คีย์ลัด

- `M` — ปิด/เปิดเสียง
- `K` — เล่น/หยุดเพลง
- ปิดคีย์ลัดสองตัวนี้ได้ด้วย `shortcuts: false` ใน `config.js` (ตามแนวทาง WCAG 2.1.4 สำหรับคนที่ใช้คำสั่งเสียง/คีย์บอร์ดชนกับแป้นพิมพ์)
- เฟเดอร์เสียงขยับทีละ 5% (ลูกศร) และ PageUp / PageDown ทีละก้าวใหญ่

## ตัวอย่างลิงก์ตอนแชร์ (og.png) และ PWA

- `og.png` (1200×630) คือรูปที่ Facebook / LINE / Discord / X แสดงตอนแชร์ลิงก์ สร้างจากหน้านี้เองด้วยโหมด `?og`
  (บัตร + ชื่อบนโต๊ะ ไม่มี splash / player / sheet) ถ้าแก้ชื่อ / role / สีธีม ให้ถ่ายใหม่ (ต้องมี Node + Playwright):
  ```
  python3 -m http.server 8000 &
  # ใน script ของ Playwright: viewport 1200×630, deviceScaleFactor 1,
  # goto("http://localhost:8000/index.html?og"), รอ ~2.5 วินาที แล้ว page.screenshot({ path: "og.png" })
  ```
  จากนั้นบีบไฟล์ให้เล็ก (ควร < 250 KB)
- **สำคัญ:** crawler ของโซเชียลไม่รันจาวาสคริปต์และต้องใช้ URL เต็ม (absolute) หลังเผยแพร่แล้วให้เปิด `index.html` แล้วแก้
  `og:image` และ `twitter:image` จาก `og.png` เป็น `https://<username>.github.io/<repo>/og.png`
  รวมถึงแก้ `og:title`, `og:description`, `twitter:title`, `twitter:description` และ `<title>` ให้ตรงกับชื่อของคุณ (ค่าใน `<head>` เป็นข้อความตายตัว ไม่ได้อ่านจาก `config.js`)
- `manifest.webmanifest` + โฟลเดอร์ `icons/` (192 / 512 / apple-touch-icon เป็นรูปบัตรจิ๋วเดียวกับ favicon) ทำให้เพิ่มหน้าลงโฮมสกรีนได้ (`display: standalone`)
  ไม่มี service worker จึงไม่ทำงานแบบออฟไลน์ แก้ `name` / `short_name` ในไฟล์นี้ให้ตรงกับชื่อของคุณ

## แสดงสถานะ Discord จริง (Lanyard)

1. เข้าเซิร์ฟเวอร์ Discord ของ Lanyard: https://discord.gg/lanyard (ต้องอยู่ในเซิร์ฟเวอร์นี้ Lanyard ถึงจะมองเห็นสถานะของคุณ)
2. เปิด Discord → Settings → Advanced → เปิด **Developer Mode**
3. คลิกขวาที่ชื่อตัวเอง → **Copy User ID**
4. ใส่ใน `config.js`: `discord: { id: "ID ที่คัดลอกมา" }`

## ใช้ไฟล์เพลงของตัวเอง

1. สร้างโฟลเดอร์ `assets/` แล้ววางไฟล์เพลง เช่น `assets/song.mp3`
2. ใน `config.js` ตั้ง `music.src: "assets/song.mp3"` พร้อมแก้ `title` และ `artist`
3. ใช้เพลงที่คุณมีสิทธิ์ใช้งานเท่านั้น ถ้า `src` ว่างจะใช้เพลง lo-fi ที่สร้างสดในเบราว์เซอร์แทน
4. ไฟล์จะยังไม่ถูกโหลดจนกว่าจะกดเล่น ถ้าหาไฟล์ไม่เจอ / เล่นไม่ได้ จะมีข้อความแจ้งแล้วสลับไปเล่นเพลง lo-fi ที่สร้างสดแทนอัตโนมัติ

## เผยแพร่ฟรีด้วย GitHub Pages

1. push โค้ดขึ้น GitHub repository
2. ไปที่ **Settings → Pages**
3. ที่ Source เลือก **Deploy from a branch** แล้วเลือก branch ที่ต้องการ โฟลเดอร์ **/ (root)** แล้วกด Save
4. รอสักครู่ เว็บจะอยู่ที่ `https://<username>.github.io/<repo>/`

## ลิขสิทธิ์ของส่วนประกอบ

- ฟอนต์ IBM Plex Sans Thai, Archivo, JetBrains Mono อยู่ภายใต้ SIL Open Font License (ดู `fonts/OFL-*.txt`); Permanent Marker อยู่ภายใต้ Apache License 2.0 (ดู `fonts/LICENSE-PermanentMarker-Apache2.txt`)
- ไอคอนแบรนด์มาจาก [Simple Icons](https://simpleicons.org) (CC0)
