# 樂湁設計｜網站重新設計

繁體中文單頁品牌網站，以暖白、灰綠及空間攝影呈現。純 HTML / CSS / JavaScript，無需建置。

## 預覽

在專案資料夾執行 `npm run preview`（需要 Python 3），瀏覽 http://localhost:8080 。也可以使用 VS Code Live Server。作品資料以 fetch 載入 JSON，請使用 HTTP 預覽；直接雙擊 HTML 的 file:// 模式會被瀏覽器限制。

## 內容與功能

- Swiper 11.2.10：主視覺輪播、觸控滑動、左右箭頭、分數頁碼及鍵盤操作。套件放在 vendor，無須 CDN。每 5 秒自動切換，可暫停／繼續，滑鼠移入輪播時暫停；系統設定減少動態時預設不自動播放。
- 桌機、平板與手機版；700px / 1024px 響應式斷點。
- 手機選單、作品照片 dialog、可展開服務流程。
- 聯絡表單含 HTML 原生必填與 email 檢查，透過 mailto 開啟郵件程式；需要使用者確認寄出，未串接後端寄信服務。
- 鍵盤焦點、跳至主要內容、圖片替代文字、減少動態偏好支援。

## 檔案

`index.html` 頁面內容；`sass/` Sass 原始檔；`styles.css` 編譯產物與 RWD；`script.js` 互動；`assets/` 本地圖片；`vendor/` Swiper（MIT，授權資訊見套件檔案頂部）；`favicon.svg` 圖示。

## 內容來源與上線前確認

原網站：https://www.lsdesign16.com/ 。品牌、設計師、資格、聯絡資訊、服務流程與作品圖片依原站整理。首頁與作品頁圖片下載為本地素材；上線前請確認使用授權。

作品資料已改為原站列表的 15 個實際專案，共 276 張圖片；14 個相簿完整，新莊 S 宅來源頁面 404，僅保留列表封面。詳細來源與張數見 data/import-report.md。初版展示標題已從網站作品清單移除。未加入未確認的坪數、年份或地點。正式上線時請換成實際專案資訊，並再次核對地址、電話與保固條款。

網站為可交付的前端靜態版本。若需由網站直接寄信，須另行串接表單服務或後端 API。

## 編輯 Sass

首次使用請先安裝 Node.js，於專案資料夾執行：

```sh
npm install
npm run css:watch
```

修改並儲存 `.sass` 檔後會自動更新 `styles.css`，重新整理瀏覽器即可看到變更。單次編譯使用 `npm run css`。網站可部署於一般靜態主機，無需後端；本機請以 HTTP 伺服器預覽。

- `sass/styles.sass`：入口，依序載入各模組。
- `sass/_tokens.sass`：品牌色、字體、手機／平板斷點。
- `sass/_base.sass`：基本元素、無障礙焦點與通用設定。
- `sass/_header.sass`：品牌與導覽。
- `sass/_hero.sass`：主視覺與 Swiper 操作區。
- `sass/_sections.sass`：作品、關於、流程、聯絡與頁尾。
- `sass/_responsive.sass`：RWD 覆寫與減少動態設定。

請以 Sass 為主要修改來源，直接修改 styles.css 的內容會在下次編譯時被覆蓋。若修改手機斷點，也需同步調整 script.js 中用於關閉手機選單的 701px media query。

## 依專案管理圖片

圖片庫位於 `assets/projects/`，每個專案獨立存放，既有 HTML 路徑已同步更新。

新增作品可複製 `assets/projects/_template/`，改成實際專案英文名稱，加入照片後更新 `data/projects.json`。卡片與 Swiper 相簿自動產生，不需改 HTML。操作細節見 `data/README.md`。

## 作品資料

修改 `data/projects.json` 即可調整作品順序、標題、分類、介紹、封面與相簿。每個作品的 `images` 可放任意數量照片，點開後使用 Swiper 切換。單張照片時箭頭自動隱藏。資料採文字節點渲染，不解析 HTML。完整格式與新增流程見 `data/README.md`。

## 原站作品匯入

各專案圖片存於 `assets/projects/original-01/` 至 `original-15/`。完整對照表見 `data/import-report.md`。`data/source-inventory.json` 記錄原頁照片資產，供比對張數及歸屬。`scripts/import-projects.py` 提供來源盤點與下載流程，會更新作品 JSON；一般新增作品請直接編輯 JSON，無需執行匯入腳本。

## Sass 語法

所有自訂樣式原始檔使用 `.sass` 縮排語法，以兩個空格表示層級，不使用規則大括號與結尾分號。入口為 `sass/styles.sass`。

```sass
.project-card
  background: transparent
  .project-image
    overflow: hidden
  &:hover
    color: var(--green)
```

`styles.css` 為瀏覽器需要的編譯產物，請保留；`vendor/swiper-bundle.min.css` 是第三方 Swiper 套件原始發佈檔，無需修改。自訂輪播樣式同樣由 Sass 管理。

首頁採滿版照片輪播與半透明疊加 header；捲動超過 400px 時右下角顯示回頂端按鈕。
