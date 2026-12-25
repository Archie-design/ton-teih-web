# Design

## Context

動機見 proposal.md 的 Why。影響做法的現況：

- 根 layout 設定 `alternates.canonical: "/"`，未自行覆寫的頁面全部繼承；目前只有 FAQ 覆寫。
- 首頁 `app/(site)/page.tsx` 是 Client Component，無法匯出自己的 metadata。
- 機台卡片內含圖片輪播按鈕，整張卡片不能直接包成連結。
- `/api/submit` 的 Email 本來就是選填，只有前端三處表單加了 `required`。
- 寄信只捕捉網路錯誤，寄信服務回傳 4xx/5xx 時不會留下紀錄。
- Vercel 帳號為 Hobby 方案，Web Analytics 不包含自訂事件。
- 專案沒有測試框架，以 `npm run build`、lint 與實際操作驗證。

## Goals / Non-Goals

**Goals:**

- 新增頁面時預設就有正確的 canonical，不靠人工記得設定。
- 轉換數據不需升級方案、不需第三方帳號即可取得。

**Non-Goals:**

- 不做訪客識別、工作階段串接或逐人漏斗分析。
- 不建立通用的分析平台或圖表，只顯示彙總數字。
- 不重構三處重複的詢價表單。

## Decisions

### 1. 根 layout 使用相對 canonical `"./"`

Next.js 會把 `./` 開頭的值依目前路徑解析（已在專案安裝的 16.1.3 原始碼確認），因此一處修改就能涵蓋所有頁面，未來的新頁面也自動正確。FAQ 現有的明確設定保留。

替代方案：每頁各自設定。需要把首頁拆成 Server 與 Client 兩個元件，而且新頁面漏設時會重演同樣的問題。若實測發現動態路由解析有誤，才改用此方案。

### 2. 卡片以標題連結加「查看詳情」按鈕進入詳情頁

未售出卡片並列「查看詳情」與「詢問此設備」，標題也是連結，使用 Next.js `Link`。整張卡片包成連結會讓輪播按鈕巢狀在連結內，造成無效 HTML 與鍵盤操作問題，因此不採用。

### 3. 轉換事件寫入 Neon

新增 `conversion_events` 資料表：`id`、`name`、`path`、`machine_id`（可空白）、`created_at`，並以 `(name, created_at)` 建立索引。事件類型固定為 `line_click`、`phone_click`、`email_click`、`inquiry_open`。

| 方案 | 結論 |
|---|---|
| Neon 自有資料表 | 採用。無額外費用，數據直接顯示在現有後台 |
| Vercel 自訂事件 | Hobby 方案不支援，需升級 |
| Google Analytics 4 | 需另建帳號並載入第三方追蹤碼，還要處理 Cookie 告知；日後要投放廣告時可再加入 |

### 4. 表單送出數直接統計申請資料表

不另外記錄送出事件，改由 `inquiries` 與 `seller_requests` 統計近 30 天筆數。這是唯一可信的來源，不會因事件遺失而與實際申請數不一致。

### 5. 前端以 `navigator.sendBeacon` 傳送

集中在一個 `lib/analytics.ts` 函式，使用 `sendBeacon`，不支援時改用 `fetch` 加 `keepalive`，並吞掉所有錯誤。點擊 LINE 或電話可能使頁面切到背景，一般 `fetch` 容易被取消。

### 6. 公開 API `/api/events` 採白名單驗證

只接受四種事件名稱；`path` 上限 200 字元且必須以 `/` 開頭；`machineId` 若有提供必須是 UUID 格式。`Origin` 標頭存在且與本站主機不符時拒絕。成功回傳 204。不讀取也不儲存 IP 與 User-Agent。

### 7. 聯絡資訊集中為常數

電話與 Email 加入 `lib/constants.ts`，與現有的 `LINE_ID` 放在一起，顯示文字與 `tel:`／`mailto:` 連結共用同一來源。

### 8. 後台轉換統計獨立查詢

轉換統計與現有卡片分開查詢及處理錯誤；失敗時顯示「讀取失敗」。現有的 `getStats` 失敗時會回傳 0，此次不沿用這個做法。

## Risks / Trade-offs

- [公開 API 可能被灌入假事件] → 白名單、格式與來源檢查可擋掉隨意濫用，但擋不住刻意偽造。數字視為趨勢參考，不作為計費或業績依據；出現濫用時再加上流量限制。
- [廣告攔截器可能擋下事件] → 接受少量低估；表單送出數由資料庫統計，不受影響。
- [Email 變成選填後，部分客戶只留電話] → 電話仍為必填，業務可以聯繫；後台已能顯示空白 Email。
- [canonical 修正後不會立即反映在搜尋結果] → 部署後在 Google Search Console 要求重新檢索，收錄時間由 Google 決定。
- [正式站測試會產生假資料] → 姓名標示「測試」，驗證後經管理者同意再刪除。

## Migration Plan

1. 產生並檢查遷移 SQL，確認只新增資料表與索引。現有正式資料庫是否有遷移紀錄尚未確認，若沒有，直接套用這份新增 SQL，避免重跑初始遷移。
2. 先套用到 Neon，再部署程式碼；新資料表不影響舊版程式。
3. 部署後依 tasks.md 在正式站驗證。

回復方式：在 Vercel 還原前一次部署即可，新資料表可保留，不影響舊版。
