# คู่มือและรายการปลั๊กอิน/สกิลสำหรับย้ายเครื่อง (Plugins & Skills Migration Guide)
**ระบบ:** IMH IT E-Service Portal & Antigravity Agent Configuration  
**เวอร์ชันเอกสาร:** 1.0 (ปรับปรุงล่าสุด: 20 พฤศจิกายน 2569)  
**เป้าหมาย:** สรุปรายการปลั๊กอินและสกิลทั้งหมดที่มีในระบบ พร้อมขั้นตอนการย้ายไปติดตั้งบนเครื่องใหม่ให้ทำงานได้ 100% ไม่มีปัญหา

---

## 📌 1. ภาพรวมโครงสร้างการจัดเก็บ (Directory Architecture)

การทำงานของ Antigravity / Gemini Agent บน Windows จะจัดเก็บการตั้งค่า ปลั๊กอิน และสกิลไว้ที่โฟลเดอร์ผู้ใช้ส่วนกลาง (Global User Profile):

```text
C:\Users\<USERNAME>\.gemini\
├── config\
│   ├── config.json           <- บันทึกรายการ Marketplace Plugins และ User Settings
│   ├── plugins\              <- โฟลเดอร์ติดตั้ง Plugins พร้อม dependencies (Superpowers, Flutter, Chrome DevTools ฯลฯ)
│   ├── skills\               <- โฟลเดอร์ Custom Skills (Ponytail, Obsidian, UI/UX Pro Max ฯลฯ)
│   └── sidecars\             <- คอนฟิกบริการเสริม (Android, Swarm Board)
└── antigravity\              <- ข้อมูล App Data และ Workspaces State
```

---

## 📦 2. รายชื่อ Marketplace Plugins (ติดตั้งผ่าน Antigravity Marketplace)

รายการปลั๊กอินทางการที่บันทึกอยู่ในไฟล์ `config.json` มีทั้งหมด **9 ปลั๊กอิน**:

| ลำดับ | ชื่อปลั๊กอิน (Plugin Name) | รหัส Marketplace ID | ประโยชน์และขอบเขตงาน |
|:---:|:---|:---|:---|
| 1 | **Superpowers** | `antigravity-plugins-partners/plugin/superpowers` | สกิลวิศวกรรมซอฟต์แวร์ขั้นสูง (TDD, Debugging, Brainstorming, Code Review, Worktrees) |
| 2 | **Chrome DevTools** | `antigravity-plugins-official/plugin/chrome-devtools-plugin` | ดีบักเว็บเพจ ตรวจสอบประสิทธิภาพ LCP/CWV และ Automation ผ่าน Puppeteer |
| 3 | **Modern Web Guidance** | `antigravity-plugins-official/plugin/modern-web-guidance-plugin` | กฎเกณฑ์และมาตรฐานการพัฒนาเว็บยุคใหม่ (HTML5, Modern CSS, Web APIs) |
| 4 | **Flutter & Dart** | `antigravity-plugins-official/plugin/flutter` | ชุดเครื่องมือพัฒนาและตรวจสอบแอปพลิเคชัน Flutter และภาษา Dart |
| 5 | **Android CLI** | `antigravity-plugins-official/plugin/android-cli-plugin` | จัดการ Android SDK, จัดการ Device Hub และ Compose Preview |
| 6 | **Figma** | `antigravity-plugins-partners/plugin/figma` | เชื่อมต่อ Figma แปลง Design เป็นโค้ด และจัดการ Design Tokens |
| 7 | **Canva** | `antigravity-plugins-partners/plugin/canva` | ตรวจสอบและบริหารจัดการงานดีไซน์ Canva ผ่าน MCP |
| 8 | **Linear** | `antigravity-plugins-partners/plugin/linear` | จัดการ Issues, Tasks และโครงการบน Linear |
| 9 | **Mobbin** | `antigravity-plugins-partners/plugin/mobbin` | คลังหน้าจอ UI จริงกว่า 600,000+ หน้าจอ สำหรับอ้างอิงการออกแบบ UI/UX |

---

## ⚡ 3. รายชื่อ Custom Skills (จัดเก็บใน `~/.gemini/config/skills/`)

รายการสกิลสำหรับสั่งงานเอเจนต์ (ครอบคลุมทั้ง Ponytail, Obsidian, เครื่องมือ Fullstack, UI/UX และ Utility):

### 3.1 สกิลด้านประสิทธิภาพและการเขียนโค้ด (Coding & Development)
- **`ponytail`** (ระดับ full): สไตล์ Lazy Senior Dev เขียนโค้ดสั้นที่สุด YAGNI ไม่สร้างโค้ดส่วนเกิน *(ที่มา: `DietrichGebert/ponytail`)*
- **`ponytail-review`**: สแกน Git diff ล่าสุดเพื่อหาจุด Over-engineering ที่ตัดทิ้งได้
- **`ponytail-audit`**: ตรวจจับความซ้ำซ้อนและ dependencies ที่ไม่ได้ใช้
- **`ponytail-debt` / `ponytail-gain` / `ponytail-help`**: ติดตาม technical debt และดูคำแนะนำ
- **`code-quality-review`**: ตรวจสอบคุณภาพโค้ดตามมาตรฐาน Clean Code
- **`token-efficient-coding` & `token-saver`**: ประหยัดโทเค็นและตอบอย่างกระชับ
- **`backend-development`**: สกิลผู้เชี่ยวชาญ Node.js/Express, MySQL, SQLite, REST API
- **`frontend-ui-design` & `react-frontend-expert`**: สกิลผู้เชี่ยวชาญ React 19, Tailwind CSS v4
- **`ui-ux-pro-max`**: คลังดีไซน์ UI/UX มี 80 สไตล์ และ 192 ชุดสีมาตรฐาน
- **`ui-styling`**: ออกแบบคอมโพเนนต์และการจัดเลย์เอาต์หน้าจอ

### 3.2 สกิลโน้ตและความรู้ (Note Taking & Productivity)
- **`obsidian`**: สั่งงานและอ่านเขียน Obsidian Vault ผ่าน Official CLI *(ที่มา: `obsidianmd`)*
- **`notion`**: จัดการเพจและฐานข้อมูล Notion ผ่าน API
- **`apple-notes` & `apple-reminders` & `bear-notes`**: ซิงค์โน้ตและแจ้งเตือนบน macOS
- **`trello`**: จัดการบอร์ดการทำงาน Trello

### 3.3 สกิลการจัดการระบบและความปลอดภัย (System & Security)
- **`it-support`**: วิเคราะห์และแก้ปัญหาทางเทคนิคและโครงสร้างพื้นฐานไอที
- **`web-security`**: ตรวจสอบช่องโหว่ OWASP Top 10, XSS, CSRF, JWT, Password Hashing
- **`healthcheck`**: ตรวจสอบความปลอดภัยเครื่องแม่ข่ายและพอร์ตบริการ
- **`github` & `gh-issues`**: จัดการ GitHub Repos, PRs, Issues และ CI
- **`work-summary`**: สรุปรายงานการทำงานประจำวันอัตโนมัติ

---

## 🚀 4. ขั้นตอนการย้ายเครื่องแบบไม่มีปัญหา (Migration Steps)

### วิธีที่ 1: การสำรองและกู้คืนโดยตรง (แนะนำที่สุด - เร็วและตรง 100%)
เนื่องจาก Antigravity และ Gemini จัดเก็บการตั้งค่าและสกิลเป็นไฟล์ปกติ จึงสามารถคัดลอกทั้งโฟลเดอร์ข้ามเครื่องได้ทันที:

#### ขั้นตอนที่เครื่องเดิม:
1. เปิด PowerShell แล้วรันคำสั่งบีบอัดโฟลเดอร์ Config เป็นไฟล์ Zip:
```powershell
Compress-Archive -Path "$HOME\.gemini\config\*" -DestinationPath "$HOME\Desktop\gemini_config_backup.zip" -Force
```
2. นำไฟล์ `gemini_config_backup.zip` ไปยังเครื่องใหม่ (ผ่าน Flash Drive หรือ Cloud Drive)

#### ขั้นตอนที่เครื่องใหม่:
1. ติดตั้ง Antigravity / Gemini CLI บนเครื่องใหม่
2. เปิด PowerShell แล้วแตกไฟล์กลับเข้าไปที่โฟลเดอร์เป้าหมาย:
```powershell
New-Item -ItemType Directory -Force -Path "$HOME\.gemini\config"
Expand-Archive -Path "$HOME\Desktop\gemini_config_backup.zip" -DestinationPath "$HOME\.gemini\config" -Force
```
3. เปิด Antigravity ขึ้นมาใหม่ ปลั๊กอินและสกิลทั้งหมดจะกลับมาทำงานครบถ้วนทันที

---

### วิธีที่ 2: การติดตั้งใหม่ผ่านคำสั่ง (Fresh Installation Script)

หากต้องการติดตั้งเฉพาะสกิลสำคัญจากต้นทาง (GitHub / NPM) โดยตรงบนเครื่องใหม่:

#### 1. ติดตั้ง Ponytail Skills (6 สกิล):
```powershell
python -c "
import urllib.request, json, os
base_url = 'https://api.github.com/repos/DietrichGebert/ponytail/contents/skills'
headers = {'User-Agent': 'Mozilla/5.0'}
dest_base = os.path.expanduser('~/.gemini/config/skills')
req = urllib.request.Request(base_url, headers=headers)
with urllib.request.urlopen(req) as r: items = json.loads(r.read().decode())
for item in items:
    if item['type'] == 'dir':
        d = os.path.join(dest_base, item['name'])
        os.makedirs(d, exist_ok=True)
        r_sub = urllib.request.Request(item['url'], headers=headers)
        with urllib.request.urlopen(r_sub) as rs: sub = json.loads(rs.read().decode())
        for sf in sub:
            if sf.get('download_url'):
                df = os.path.join(d, sf['name'])
                with urllib.request.urlopen(urllib.request.Request(sf['download_url'], headers=headers)) as rd:
                    with open(df, 'wb') as f: f.write(rd.read())
print('Ponytail installed!')
"
```

#### 2. ติดตั้ง Obsidian Skills (7 สกิลทางการ):
```powershell
python -c "
import urllib.request, json, os
base_url = 'https://api.github.com/repos/obsidianmd/obsidian-skills/contents/plugins/obsidian/skills'
headers = {'User-Agent': 'Mozilla/5.0'}
dest_base = os.path.expanduser('~/.gemini/config/skills')
req = urllib.request.Request(base_url, headers=headers)
with urllib.request.urlopen(req) as r: items = json.loads(r.read().decode())
for item in items:
    if item['type'] == 'dir':
        d = os.path.join(dest_base, item['name'])
        os.makedirs(d, exist_ok=True)
        r_sub = urllib.request.Request(item['url'], headers=headers)
        with urllib.request.urlopen(r_sub) as rs: sub = json.loads(rs.read().decode())
        for sf in sub:
            if sf.get('download_url'):
                df = os.path.join(d, sf['name'])
                with urllib.request.urlopen(urllib.request.Request(sf['download_url'], headers=headers)) as rd:
                    with open(df, 'wb') as f: f.write(rd.read())
print('Obsidian skills installed!')
"
```

---

## 🛠️ 5. สิ่งที่ต้องมีในเครื่องใหม่ (Prerequisites Checklist)

เพื่อให้ปลั๊กอินและสคริปต์ทำงานได้ลื่นไหล เครื่องใหม่ควรติดตั้งโปรแกรมพื้นฐานดังนี้:

- [x] **Node.js** (เวอร์ชัน 20 หรือ 22 LTS แนะนำ) — จำเป็นสำหรับรัน Frontend (Vite), Backend (Express/SQLite) และ Lifecycle Hooks
- [ ] **Git for Windows** — ควบคุมเวอร์ชันคลังโค้ดและ Git Credential Manager
- [ ] **Python 3.10+** — สำหรับสคริปต์ Automation และการจัดการไฟล์
- [ ] **VS Code** หรือ IDE ที่รองรับ Antigravity Extension
- [ ] **Obsidian Desktop** *(หากต้องการใช้คำสั่ง Obsidian CLI)*
