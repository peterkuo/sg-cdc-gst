# sg-cdc-gst 接手紀錄

## 專案定位與地區標記
- **產品名稱**：新加坡 GST 9% 與帳單服務費拆算（SG GST 9% & ++ Bill Calc）
- **Slug / Repo**：`sg-cdc-gst` / `peterkuo/sg-cdc-gst`（待建倉）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`SG`**（Singapore；公開清單 `webApps` 標記為 `data-region="SG"`）。
- **語系政策**：依 `webapp-kit/languages.md` 地區規範，Beta 期產品內文 UI 支援 `en` 與 `zh-CN`（`zh-SG`、`zh-Hans` 映射至 `zh-CN`，`zh-TW`/`zh-HK`/`zh-Hant` 及其他語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短在地名稱並註明適用新加坡（SG）。轉正前依規定補齊 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生雙加號帳單極簡圖示（`icons/app-180.png`、`192.png`、`512.png`），以及 `node tools/prepare-preview.mjs` 確認 `v001` 並產出零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留精確白名單外部連結：`#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/?app=sg-cdc-gst&lang=en`），並含完整 MIT License。
- `#moreApps` 只放於「？」說明彈窗底部，`#share` 依 R053 放於「？」說明彈窗頂端，主頁保持極簡不放導流或分享雜訊。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門（於 `C:\projects\webApp`）：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-cdc-gst --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-cdc-gst
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已完成獨立 Git 初始化（分支 `main`）與 `v001 · Beta` 乾淨本機提交。
- **待辦發布狀態**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 directory-queue**（預計正式網址：`https://peterkuo.github.io/sg-cdc-gst/`，公開清單須標註 `data-region="SG"` 與 `Beta` 標籤）。
- **Local 測試清單**：已透過 `catalog.mjs --add sg-cdc-gst "SG GST 9% & ++ Bill Calc"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `180/192/512` PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步建置 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（涵蓋 `calc.js` 9% GST 雙向換算、`++` 10% 服務費 + 9% GST = 19.9% 正反推導與抵扣邊界、FY2026 U-Save / GSTV Cash / CDC 2026 基準、`[en, zh-CN]` 語系回退、18 語 `directory-names.json`、`offline.html` 精確白名單、SW 預快取一致性與零孤兒控件）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sg-cdc-gst --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sg-cdc-gst`（於 `concurrency-gate` 槽位保護下執行）：PASS（5/5 gates）
- 無頭 Edge 深度互動驗證（390×844 手機視口）：PASS（`++` 拆算 `S$35.97`、9% GST `S$109.00`、U-Save/GSTV/CDC `S$2,100`、`zh-CN` 切換零水平溢位、手機按鈕全數 ≥ 44×44px 且無遮擋、「？」彈窗 `#share`/`#moreApps`/`#feedback` 位置正確、Reset+Undo 與 `file://offline.html` 皆通過且零錯誤）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均附清晰免責聲明（「僅供本機試算參考，非正式法律／稅務／財務意見」）。
- 常數來源（2025–2026）：
  - IRAS 9% GST（2024/01/01 起生效，2025–2026 維持 9%）。
  - 餐飲 `++` 規則：10% Service Charge + 9% GST（以含服務費小計計稅，`1.10 × 1.09 = 1.199`，即 +19.9%）。
  - MOF FY2026 GSTV – U-Save（2026/04–2027/01）：1–2 房式 S$570、3 房式 S$510、4 房式 S$450、5 房式 S$390、公寓式／多代 S$330（4/7/10/1 月自動存入 SP 水電帳戶；FY2025 AP 最高 S$760）。
  - GSTV – Cash（8 月發放）：應評稅收入上限 S$39,000；住宅年值 AV ≤ S$21,000 為 S$850、S$21,001–S$31,000 為 S$450、> S$31,000 為 S$0。
  - CDC Vouchers 2026：1 月 S$300 + 6 月 S$500 = S$800（50% 鄰里小販 + 50% 超市）。

## 已知限制與下一步
- 本機 `v001 · Beta` 已就緒；待「GH 發布員」依單線節流排程建倉、推送、啟用 Pages 並投遞至 `webApps`（`data-region="SG"`）。
- 日後轉正（移除 `Beta`）前須補齊全 18 語系 UI 翻譯並通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T19:40:39.964Z
- **GitHub 儲存庫**：https://github.com/peterkuo/sg-cdc-gst（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/sg-cdc-gst/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs sg-cdc-gst --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
