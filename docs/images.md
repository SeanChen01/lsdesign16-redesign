# 圖片分類

- assets/images/hero/：首頁輪播照片。
- assets/images/studio/：品牌介紹照片。
- assets/images/projects/original-01/ 至 original-15/：原網站各專案完整相簿；每個資料夾 README 標註案名和來源。
- assets/images/projects/_template/：新增專案的圖片命名範本。

作品與資料夾對照見 import-report.md；新增作品方式見 projects.md。

舊 project-01、project-02、project-03 展示素材，以及重複圖片，已移至專案旁備份資料夾，不再混入正式圖片庫。

## WebP 最佳化

正式照片統一使用 WebP，保留原始尺寸與比例，每張上限 600 KB；原本較小的照片不刻意增加容量。
新增 JPG／PNG 後，執行 `python3 tools/optimize-images.py`，會更新 HTML 與 JSON 的本機圖片路徑。需要安裝 `cwebp`（`brew install webp`）。原圖會先備份到系統暫存目錄的 tar 檔，長期原檔請另外保存。

`docs/image-optimization.json` 記錄轉換容量與品質。來源網址與原站盤點檔維持原始資料，方便追溯。匯入工具完成下載後也會執行最佳化。
