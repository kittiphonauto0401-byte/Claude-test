# Bio Link Page

หน้าโปรไฟล์ส่วนตัวสไตล์ gun.lol — HTML / CSS / JavaScript ล้วน ไม่ต้อง build และไม่ต้องติดตั้งอะไร
มีหน้า "click to enter", เพลงพื้นหลัง, ธีมสี 5 แบบ, แท็บ Links / Projects / About, การ์ดสถานะ Discord และสถิติ GitHub

## แก้ข้อมูลของตัวเอง

แก้ที่ไฟล์ **`config.js`** ไฟล์เดียว (ในไฟล์มีคอมเมนต์ภาษาไทยอธิบายทุกช่อง) ไม่ต้องแตะ HTML / CSS / `script.js`

| ช่อง | ใช้ทำอะไร |
| --- | --- |
| `name`, `handle`, `uid`, `verified`, `avatar` | ชื่อ, @handle, เลข ID, ติ๊กถูก, รูปโปรไฟล์ (ว่าง = สร้างให้อัตโนมัติ) |
| `bio` | ข้อความพิมพ์ดีดใต้ชื่อ |
| `location`, `timezone`, `pronouns` | ที่อยู่, เขตเวลา (นาฬิกาสด), สรรพนาม |
| `badges` | แบดจ์อีโมจิพร้อมคำอธิบาย |
| `socials` | ไอคอนโซเชียล |
| `links` | ปุ่มลิงก์กว้างในแท็บ Links |
| `projects` | การ์ดโปรเจกต์ในแท็บ Projects (ใส่ `repo: "เจ้าของ/ชื่อ"` เพื่อดึงดาว ★ และภาษาจาก GitHub; ว่าง = ซ่อนแท็บ) |
| `github` | username GitHub สำหรับแสดงจำนวน repo / followers / ปีที่สมัครในแท็บ About (ว่าง = ซ่อน) |
| `about` | ข้อความแนะนำตัว, สถิติ, skills, fun facts |
| `discord` | Discord User ID สำหรับการ์ดสถานะสด |
| `music` | ชื่อเพลง, ไฟล์เพลง, ระดับเสียง, autoplay |
| `background` | รูป / วิดีโอพื้นหลัง |
| `theme` | `violet` / `ocean` / `rose` / `emerald` / `sunset` |

ข้อมูลจาก GitHub API จะถูกแคชในเบราว์เซอร์ 10 นาที ถ้าดึงไม่ได้ (เช่น โดนจำกัดโควตา) ส่วนนั้นจะถูกซ่อนเงียบๆ

## ดูตัวอย่างระหว่างแก้

เปิด `index.html` ในเบราว์เซอร์ได้เลย หรือรันเซิร์ฟเวอร์ในเครื่อง:

```
python3 -m http.server 8000
```

- เติม `#enter` ท้าย URL (เช่น `index.html#enter`) เพื่อข้ามหน้า splash
- เติม `?demo` ท้าย URL เพื่อดูการ์ด Discord แบบตัวอย่าง

## คีย์ลัด

- `M` — ปิด/เปิดเสียง
- `K` — เล่น/หยุดเพลง

## แสดงสถานะ Discord จริง (Lanyard)

1. เข้าเซิร์ฟเวอร์ Discord ของ Lanyard: https://discord.gg/lanyard (ต้องอยู่ในเซิร์ฟเวอร์นี้ Lanyard ถึงจะมองเห็นสถานะของคุณ)
2. เปิด Discord → Settings → Advanced → เปิด **Developer Mode**
3. คลิกขวาที่ชื่อตัวเอง → **Copy User ID**
4. ใส่ใน `config.js`: `discord: { id: "ID ที่คัดลอกมา" }`

## ใช้ไฟล์เพลงของตัวเอง

1. สร้างโฟลเดอร์ `assets/` แล้ววางไฟล์เพลง เช่น `assets/song.mp3`
2. ใน `config.js` ตั้ง `music.src: "assets/song.mp3"` พร้อมแก้ `title` และ `artist`
3. ใช้เพลงที่คุณมีสิทธิ์ใช้งานเท่านั้น ถ้า `src` ว่างจะใช้เพลง lo-fi ที่สร้างสดในเบราว์เซอร์แทน

## เผยแพร่ฟรีด้วย GitHub Pages

1. push โค้ดขึ้น GitHub repository
2. ไปที่ **Settings → Pages**
3. ที่ Source เลือก **Deploy from a branch** แล้วเลือก branch ที่ต้องการ โฟลเดอร์ **/ (root)** แล้วกด Save
4. รอสักครู่ เว็บจะอยู่ที่ `https://<username>.github.io/<repo>/`

## ลิขสิทธิ์ของส่วนประกอบ

- ฟอนต์ Outfit, Noto Sans Thai, JetBrains Mono อยู่ภายใต้ SIL Open Font License (ดู `fonts/OFL-*.txt`)
- ไอคอนแบรนด์มาจาก [Simple Icons](https://simpleicons.org) (CC0)
