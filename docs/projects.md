# 作品資料管理

1. 在 assets/images/projects/ 建立專案資料夾，放入封面與照片。
2. 在 projects.json 的 projects 陣列中複製一筆作品物件。
3. 修改唯一 id、title、category、description、cover 與 images。
4. 使用 npm run preview 開啟 http://localhost:8080，重新整理即可。

```json
{
  "id": "new-project",
  "title": "新專案名稱",
  "category": "RESIDENTIAL / 住宅空間",
  "description": "作品介紹",
  "wide": false,
  "cover": { "src": "assets/images/projects/new-project/cover.webp", "alt": "作品封面說明" },
  "images": [
    { "src": "assets/images/projects/new-project/01-living.webp", "alt": "客廳" },
    { "src": "assets/images/projects/new-project/02-dining.webp", "alt": "餐廳" }
  ]
}
```

所有路徑以網站根目錄為準，請使用 assets/ 開頭的本地路徑。支援 jpg、jpeg、png、webp、avif；檔名使用英文、數字、連字號或底線。JSON 不可寫註解或尾端多餘逗號。

- projects 陣列順序就是網站作品順序；刪除物件即可移除作品。
- id 不可重複。wide 可省略，true 會使用寬版卡片。
- images 至少一張，可以與 cover 不同；單張自動隱藏前後箭頭。
- 封面不會自動加入相簿，若希望展示，請也放進 images。
- 所有作品皆由 JSON 產生，不需改 HTML、JS 或重新編譯 Sass。
- JSON 格式錯誤時頁面會顯示載入提示，開發者主控台有詳細原因。
- 目前已按原站列表匯入 15 個實際作品，共 276 張圖片：14 個完整相簿；新莊 S 宅來源 404，暫只有列表封面。每案來源、張數及資料夾對照見 import-report.md。
- source、sourceStatus、location、area 為額外來源與專案資訊；新作品可省略。location、area 會顯示於相簿。sourceStatus=source-unavailable 代表來源未完整取得；補齊照片後可改為 complete。

直接雙擊 index.html 的 file:// 模式無法 fetch JSON，請用 HTTP 本機伺服器或靜態網站主機。

## Popup 設計文章

文章放在專案資訊下方、洽詢空間設計連結上方，位於可獨立捲動的介紹區，圖片與切換列不受文字長度影響。

- articleTitle：文章標題。
- article：段落字串陣列；每一項顯示為一段文字。
- articleKind：provided-text 為使用者提供文字；summary 為原站內容的改寫摘要；unavailable 為尚未取得。
- articleNotice：缺少文章時的提示。

林口 SH 宅使用本次提供截圖的中文文章；其他 12 個作品為原站理念摘要，並非逐字全文。新莊 S 宅來源頁失效、林口 Z 宅原頁未附文章，均標示待補，不自行編造。原始文章可直接填入 article 陣列，無需更動 HTML。

匯入工具會保留以上手動編輯欄位。

獲獎作品可加上 `"award": {"src": "assets/images/awards/good-design-award-2023-transparent.webp", "alt": "GOOD DESIGN AWARD 2023 得獎標誌"}`，會自動顯示在封面右上與 popup 標題上方。
