# MamoLok Presence

Show what you're watching or listening to on YouTube and YouTube Music in your Discord profile.

Windows 10/11 · Chrome & Brave · 14 languages

**[Download MamoLok Presence](https://github.com/mamolok/MamoLok-Presence/releases/latest)**

[English](#english) · [ภาษาไทย](#install)

<a id="english"></a>

## English

### Requirements

- Windows 10 or 11
- [Discord Desktop](https://discord.com/download)
- [Node.js LTS](https://nodejs.org/) (version 22 or newer)
- Google Chrome or Brave

The Discord application is preconfigured. No custom Application ID, Discord token or `npm install` is required.

### Installation

1. Download the ZIP from the latest release and extract it into a writable folder.
2. Open Discord Desktop and sign in. Double-click **Start.cmd** and keep its window open.
3. Open your browser's extensions page:
   - Chrome — `chrome://extensions/`
   - Brave — `brave://extensions/`
4. Enable **Developer mode**, click **Load unpacked** and select the **extension** folder next to Start.cmd.
5. Open **MamoLok Presence** from the extensions menu and enable **Share on Discord**. Refresh any open YouTube tabs.

### Usage

- Play a video or song. Discord will show its title, channel or artist, and playback progress when available.
- Choose **Watch** or **Listen** for YouTube. YouTube Music automatically uses Listening.
- Enable **Show cover and link** to share the thumbnail and video link.
- Use the globe button to switch between 14 languages. The extension follows your browser language by default.
- Keep Discord Desktop and Start.cmd running. Turn off sharing or close Start.cmd to stop.

If no activity appears, check Discord's activity privacy settings and refresh YouTube.

**Privacy:** Playback is shared locally with Discord Desktop, without a MamoLok server. Sharing is off by default. Private or unlisted video titles may be visible when sharing is enabled, and unlisted videos may be accessible through shared links. Turn sharing off before playing content you want to keep private. Keep `extension/local-pairing.json` private.

---

<a id="install"></a>

## ภาษาไทย

แสดงเพลงและคลิปที่กำลังเล่นบน YouTube และ YouTube Music ในโปรไฟล์ Discord

### สิ่งที่ต้องมี

- Windows 10 หรือ 11
- [Discord Desktop](https://discord.com/download)
- [Node.js LTS](https://nodejs.org/) รุ่น 22 ขึ้นไป
- Google Chrome หรือ Brave

โปรแกรมตั้งค่า Discord Application ID มาให้แล้ว ไม่ต้องกรอก ID, Token หรือรัน `npm install`

### วิธีติดตั้ง

1. [ดาวน์โหลด ZIP](https://github.com/mamolok/MamoLok-Presence/releases/latest) แล้วแตกไฟล์ในโฟลเดอร์ที่เขียนไฟล์ได้
2. เปิด Discord Desktop และเข้าสู่ระบบ ดับเบิลคลิก **Start.cmd** แล้วเปิดหน้าต่างนี้ค้างไว้
3. เปิดหน้าจัดการส่วนขยายของเบราว์เซอร์
   - Chrome — `chrome://extensions/`
   - Brave — `brave://extensions/`
4. เปิด **Developer mode** กด **Load unpacked** แล้วเลือกโฟลเดอร์ **extension** ที่อยู่ข้าง Start.cmd
5. เปิด **MamoLok Presence** จากเมนูส่วนขยาย เปิด **แชร์สถานะบน Discord** และรีเฟรชแท็บ YouTube ที่เปิดอยู่

### วิธีใช้งาน

- เปิดเพลงหรือคลิปเพื่อแสดงชื่อ ช่องหรือศิลปิน และเวลาเล่นบน Discord เมื่อมีข้อมูล
- เลือกโหมด **ดู** หรือ **ฟัง** สำหรับ YouTube ส่วน YouTube Music ใช้โหมดฟังอัตโนมัติ
- เปิด **แสดงรูปปกและลิงก์** หากต้องการแชร์รูปปกและลิงก์คลิป
- กดปุ่มรูปโลกเพื่อเปลี่ยนภาษา รองรับ 14 ภาษา และใช้ภาษาของเบราว์เซอร์เป็นค่าเริ่มต้น
- เปิด Discord Desktop และ Start.cmd ค้างไว้ ปิดแชร์หรือปิด Start.cmd เมื่อต้องการหยุดใช้งาน

หากไม่ขึ้นสถานะ ให้ตรวจการตั้งค่าการแชร์กิจกรรมใน Discord แล้วรีเฟรช YouTube

**ความเป็นส่วนตัว** โปรแกรมส่งสถานะผ่าน Discord Desktop บนเครื่องโดยไม่มีเซิร์ฟเวอร์กลางของ MamoLok ค่าเริ่มต้นปิดการแชร์ เมื่อเปิดแชร์ อาจแสดงชื่อคลิปส่วนตัวหรือคลิปที่ไม่แสดงในรายการ และลิงก์ที่แชร์อาจทำให้ผู้อื่นเปิดคลิปที่ไม่แสดงในรายการได้ ปิดแชร์ก่อนเปิดเนื้อหาที่ต้องการเก็บเป็นส่วนตัว และเก็บไฟล์ `extension/local-pairing.json` ไว้เฉพาะเครื่อง

---

Developed by [MamoLok Dev](https://github.com/mamolok).
