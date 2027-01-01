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

## v003 本機候選

phase6 wave4 SG-CDC-GST-P2-001 三人分帳合計相差一分 local_candidate。Chrome 與離線版原例、邊界及恢復紀錄見 _codex-review/lifecycle-20261229/phase6/wave4/T4/sg-cdc-gst.json。未提交、發布或獨立驗收。

## 本機交接

phase9 T4 v003 本機靜態增量。0 錯誤、9 警告 → 0 錯誤、2 警告。LAW_META、複核期限缺完整適用起訖、原始複核日及官方依據，兩項保留待查。 Chrome 桌機與手機尺寸、網頁與離線證據見 _codex-review/lifecycle-20261229/phase9/T4/sg-cdc-gst.json。未提交、發布或獨立驗收。

## v003 calculator-kit 同位取代完成紀錄（2027-01-01）
- **架構換代**：已依 `CALCULATOR-KIT-MIGRATION.md` 12 步 SOP 完成 `calculator-kit v1.1.0` 同位取代，產出 `calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/{descriptor.json,calculator-kit.lock.json,calc-kit.css,runtime/*}`、`tools/oracles/index.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`。
- **Parity 與舊缺陷修復**：
  - 保留全部既有功能、3 頁籤、DOM ID、`manifest.webmanifest`（`scope: "./"`、`start_url: "./"`）、`sg-cdc-gst.state.v1` 與 `sg-cdc-gst.language` 儲存鍵、以及 `calc.js` 既有匯出介面。
  - 承接並完成未提交之 `SG-CDC-GST-P2-001` 整分餘數分配（`119.90 / 3 → S$39.97 × 2 + S$39.96 × 1`；`109.90 / 3 → S$36.64 × 1 + S$36.63 × 2`），並修復複製摘要 `splitText(res, true)` 第二筆金額漏去 `S$` 之格式缺陷。
  - `copySummary` 補齊 `document.execCommand('copy')` 離線回退（R151/R189）。
  - 補齊標準 `LAW_META`（`region: "SG"`、`taxYear: 2026`、`effectiveFrom: "2026-01-01"`、`effectiveTo: "2026-12-31"`、`reviewDue: "2027-01-15"`、`timeZone: "Asia/Singapore"`）與低調黃條 `#lawReviewBanner`（逾期保持開放試算不阻擋，R130/R196），消除最後 2 項 `stability-lint` 警告。
  - 視覺微調：桌機 `1280×800` 首屏完整容納 4 格明細；手機 `390×844` 英文與簡中皆維持 `44px` 單行頁首；手機 `.seg-3` 第 3 鈕（`Nett`）滿版對齊消除孤兒格。
- **全套驗收結果**：
  - `check-law-spec.mjs sg-cdc-gst --require-r0-verified`：PASS（`R0-VERIFIED`，2 官方來源、5 獨立抽查）。
  - 三方對拍（舊引擎 v003 WT × `calculator-kit` × 獨立 BigInt Oracle）：**1,286 / 1,286 PASS**（餐飲拆帳 1,000 + GST 250 + 補助組合 36；0 回歸、0 未決、0 守恆失敗）；11/11 雙向突變測試攔截；`sg-cdc-gst.state.v1` 雙向回退演練 `ok` 與損毀鍵保護 `corrupt-v2-preserved`。
  - `node --test tools/verify.mjs`：**24/24 PASS**。
  - `node tools/verify-calc-app.mjs sg-cdc-gst --require-law-spec --smoke`：PASS（14/14 Oracle、9/9 R230 probes、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）。
  - 隔離 Chrome 截圖（`1280×800` & `390×844` 含 `en`/`zh-CN`/逾期黃條/`file://offline.html`）：零錯誤、零溢位、零小於 44px 按鈕、`hidViol=0`、R203 最短路徑；自評 **95/100（0 P0/P1）**。
- **待辦法規追蹤（未擅改既有基準）**：
  - 本版 `USAVE_FY2026` 維持既有 Budget 2026 基準（1.5×：`S$570/510/450/390/330`，標註 `FY2025 AP max S$760/680/600/520/440`）以確保同年度保真；另查得 2026 年中另有追加支援方案將 FY2026 U-Save 總額推升至 `S$760/680/600/520/440`（涵蓋 2026/10 與 2027/01 撥付），已投遞共通規範待獨立 R0 法規書複核後再另案進版更新。
  - `reviewDue` 為 `2027-01-15`，屆時須配合上述 U-Save 加碼與 2027 年新年度公告複核。
