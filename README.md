# MamoLok Presence

**แสดงเพลงและคลิปที่กำลังเล่นในเบราว์เซอร์บน Discord Desktop**  
Windows 10/11 · YouTube และ YouTube Music · เมนู 14 ภาษา · รุ่น 1.0.0

[English quick start](#english) · [วิธีติดตั้ง](#install) · [วิธีใช้งาน](#usage) · [ความเป็นส่วนตัว](#privacy) · [แก้ปัญหา](#help) · [สำหรับนักพัฒนา](#dev)

เมื่อเปิดเพลง เพื่อนที่เห็นกิจกรรมของคุณจะเห็นชื่อเพลง ศิลปินหรือช่อง และเวลาเล่นบน Discord เปิดรูปปกและลิงก์เพิ่มได้ถ้าต้องการให้เพื่อนกดฟังตาม

รุ่นนี้ตั้งค่า Discord Application ID ของ **MamoLok** มาให้แล้ว แต่ละคนใช้ Discord ที่เข้าสู่ระบบบนเครื่องตัวเองได้เลย ไม่ต้องสร้างแอปใน Developer Portal หรือกรอกโทเคน

<a id="english"></a>
## English quick start

Share YouTube and YouTube Music playback on Discord Desktop for Windows 10/11. The built-in MamoLok application ID is `1583764983765012572`. Start.cmd updates the previous default automatically and preserves the pairing key and other custom IDs.

1. Install [Node.js LTS](https://nodejs.org/) version 22 or newer. Sign in to [Discord Desktop](https://discord.com/download).
2. Extract the ZIP into a writable folder. Run **Start.cmd** and keep its window open.
3. Open `chrome://extensions/` in Chrome or `brave://extensions/` in Brave. Enable **Developer mode**, choose **Load unpacked** and select the **extension** folder next to Start.cmd.
4. Open **MamoLok Presence** from the extensions menu. Use the globe button to change the language. The popup follows your browser by default and falls back to English.
5. Turn on **Share on Discord** and refresh existing YouTube tabs. Sharing may reveal titles and channel names even for private or unlisted videos. Enabling **Show cover and link** also shares the video link. Turn sharing off to stop.

**Updating** — Stop Start.cmd, copy the new files into the existing folder and keep your private `extension/local-pairing.json`. Restart Start.cmd, reload the extension and refresh YouTube tabs. Never publish your local pairing file.

<a id="install"></a>
## ติดตั้งครั้งแรก

เตรียม [Discord Desktop](https://discord.com/download) และ [Node.js LTS](https://nodejs.org/) รุ่น 22 ขึ้นไป ตรวจรุ่นได้ด้วย `node -v` โปรแกรมใช้เฉพาะโมดูลที่มากับ Node.js จึงข้ามขั้นตอน `npm install` ได้

ส่วนขยายนี้ใช้ Manifest V3 สำหรับเบราว์เซอร์ตระกูล Chromium เลือกที่อยู่ด้านล่างตามเบราว์เซอร์ที่ใช้เปิด YouTube แล้วนำไปใช้ในขั้นตอนที่ 3

| เบราว์เซอร์ | พิมพ์ในแถบที่อยู่ |
| --- | --- |
| [Google Chrome](https://www.google.com/chrome/) | `chrome://extensions/` |
| [Brave](https://brave.com/download/) | `brave://extensions/` |

1. ดาวน์โหลด ZIP แล้วเลือก **Extract All** เก็บโฟลเดอร์ที่แตกไฟล์ไว้ในตำแหน่งที่เขียนไฟล์ได้ เช่น `D:\Apps\MamoLokPresence`
2. เปิด Discord Desktop และเข้าสู่ระบบ ดับเบิลคลิก **Start.cmd** รอข้อความ **Discord connected.** แล้วเปิดหน้าต่างนี้ค้างไว้ ย่อหน้าต่างได้
3. เปิดหน้าส่วนขยายตามตารางด้านบน เปิด **Developer mode** แล้วกด **Load unpacked** เลือกโฟลเดอร์ **extension** ที่อยู่ข้าง ๆ Start.cmd
4. กดไอคอนจิ๊กซอว์ในเบราว์เซอร์ เลือก **MamoLok Presence** แล้วเปิด **แชร์สถานะบน Discord** ถ้าเปิด YouTube ค้างอยู่ ให้รีเฟรชแท็บนั้นหนึ่งครั้ง
5. ลองเล่น [วิดีโอ](https://www.youtube.com/) หรือ [เพลง](https://music.youtube.com/) แล้วดูชื่อในส่วนขยายและในหน้าโปรไฟล์ Discord

**ครั้งถัดไป** เปิด Discord Desktop และ Start.cmd ได้เลย โปรแกรมจำการตั้งค่าไว้ ปิดตัวเชื่อมต่อได้ด้วย Ctrl+C และไม่มีการตั้งให้เริ่มพร้อม Windows

**อัปเดตจาก 0.2.x, 0.3.x หรือ 0.4.x** ปิดตัวเชื่อมต่อก่อน แล้วคัดลอกไฟล์จากรุ่นใหม่ลงในโฟลเดอร์เดิม เก็บ `extension/local-pairing.json` ของเครื่องนั้นไว้ เปิด Start.cmd ใหม่ กด Reload ที่ MamoLok Presence ในหน้าส่วนขยายของเบราว์เซอร์ แล้วรีเฟรชแท็บ YouTube เมื่อเปิด Start.cmd โปรแกรมจะเปลี่ยน ID เดิมของ MamoLok เป็น `1583764983765012572` โดยเก็บคีย์จับคู่และ ID อื่นที่ตั้งเองไว้

<a id="usage"></a>
## วิธีใช้งาน

กดปุ่มรูปโลกข้างสถานะการเชื่อมต่อเพื่อเปลี่ยนภาษา เมนูจะแสดงชื่อภาษาในภาษานั้นและจำตัวเลือกไว้ในเบราว์เซอร์ เลือก **ตามภาษาเบราว์เซอร์** เพื่อกลับไปใช้ค่าเริ่มต้น หากยังไม่มีคำแปลจะแสดงภาษาอังกฤษ

รองรับไทย อังกฤษ ญี่ปุ่น เกาหลี จีนตัวย่อ จีนตัวเต็ม สเปน โปรตุเกส (บราซิล) ฝรั่งเศส เยอรมัน อินโดนีเซีย เวียดนาม รัสเซีย และอาหรับ

ภาษาที่เลือกมีผลกับหน้าต่างส่วนขยายและข้อความแจ้งเตือนในหน้าต่างนี้ ชื่อคลิปและช่องคงตามต้นฉบับ คำอธิบายในหน้าจัดการส่วนขยายใช้ภาษาของเบราว์เซอร์ ส่วน Start.cmd ใช้ภาษาอังกฤษ

| ตัวเลือกหรือเหตุการณ์ | ผลที่คาดว่าจะเห็น |
| --- | --- |
| YouTube โหมดดู | Watching พร้อมชื่อคลิปและช่อง |
| YouTube โหมดฟัง | Listening เหมาะกับการเปิดเพลงบน YouTube ปกติ มีผลกับทุกคลิปจนกว่าจะเปลี่ยนกลับ |
| YouTube Music | Listening โดยอัตโนมัติ |
| แสดงรูปปกและลิงก์ | ส่งรูปปกพร้อมลิงก์ของคลิปปัจจุบัน กดที่รูปหรือปุ่มเพื่อเปิดคลิปได้เมื่อ Discord รองรับ |
| เล่นหลายแท็บ | เลือกแท็บที่มองเห็นก่อน แล้วเลือกแท็บที่เพิ่งเริ่มเล่นหรือเปลี่ยนสถานะ |
| กดพัก จบคลิป หรือปิดแท็บ | ล้างกิจกรรมเมื่อไม่มีแท็บอื่นกำลังเล่น |
| ไอคอนบริการ → โลโก้ | ส่งโลโก้ YouTube หรือ YouTube Music เป็นรูปเล็กแยกจากปกเพลง ตำแหน่งขึ้นอยู่กับ Discord กดโลโก้เพื่อเปิดคลิปได้เมื่อแอปรองรับ |
| ไอคอนบริการ → หน้าชื่อ | ใช้ตัวอักษร ▶ YouTube หรือ ♫ YouTube Music ในบรรทัดชื่อบริการแทนโลโก้ |
| ปิดการแชร์ | หยุดส่งข้อมูลการเล่นและขอให้ Discord ล้างกิจกรรม |

ตัวเลือก **ไอคอนบริการ** จะปรากฏเมื่อเปิด **แสดงรูปปกและลิงก์** ค่าเริ่มต้นใช้โลโก้จาก Google ตามเว็บไซต์ที่เปิด แม้เลือกโหมดฟังบน YouTube ปกติก็ยังใช้โลโก้ YouTube ถ้า Discord ไม่แสดงไอคอนเล็กในมุมมองที่ใช้ ให้ลองเลือก **หน้าชื่อ** หาก Discord ส่งข้อผิดพลาดกลับมาเมื่อใส่โลโก้ โปรแกรมจะลองใช้สัญลักษณ์หน้าชื่อและคงปกไว้ก่อน

เวลาเล่นอิงตำแหน่งและความเร็วปัจจุบันเมื่อทราบความยาวคลิป การเปลี่ยนเพลงอาจใช้เวลาหลายวินาที หาก Discord ปฏิเสธรูปแบบเต็ม โปรแกรมจะลองแบบข้อความ และลองประเภท Playing เป็นทางเลือกสุดท้าย

<a id="privacy"></a>
## ความเป็นส่วนตัว

- **เริ่มต้นด้วยการปิดแชร์และปิดลิงก์** ส่วนขยายทำงานเฉพาะ www.youtube.com และ music.youtube.com ในหน้าต่างปกติ
- เมื่อเปิดแชร์ ผู้ที่เห็นกิจกรรมบน Discord อาจเห็นชื่อและเวลาของคลิปส่วนตัวหรือคลิปที่ไม่แสดงในรายการด้วย โปรแกรมแยกสิทธิ์ของวิดีโอไม่ได้ ปิดการแชร์ก่อนดูเนื้อหาที่ต้องการเก็บเป็นส่วนตัว
- เมื่อเปิดรูปปกและลิงก์ ผู้ชมอาจเปิดวิดีโอ Unlisted ตามลิงก์ได้ เลือกกลุ่มผู้ชมใน **User Settings → Activity Privacy** ของ Discord
- ส่วนขยายส่งข้อมูลการเล่นและรหัสวิดีโอให้ตัวเชื่อมต่อบนเครื่องเดียวกันที่ `127.0.0.1:38743` ตัวเชื่อมต่อตรวจที่มาและคีย์จับคู่ แล้วส่งกิจกรรมไปยัง Discord Desktop ผ่าน IPC ไม่มีเซิร์ฟเวอร์กลางของ MamoLok
- โปรแกรมไม่เขียนประวัติการดูลงไฟล์ ข้อมูลชั่วคราวหมดอายุราว 45–47 วินาทีหลังขาดการอัปเดต กิจกรรมที่ Discord ได้รับอยู่ภายใต้ระบบและการตั้งค่าของ Discord
- **เก็บ `extension/local-pairing.json` ไว้เฉพาะเครื่อง** โปรแกรมสร้างคีย์สุ่มใหม่สำหรับแต่ละโฟลเดอร์ที่ติดตั้งครั้งแรก ห้ามแนบไฟล์นี้ในรายงานปัญหา หรือส่งต่อโฟลเดอร์ที่ผ่านการใช้งานแล้ว

<a id="help"></a>
## แก้ปัญหา

| อาการ | วิธีตรวจ |
| --- | --- |
| เปิด Start.cmd ไม่ได้ | ตรวจว่าแตก ZIP แล้ว ติดตั้ง Node.js LTS และตรวจรุ่นด้วย `node -v` หรือเปิด PowerShell ในโฟลเดอร์แล้วรัน `node .\bridge\start.mjs` เพื่อดูข้อความ |
| รอ Discord | เปิดแอป Discord Desktop บน Windows และเข้าสู่ระบบ เปิด Discord ในเว็บอย่างเดียวใช้ไม่ได้ ใช้สิทธิ์ผู้ใช้ปกติกับทั้งสองโปรแกรม |
| ออฟไลน์ หรือ EADDRINUSE | เปิด Start.cmd เพียงหน้าต่างเดียว ใช้ตัวเชื่อมต่อกับส่วนขยายจากโฟลเดอร์เดียวกัน |
| เชื่อมต่อแล้วแต่ไม่พบเพลง | ตรวจสวิตช์แชร์และสิทธิ์เข้าถึง YouTube ของส่วนขยาย รีเฟรชแท็บแล้วกดเล่น รอให้โฆษณาจบ |
| ขึ้นชื่อในส่วนขยาย แต่เพื่อนไม่เห็น | ตรวจการแชร์กิจกรรมของ Discord ทั้งระดับบัญชีและระดับเซิร์ฟเวอร์ |
| คีย์จับคู่เสียหายหรือต้องการเปลี่ยนคีย์ | ปิดตัวเชื่อมต่อ รัน `node .\bridge\setup.mjs` ใน PowerShell ตอบ y เมื่อถามยืนยัน แล้วกด Enter เพื่อใช้ MamoLok จากนั้นเปิด Start.cmd กด Reload ที่ส่วนขยาย แล้วรีเฟรช YouTube |
| ถอนการติดตั้ง | ปิดแชร์ กด Ctrl+C ในหน้าต่างตัวเชื่อมต่อ กด Remove ที่ส่วนขยาย แล้วลบโฟลเดอร์โปรแกรม |

<a id="dev"></a>
## สำหรับนักพัฒนา

- `bridge/config.mjs` กำหนดค่าเริ่มต้นใน `DEFAULT_CLIENT_ID` เก็บ ID เป็นข้อความเพื่อรักษาตัวเลขให้ครบ หากต้องการใช้แอปอื่นเฉพาะเครื่อง รัน `npm.cmd run setup` และกรอก Application ID ของแอปนั้น
- `bridge/` จัดการการจับคู่ HTTP ในเครื่องและ Discord RPC
- `extension/catalog.js` เก็บคำแปลในเครื่อง ส่วน `extension/language.js` จับคู่ภาษาของเบราว์เซอร์ และ `extension/_locales/` เก็บคำอธิบายส่วนขยาย
- `extension/` มีส่วนขยาย Manifest V3 สคริปต์ตรวจการเล่นและหน้าตั้งค่า
- `tests/` ทดสอบการติดตั้ง การเลือกกิจกรรม การตรวจคำขอ และการเชื่อมต่อ Discord จำลอง

ตรวจโค้ดจากโฟลเดอร์ที่มี package.json

```powershell
npm.cmd test
npm.cmd run check
```

ก่อนเผยแพร่ ให้ลองเล่น หยุด เปลี่ยนเพลง ปิดแท็บ และตรวจการแสดงผลใน Discord Desktop บน Windows ด้วย หน้าเว็บและการแสดงผลของ Discord อาจเปลี่ยนตามรุ่นได้

### จัดไฟล์แจกบน GitHub

ใช้ ZIP ต้นฉบับหรือสร้างจาก Git หลังตรวจไฟล์และ commit แล้ว หลีกเลี่ยงการลากโฟลเดอร์ที่ใช้งานจริงขึ้นเว็บโดยตรง ตรวจว่าไม่มีคีย์จับคู่ ไฟล์ .env, Client Secret หรือโทเคนในไฟล์และประวัติที่กำลังจะเผยแพร่ การเพิ่ม .gitignore ไม่ลบไฟล์ที่เคย commit ไปแล้ว

```powershell
git ls-files -- extension/local-pairing.json .presence-config.json .env
```

หากคำสั่งแสดงชื่อไฟล์ ให้ตรวจและนำข้อมูลส่วนตัวออกก่อนเผยแพร่ เมื่อพร้อมแล้วให้สร้าง ZIP จาก commit ที่ต้องการ

```powershell
git archive --format=zip --prefix=MamoLokPresence/ --output=MamoLok-Presence-v1.0.0.zip HEAD
```

### เอกสารอ้างอิง

- [Discord Rich Presence และ Application ID](https://docs.discord.com/developers/discord-social-sdk/development-guides/setting-rich-presence)
- [Discord IPC และ SET_ACTIVITY](https://docs.discord.com/developers/topics/rpc)
- [การมองเห็นกิจกรรมบน Discord](https://support.discord.com/hc/en-us/articles/7931156448919-Activity-Sharing-on-Discord-FAQ)
- [การโหลดและอัปเดตส่วนขยายใน Chrome](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world)
- [การกำหนดรหัสส่วนขยาย Chromium](https://developer.chrome.com/docs/extensions/reference/manifest/key)

MamoLok Presence เป็นโปรเจกต์อิสระของ MamoLok Dev พัฒนาสำหรับใช้งานร่วมกับ YouTube, YouTube Music และ Discord Desktop
