# Proposal

## Why

網站上線至今，資料庫中的詢價、託售申請與訂閱都是 0 筆，且正式站上已確認有數個阻斷詢價流程的問題：內頁 canonical 指向首頁、待售機台無法從列表進入詳情頁、手機無法點擊撥號。同時網站沒有任何轉換數據，無法判斷問題出在流量、介面還是表單，因此需要先修通漏斗並取得可判讀的數據，再投入後續的新機產品頁與 SEO。

## What Changes

- 每個公開頁面的 canonical 改為指向自己的網址，不再全部指向首頁。
- 待售與預約看機的機台卡片新增詳情頁入口，並保留「詢問此設備」。
- 首頁的電話與 Email 改為可點擊；託售表單失敗訊息中的電話也可點擊。
- 三處詢價表單（首頁、二手機列表、機台詳情）的 Email 改為選填，與後端現行規則及託售表單一致。
- 通知信遭寄信服務拒絕時留下錯誤紀錄（目前會無聲失敗），且不影響客戶送出結果。
- 記錄 LINE、電話、Email 點擊與開啟詢價表單等轉換事件，並在後台總覽顯示近 30 天的事件數與表單送出數。
- 部署後在正式站實際送出詢價與託售測試，確認資料寫入與通知信送達。

不在此次範圍：新機獨立產品頁、二手專區空狀態改版、檢測說明文字、訂閱退訂、託售轉上架與詢價跟進功能。

## Capabilities

### New Capabilities

- `search-indexing`: 公開頁面向搜尋引擎宣告的標準網址。
- `equipment-catalog`: 訪客瀏覽二手機台列表並進入詳情頁的行為。
- `contact-channels`: 訪客透過電話與 Email 直接聯繫的入口。
- `inquiry-submission`: 詢價與託售表單的必填規則、儲存與通知行為。
- `conversion-tracking`: 轉換事件的記錄、隱私限制與後台彙整。

### Modified Capabilities

無（專案目前沒有既有規格）。

## Impact

- **前台**：`app/layout.tsx`、`app/(site)/page.tsx`、`app/(site)/used-equipment/ClientView.tsx`、`app/(site)/used-equipment/[id]/MachineDetailClient.tsx`、`app/(site)/trade-in/TradeInClient.tsx`、`components/LineFloatingButton.tsx`
- **後端**：`app/api/submit/route.ts`、新增公開的事件記錄 API
- **後台**：`app/admin/dashboard/page.tsx`
- **資料庫**：Neon 新增一張轉換事件資料表，不更動既有資料表
- **相依套件**：無新增
- **正式環境**：驗證時會產生測試詢價與託售資料，並寄出通知信
