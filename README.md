# 樂湁設計｜網站重新設計

繁體中文響應式品牌網站，使用 Sass 縮排語法、原生 JavaScript、JSON 作品資料與 Swiper 相簿。

## 專案分類

```text
lsdesign16-redesign/
├── index.html                 # 網站入口
├── package.json               # 開發與編譯指令
├── package-lock.json
├── README.md
├── assets/                    # 瀏覽器使用的素材
│   ├── css/styles.css         # Sass 編譯結果
│   ├── js/main.js             # 網頁互動
│   ├── icons/favicon.svg
│   ├── images/
│   │   ├── hero/              # 首頁輪播
│   │   ├── studio/            # 品牌介紹
│   │   └── projects/          # 每個專案一個相簿資料夾
│   └── vendor/swiper/         # Swiper 第三方套件
├── src/sass/                  # 自訂 Sass 原始檔
├── data/projects.json         # 網站實際載入的作品資料
├── docs/                      # 圖片、作品、匯入來源說明
└── tools/import-projects.py   # 原站作品匯入工具
```

## 本機預覽

在專案根目錄執行 `npm run preview`（需要 Python 3），開啟 http://localhost:8080 。也可以使用 VS Code Live Server。作品由 fetch 載入 JSON，請透過 HTTP 預覽。

## 調整 Sass

```sh
npm install
npm run css:watch
```

所有自訂樣式皆使用 `.sass` 縮排語法，入口 `src/sass/styles.sass`。單次編譯執行 `npm run css`，輸出 `assets/css/styles.css`。

- `_tokens.sass`：顏色、字體與 RWD 斷點。
- `_base.sass`：基礎樣式與回頂端按鈕。
- `_header.sass`、`_hero.sass`：半透明導覽與滿版首頁輪播。
- `_sections.sass`：作品相簿、流程、聯絡與頁尾。
- `_responsive.sass`：手機、平板版面與減少動態設定。

不要直接修改編譯後 CSS；第三方 Swiper 套件保留官方發佈格式。調整手機斷點時也需同步修改 main.js 的 701px media query。

## 新增作品

將照片放入 `assets/images/projects/新專案英文名稱/`，在 `data/projects.json` 新增作品與 images 清單，即會自動建立卡片與 Swiper 相簿，不需修改 HTML。

詳見 [作品管理說明](docs/projects.md)、[圖片分類](docs/images.md)、[匯入來源對照](docs/import-report.md)。目前有 15 個作品、276 張照片；新莊 S 宅原站相簿 404，僅有封面，其餘 14 個完整相簿。

## 功能與預覽狀態

首頁每 5 秒自動切換，可暫停／繼續；滑鼠移入輪播暫停，系統設定減少動態時預設停用自動播放。半透明 header 疊於滿版照片上；所有裝置捲動超過 150px 後固定於頂端，以 280ms 輕滑入，回到 150px 以內恢復原本位置；減少動態設定會停用動畫。捲動超過 400px 後顯示回頂端按鈕。社群圖示僅保留於頁尾。

相簿橫式照片使用 cover，直式與正方形使用 contain。聯絡表單會開啟使用者的郵件程式，帶入收件人 Lsdesign16@gmail.com、主旨與表單內容；使用者確認後自行寄出。裝置需設定郵件程式，網站不會直接寄信或儲存表單資料。

線上預覽：https://seanchen01.github.io/lsdesign16-redesign/ 。提交並推送至 main 後，GitHub Pages 會自動部署。根目錄 .nojekyll 表示直接發佈靜態檔案。

## 來源工具與備份

原站：https://www.lsdesign16.com/ 。完整來源清單在 docs/source-inventory.json。tools/import-projects.py 供來源盤點與重新下載使用，會覆寫作品 JSON；一般新增作品請直接修改 JSON。

舊展示素材與額外空白 clone 已移到專案旁的備份資料夾，原始內容保留。原有根目錄 .git 不變，Git 歷史與遠端設定保留。

## IcoMoon 圖示

全站箭頭與首頁播放／暫停按鈕使用 assets/icomoon 的 IcoMoon 字型。圖示對齊樣式在 src/sass/_icons.sass；更新字型時請保留 style.css 與 fonts/ 的相對位置。selection.json 可重新匯入 IcoMoon 編輯。
