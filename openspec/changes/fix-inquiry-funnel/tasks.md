# Tasks

## 1. 搜尋引擎收錄

- [x] 1.1 將 `app/layout.tsx` 的 canonical 改為 `"./"` 並更新註解；執行 `npm run build` 與 `npm run start`，以 curl 確認首頁、`/used-equipment`、`/used-equipment?category=LSR`、`/trade-in`、`/faq` 與一台機台詳情頁的 canonical 都符合 search-indexing 規格

## 2. 機台列表入口

- [x] 2.1 在 `ClientView.tsx` 將機台名稱改為詳情頁連結，未售出卡片並列「查看詳情」與「詢問此設備」；以 curl 確認列表 HTML 含有詳情頁連結，並在 375px 與 1440px 寬度確認按鈕不擠壓、鍵盤可操作、輪播按鈕不會觸發跳頁

## 3. 聯繫方式與表單門檻

- [x] 3.1 在 `lib/constants.ts` 新增電話與 Email 常數，首頁聯繫區塊改為 `tel:` 與 `mailto:` 連結；確認點選後帶入正確的號碼與地址
- [x] 3.2 將 `TradeInClient.tsx` 失敗訊息中的電話改為可撥打連結，並依設計規範移除訊息中的 emoji；在瀏覽器模擬 API 失敗，確認連結可點選
- [x] 3.3 將首頁、`ClientView.tsx`、`MachineDetailClient.tsx` 三處 Email 改為選填，並在包含託售表單的四處標示「選填」；確認留白時瀏覽器不阻擋送出，格式錯誤時仍會提示

## 4. 通知信可靠性

- [x] 4.1 在 `app/api/submit/route.ts` 檢查寄信服務的回應狀態，非成功時記錄狀態碼與錯誤內容，且不記錄客戶個資；在本機以無效的 API 金鑰搭配非正式資料庫送出，確認表單仍回報成功且伺服器出現錯誤紀錄

## 5. 轉換事件記錄

- [x] 5.1 在 `lib/db/schema.ts` 新增 `conversion_events` 並產生遷移檔；檢查 SQL 只包含新增資料表與索引
- [x] 5.2 取得使用者同意後將遷移套用到 Neon；查詢確認新資料表存在，且既有資料表的筆數不變
- [x] 5.3 建立 `app/api/events/route.ts`；以 curl 確認有效事件回傳 204，未定義類型、過長路徑、無效機台 ID 與外站來源都回傳 4xx 且未寫入資料
- [x] 5.4 建立 `lib/analytics.ts`，並接上 LINE 按鈕、電話與 Email 連結，以及列表與詳情頁的開啟詢價；在瀏覽器逐一操作，確認各產生一筆正確事件，且封鎖 `/api/events` 時操作照常、畫面沒有錯誤
- [x] 5.5 在後台總覽新增「近 30 天轉換」區塊，顯示四類事件與詢價、託售送出數；確認數字與資料庫查詢一致、無資料時顯示 0、查詢失敗時顯示讀取失敗

## 6. 整合驗證

- [x] 6.1 執行 `npm run lint` 與 `npm run build`，確認沒有因本次變更新增的錯誤
- [x] 6.2 取得使用者同意並部署後，在正式站以 curl 重跑 1.1 與 2.1 的 HTML 檢查，確認結果一致
- [x] 6.3 取得使用者同意後，在正式站各送出一筆標示「測試」且 Email 留白的詢價與託售申請；確認兩筆都出現在後台，並由使用者確認收到兩封通知信
- [x] 6.4 經使用者同意後刪除測試申請與測試事件，並查詢確認已清除

## Workflow follow-up

- 請使用者在 Google Search Console 對 `/used-equipment`、`/trade-in` 與機台詳情頁要求重新檢索。
- 累積約 30 天數據後，依轉換概況決定是否優先進行新機獨立產品頁。
