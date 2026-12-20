# MamoLok Presence

**แสดงเพลงและคลิปที่กำลังเล่นในเบราว์เซอร์บน Discord Desktop**  
Windows 10/11 · YouTube และ YouTube Music · เมนู 14 ภาษา · รุ่น 1.0.2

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

**Discord display** — The bridge sends the active platform as the activity name and requests Watching YouTube, Listening to YouTube or Listening to YouTube Music. Discord controls the wording and final display. If the client ignores the name override, the registered name MamoLok may appear. The cover no longer carries a separate platform label. The existing Inline option suppresses the badge and its former symbol line is omitted. Switching tabs follows the normal playback update interval.

**Playback preview** — With sharing and Show cover and link enabled, the open popup loads the same YouTube thumbnail as the Discord activity from i.ytimg.com. The square frame crops the center of the image. The original play or headphones icon appears while loading, on failure, or when the activity has no cover. Hide icon only controls the small Discord badge.

**Mood picker** — Enable Show cover and link and choose Logo. Click the badge on the player in the extension popup to choose a mood or restore the platform logo. Choose **Hide icon** to remove the small Discord badge while keeping the cover and track details. The crossed-out picture stays clickable in the extension and needs no Discord upload. The choice is saved locally across tracks and restarts. Inline mode and hidden covers suppress the badge on Discord. The menu is available in the extension only.

This icon edition uses local MamoLok SVGs in the popup. The application owner must first upload the six PNG files in the accompanying discord folder as Rich Presence assets, keeping the filenames without extensions as keys. Each custom Discord application ID needs its own uploads.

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
| YouTube โหมดดู | Watching YouTube พร้อมชื่อคลิปและช่อง |
| YouTube โหมดฟัง | Listening to YouTube เหมาะกับการเปิดเพลงบน YouTube ปกติ มีผลกับทุกคลิปจนกว่าจะเปลี่ยนกลับ |
| YouTube Music | Listening to YouTube Music โดยอัตโนมัติ |
| แสดงรูปปกและลิงก์ | ส่งรูปปกพร้อมลิงก์ของคลิปปัจจุบัน กดที่รูปหรือปุ่มเพื่อเปิดคลิปได้เมื่อ Discord รองรับ |
| เล่นหลายแท็บ | เลือกแท็บที่มองเห็นก่อน แล้วเลือกแท็บที่เพิ่งเริ่มเล่นหรือเปลี่ยนสถานะ |
| กดพัก จบคลิป หรือปิดแท็บ | ล้างกิจกรรมเมื่อไม่มีแท็บอื่นกำลังเล่น |
| ไอคอนบริการ → โลโก้ | ส่งโลโก้ YouTube หรือ YouTube Music เป็นรูปเล็กแยกจากปกเพลง ตำแหน่งขึ้นอยู่กับ Discord กดโลโก้เพื่อเปิดคลิปได้เมื่อแอปรองรับ |
| ไอคอนบริการ → หน้าชื่อ | ซ่อนป้ายมุมปกและเว้นบรรทัดชื่อบริการเดิมออก รวมถึงสัญลักษณ์ ▶ หรือ ♫ |
| ปิดการแชร์ | หยุดส่งข้อมูลการเล่นและขอให้ Discord ล้างกิจกรรม |

**สำหรับเจ้าของแอป Discord** อัปโหลด PNG ทั้ง 6 ภาพในโฟลเดอร์ discord ที่มาพร้อมชุดไอคอนเป็น Rich Presence Art Assets ของ Application ID ที่ใช้ ตั้งชื่อให้ตรงกับชื่อไฟล์โดยตัด .png ออก ผู้ใช้ที่ใช้ ID เดียวกันไม่ต้องอัปโหลดซ้ำ

**ตัวอย่างรูปปก** เมื่อเปิดแชร์และเปิดแสดงรูปปกและลิงก์ หน้าต่างส่วนขยายจะโหลดภาพเดียวกับที่ส่งให้ Discord จาก i.ytimg.com โดยตัดภาพตรงกลางให้เต็มกรอบสี่เหลี่ยม ระหว่างโหลด เมื่อโหลดไม่สำเร็จ หรือเมื่อไม่ได้แชร์รูปปก จะแสดงไอคอนเล่นหรือหูฟังตามเดิม

**อารมณ์** — เปิด **แสดงรูปปกและลิงก์** แล้วเลือก **โลโก้** กดไอคอนมุมขวาล่างของภาพในส่วนขยายเพื่อเลือกอารมณ์หรือคืนโลโก้เดิม เลือก **ซ่อนไอคอน** เพื่อซ่อนป้ายมุมปกบน Discord โดยยังคงรูปปกและข้อมูลเพลง กดรูปภาพขีดทับในส่วนขยายเพื่อเปิดเมนูอีกครั้ง การเลือกจะบันทึกไว้ในเบราว์เซอร์แม้ปิดโปรแกรมหรือเปลี่ยนเพลง หากเลือกไอคอนแบบหน้าชื่อหรือปิดการแชร์รูปปก ระบบจะเก็บค่าที่เลือกไว้โดยไม่ส่งรูปอารมณ์ไปยัง Discord

ตัวเลือก **ไอคอนบริการ** จะปรากฏเมื่อเปิด **แสดงรูปปกและลิงก์** ค่าเริ่มต้นใช้โลโก้จาก Google ตามเว็บไซต์ที่เปิด แม้เลือกโหมดฟังบน YouTube ปกติก็ยังใช้โลโก้ YouTube หาก Discord ปฏิเสธไอคอนเล็ก โปรแกรมจะลองส่งรูปปกและลิงก์โดยไม่มีป้ายมุมปก

โปรแกรมส่งชื่อแพลตฟอร์มตามแท็บที่กำลังเล่น การแสดงผลจริงขึ้นอยู่กับ Discord หากแอปไม่ใช้ชื่อที่ส่งไป อาจยังเห็นชื่อ MamoLok ที่ลงทะเบียนไว้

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
git archive --format=zip --prefix=MamoLokPresence/ --output=MamoLok-Presence-v1.0.2.zip HEAD
```

### เอกสารอ้างอิง

- [Discord Rich Presence และ Application ID](https://docs.discord.com/developers/discord-social-sdk/development-guides/setting-rich-presence)
- [Discord IPC และ SET_ACTIVITY](https://docs.discord.com/developers/topics/rpc)
- [การมองเห็นกิจกรรมบน Discord](https://support.discord.com/hc/en-us/articles/7931156448919-Activity-Sharing-on-Discord-FAQ)
- [การโหลดและอัปเดตส่วนขยายใน Chrome](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world)
- [การกำหนดรหัสส่วนขยาย Chromium](https://developer.chrome.com/docs/extensions/reference/manifest/key)

MamoLok Presence เป็นโปรเจกต์อิสระของ MamoLok Dev พัฒนาสำหรับใช้งานร่วมกับ YouTube, YouTube Music และ Discord Desktop
