# Bio Link Page

หน้าโปรไฟล์ส่วนตัว HTML / CSS / JavaScript ล้วน ไม่ต้อง build และไม่ต้องติดตั้งอะไร
ดีไซน์คือ "บัตร backstage ห้อยสายคล้อง" ที่แกว่งได้ (ลาก / ปัด / แตะ) บนโต๊ะสีเข้ม
มีหน้า "tap to pick up your pass", **พลิกบัตรดูด้านหลัง** (QR ของหน้านี้ + ปุ่มบันทึกรายชื่อ .vcf), **สลับภาษา TH / EN**,
เครื่องเล่นเทปคาสเซ็ตที่สร้างเพลง lo-fi สด **3 เพลง** (ตัวควบคุมบนหน้าจอล็อกมือถือ), สีหมึก 5 แบบ, แท็บ Links / Projects / About,
โน้ตสถานะ Discord และสถิติ GitHub  (แนวทางดีไซน์อยู่ใน `DESIGN.md`)

## แก้ข้อมูลของตัวเอง

แก้ที่ไฟล์ **`config.js`** ไฟล์เดียว (ในไฟล์มีคอมเมนต์ภาษาไทยอธิบายทุกช่อง) ไม่ต้องแตะ HTML / CSS / `script.js`

| ช่อง | ใช้ทำอะไร |
| --- | --- |
| `lang` | ภาษาเริ่มต้น `"th"` (ค่าเริ่มต้น) / `"en"` / `"auto"` (ตามภาษาเบราว์เซอร์) — ผู้เข้าชมสลับเองได้ที่ป้าย TH \| EN (จำเฉพาะเมื่อกดเลือกเอง) |
| `siteUrl` | URL ที่ QR หลังบัตรชี้ไป (ว่าง = URL ของหน้านี้ ตัด `#` และ `?`); ต้องขึ้นต้น `http://` หรือ `https://` |
| `name`, `handle`, `uid`, `verified`, `avatar` | ชื่อ, @handle, เลข ID NO. บนบัตร, ติ๊กถูก, รูปโปรไฟล์ (ว่าง = สร้างให้อัตโนมัติ; รูปจริงจะถูกทำเป็นภาพสองสีตามสีหมึกอัตโนมัติ) |
| `role`, `badgeLabel`, `stamp` | ตำแหน่งใต้ชื่อ, ข้อความบนแถบสีของบัตร (ค่าเริ่มต้น `ALL ACCESS`), ข้อความบนตราประทับ (ค่าเริ่มต้น `STAFF`) |
| `bio` | ข้อความพิมพ์ดีดใต้ชื่อ |
| `location`, `timezone`, `pronouns` | ที่อยู่, เขตเวลา (นาฬิกาสด), สรรพนาม |
| `badges` | สติกเกอร์ไวนิลไดคัทที่แปะขอบล่างบัตร (`icon: "laptop"` + `label`) พร้อมคำอธิบายตอนชี้ |
| `socials` | ไอคอนโซเชียล |
| `links` | ลิงก์แบบตั๋ว (ticket stub) ในแท็บ Links |
| `projects` | การ์ดโปรเจกต์แบบ index card ในแท็บ Projects (ใส่ `repo: "เจ้าของ/ชื่อ"` เพื่อดึงดาว ★ และภาษาจาก GitHub; ว่าง = ซ่อนแท็บ) |
| `github` | username GitHub สำหรับแสดงจำนวน repo / followers / ปีที่สมัครในแท็บ About (ว่าง = ซ่อน) |
| `about` | ข้อความแนะนำตัว, สถิติ, skills, fun facts |
| `discord` | Discord User ID สำหรับการ์ดสถานะสด |
| `music` | ชื่อเพลงแรก (เขียนบน J-card ของเทป), ไฟล์เพลง (`src` = ไฟล์เดียว, `tracks: [{ title, artist, src }]` = หลายไฟล์), ระดับเสียง, autoplay |
| `background` | รูป / วิดีโอพื้นหลัง (ว่าง = พื้นโต๊ะสีเข้ม) |
| `shortcuts` | คีย์ลัด `M` / `K` / `N` / `P` / `F` (ค่าเริ่มต้น `true`; ตั้ง `false` เพื่อปิด) |
| `titleAnimation` | ชื่อแท็บพิมพ์ดีดแบบ gun.lol — เล่นไม่กี่รอบแล้วหยุด (ปิดด้วย `false` หรือเมื่อระบบตั้ง reduced motion) |
| `theme` | สีหมึก / สีสายคล้อง: `orange` / `lime` / `cobalt` / `red` / `pink` (ชื่อเก่า violet, ocean, rose, emerald, sunset ยังใช้ได้ — แปลงให้อัตโนมัติ) |

ข้อมูลจาก GitHub API จะถูกแคชในเบราว์เซอร์ 10 นาที ถ้าดึงไม่ได้ (เช่น โดนจำกัดโควตา) ส่วนนั้นจะถูกซ่อนเงียบๆ และจำผลล้มเหลวไว้ 3 นาที (รีโหลดซ้ำจะไม่ยิง API ซ้ำ)

ส่วนที่ไม่มีข้อมูลจะซ่อนเอง: แท็บที่ว่างจะหายไป (เหลือแท็บเดียวแถบแท็บจะหายด้วย), หัวข้อ Skills / Fun facts ที่ไม่มีรายการ, แถบ bio เมื่อ `bio: []`
ลิงก์ (`url`) รับเฉพาะ `https:` `http:` `mailto:` `tel:` `#` และลิงก์ในเว็บเดียวกัน — แบบอื่น (เช่น `javascript:`) จะถูกเปลี่ยนเป็น `#`

## สองภาษา (TH / EN)

ข้อความใน `config.js` เขียนเป็นสตริงธรรมดา (แสดงเหมือนกันทั้งสองภาษา) หรือเป็น `{ th: "...", en: "..." }` ก็ได้ — ใช้ได้ทุกที่ที่มีข้อความ
(`role`, `bio`, `location`, `badges`, label ของ `socials`, `links`, `projects`, `about`, ชื่อเพลง) ถ้าขาดภาษาใดภาษาหนึ่งจะใช้อีกภาษาแทน:

```js
role: { th: "นักพัฒนา", en: "Developer" },
bio: [{ th: "สวัสดี", en: "Hi" }, "keep this pass visible"],     // หรือ bio: { th: [...], en: [...] }
links: [{ icon: "rocket", title: { th: "ผลงาน", en: "Work" }, desc: "...", url: "..." }],
```

### ไอคอน (`icon:`) แทน emoji

`badges`, `links`, `projects` และ `about.facts` ใส่ `icon: "ชื่อ"` ได้ — วาดเป็นไอคอนเส้น SVG ในตัว (สีตามธีม/หมึก ไม่ใช่ emoji ของระบบ จึงหน้าตาเหมือนกันทุกเครื่อง)
ชื่อที่ใช้ได้: `laptop` `gamepad` `moon` `coffee` `bolt` `rocket` `mailbox` `mail` `globe` `bot` `headphones` `flask` `folder` `code` `music` `camera` `book` `star` `repo` `link` `pin` `user` `cal` `people`
ถ้าไม่ใส่ `icon` จะใช้ `emoji: "🚀"` (ยังใช้ได้เหมือนเดิม) และถ้าไม่ใส่ทั้งคู่จะใช้ไอคอนสำรอง (ลิงก์ = `link`, โปรเจกต์ = `folder`, แบดจ์/ข้อเท็จจริง = `star`)
ชื่อที่ไม่รู้จักจะถูกมองเหมือนไม่ใส่ — อยากได้ไอคอนใหม่ ให้เพิ่ม path 24×24 ลงในค่าคงที่ `UI` ใน `script.js`

ข้อความของเว็บเอง (แท็บ, ปุ่ม, ข้อความแจ้ง, ด้านหลังบัตร) มีทั้งสองภาษาในตัว (`STR` ใน `script.js` — จะเพิ่มภาษาก็เพิ่มที่นั่น)
ภาษาเริ่มต้นดูที่ `lang` ใน `config.js`; เมื่อผู้เข้าชมกดป้าย **TH | EN** เอง ภาษานั้นจะถูกจำไว้ในเบราว์เซอร์ (ถ้าไม่เคยกด จะใช้ค่าของ `lang` เสมอ) และ `<html lang>` เปลี่ยนตาม

## ด้านหลังบัตร, QR และบันทึกรายชื่อ

กดปุ่มสติกเกอร์กลมมุมซ้ายบนของบัตร (หรือกด `F`) เพื่อพลิกบัตร — ด้านหลังมี QR ที่ชี้ไป URL ของหน้านี้ (หรือ `siteUrl`) ข้อความ "IF FOUND, PLEASE RETURN TO @handle"
และปุ่ม **Save contact** ที่ดาวน์โหลดไฟล์ `.vcf` (vCard 3.0) สร้างจาก `config.js`: ชื่อ, handle (ชื่อเล่น + ตำแหน่ง), อีเมล/เบอร์จากลิงก์ `mailto:` / `tel:`, URL ของหน้า และโซเชียลที่เป็น `https://` ทุกอัน
(ลิงก์ที่เป็น `#` ถูกข้าม) — QR สร้างด้วย [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) ที่ใส่ไว้ใน `vendor/` และ **โหลดตอนจำเป็นเท่านั้น** (ตอนเบราว์เซอร์ว่างหลังเข้าหน้า หรือตอนพลิกบัตรครั้งแรก — ไม่นับในขนาดหน้าแรก); ถ้าโหลดไม่ได้จะแสดง URL เป็นตัวอักษรแทน QR
ด้านหลังยังมีช่อง **ลายมือชื่อ** (AUTHORIZED SIGNATURE / ลายมือชื่อผู้ถือบัตร) ที่เขียนชื่อของคุณด้วยฟอนต์มาร์กเกอร์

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
- `N` / `P` — เพลงถัดไป / ก่อนหน้า
- `F` — พลิกบัตร
- ปิดคีย์ลัดเหล่านี้ได้ด้วย `shortcuts: false` ใน `config.js` (ตามแนวทาง WCAG 2.1.4 สำหรับคนที่ใช้คำสั่งเสียง/คีย์บอร์ดชนกับแป้นพิมพ์)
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

## เพลง 3 เพลงที่สร้างสด และตัวควบคุมบนหน้าจอล็อก

ถ้า `music.src` ว่าง จะมีเพลงที่สร้างสดในเบราว์เซอร์ 3 เพลง กดข้ามด้วยปุ่ม ◀◀ ▶▶ บนตลับเทป (หรือ `P` / `N`): **Midnight Drive** (เพลงเดิม ใช้ `title` / `artist` ใน config),
**Rain on Tin Roof** (ช้า มีเสียงฝน) และ **Sunday Arcade** (สว่าง เร็ว) — เปลี่ยนเพลงแบบ crossfade ปรับแต่งอารมณ์ได้ที่ `TRACKS` ใน `script.js` (bpm, คอร์ด, swing, ฯลฯ)
เครื่องเล่นลงทะเบียน Media Session (ชื่อเพลง / ศิลปิน / ไอคอนบัตร + ปุ่มเล่น หยุด ก่อนหน้า ถัดไป) ให้หน้าจอล็อกและศูนย์ควบคุมของมือถือแสดงตัวควบคุมได้
(ทดสอบกับ stub ของ API เท่านั้น ยังไม่ได้ลองบนเครื่องจริง)

**จอโทรศัพท์เตี้ย (สูง ≤ 700px):** เครื่องเล่นเริ่มแบบย่อเป็นปุ่มกลมรูปตลับเทป แตะเพื่อขยายเป็นแถบ (มีปุ่มย่อกลับ) เพื่อไม่ให้บังแท็บ/ไอคอนโซเชียล

## ใช้ไฟล์เพลงของตัวเอง

1. สร้างโฟลเดอร์ `assets/` แล้ววางไฟล์เพลง เช่น `assets/song.mp3`
2. ใน `config.js` ตั้ง `music.src: "assets/song.mp3"` พร้อมแก้ `title` และ `artist` (เพลงเดียว) หรือหลายไฟล์: `music.tracks: [{ title: "A", artist: "me", src: "assets/a.mp3" }, ...]` (จะมีปุ่มข้ามเพลง; จบไฟล์แล้วไปไฟล์ถัดไป)
3. ใช้เพลงที่คุณมีสิทธิ์ใช้งานเท่านั้น ถ้า `src` ว่างจะใช้เพลง lo-fi ที่สร้างสดในเบราว์เซอร์แทน
4. ไฟล์จะยังไม่ถูกโหลดจนกว่าจะกดเล่น ถ้าหาไฟล์ไม่เจอ / เล่นไม่ได้ จะมีข้อความแจ้งแล้วสลับไปเล่นเพลง lo-fi ที่สร้างสดแทนอัตโนมัติ

## เผยแพร่ฟรีด้วย GitHub Pages

1. push โค้ดขึ้น GitHub repository
2. ไปที่ **Settings → Pages**
3. ที่ Source เลือก **Deploy from a branch** แล้วเลือก branch ที่ต้องการ โฟลเดอร์ **/ (root)** แล้วกด Save
4. รอสักครู่ เว็บจะอยู่ที่ `https://<username>.github.io/<repo>/`

## ลิขสิทธิ์ของส่วนประกอบ

- ฟอนต์ IBM Plex Sans Thai, Archivo, JetBrains Mono อยู่ภายใต้ SIL Open Font License (ดู `fonts/OFL-*.txt`); Permanent Marker อยู่ภายใต้ Apache License 2.0 (ดู `fonts/LICENSE-PermanentMarker-Apache2.txt`)
- ไฟล์ฟอนต์ใน `fonts/` ของ Archivo, JetBrains Mono และ Permanent Marker ถูกตัด (subset) / ลดแกน (instance) จากต้นฉบับของ [Fontsource](https://fontsource.org) เพื่อให้โหลดเร็วขึ้น โดยหน้าตาที่แสดงเหมือนเดิม (ไม่เปลี่ยนชื่อฟอนต์; Archivo และ JetBrains Mono ไม่มี Reserved Font Name จึงทำได้ตามสัญญาอนุญาต OFL-1.1):
  - Archivo: คงแกน `wght` 600–900 และ `wdth` 78–112% (ช่วงที่หน้านี้ใช้จริง) ตัวอักษรเฉพาะ Basic Latin + Latin-1 + เครื่องหมายวรรคตอน/สัญลักษณ์ทั่วไป (เช่น – — ‘ ’ “ ” • … € ™ ↑ ↓ −) และฟีเจอร์ OpenType ทั้งหมดที่มีในไฟล์
  - JetBrains Mono: คงแกน `wght` 400–700 ตัวอักษรชุดเดียวกับ Archivo และฟีเจอร์ครบ (รวม `calt`)
  - Permanent Marker: เหลือ Basic Latin + เครื่องหมายวรรคตอนที่ใช้ (· – — ‘ ’ “ ” • …) ตัวอักษรมีสำเนียง (é ฯลฯ) จะใช้ฟอนต์สำรองแทน
  - ถ้าแก้ `config.js` ให้ใช้น้ำหนักหรือความกว้างนอกช่วงนี้ หรืออักขระนอกชุดนี้ ให้นำไฟล์ต้นฉบับจาก Fontsource มาแทนแล้วปรับ `@font-face` ใน `style.css`
  - ฟอนต์ IBM Plex Sans Thai ไม่ได้แก้ไข
- ไอคอนแบรนด์มาจาก [Simple Icons](https://simpleicons.org) (CC0)
- `vendor/qrcode-generator.js` — [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4 โดย Kazuhiko Arase, MIT (ดู `vendor/LICENSE-qrcode-generator.txt`); "QR Code" เป็นเครื่องหมายการค้าจดทะเบียนของ DENSO WAVE
