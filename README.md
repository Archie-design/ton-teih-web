# 東鐵工程 官網（ton-teih-web）

東鐵工程有限公司的 B2B 官網，展示橡矽膠成型設備（射出成型、熱壓／真空熱壓、自動化週邊），並經營二手設備買賣與託售。網站不做線上交易，所有詢價、託售申請都轉給業務窗口處理；二手設備區也用來把二手買家導向新機。內部人員透過 `/admin` 後台管理機台與詢價。

線上網址：https://ton-teih-web.vercel.app

## 主要功能

**前台**（`app/(site)/`）

- `/` 首頁：精密射出成型系列、熱壓與真空熱壓系列、自動化週邊設備，加上聯絡表單
- `/used-equipment` 二手設備列表：分類篩選、排序、詢價彈窗（`ClientView.tsx`）
- `/used-equipment/[id]` 機台詳情：規格、圖庫、相關機台、詢價彈窗
- `/trade-in` 設備託售申請表單
- `/faq` 常見問題
- 電子報訂閱（`SubscribeForm`，新機上架時寄送到貨通知）、LINE 浮動按鈕
- `sitemap.ts`、`robots.ts`

**後台**（`app/admin/`，由 `middleware.ts` 保護）

- `/admin/login` 密碼登入（session cookie `admin_session`）
- `/admin/dashboard` 概覽（各類待處理數量）
- `/admin/machines` 機台管理（上下架、編輯）
- `/admin/upload` 上架新機台（圖片可貼 Google 雲端硬碟連結，自動轉成直連網址）
- `/admin/inquiries` 詢價紀錄（狀態、備註）
- `/admin/seller-requests` 託售申請（狀態、備註）

**API**：`/api/submit`（詢價／託售表單，`type: "seller_request"` 為託售）、`/api/subscribe`、`/api/admin/*`（login、machines、inquiries、seller-requests）

## 技術棧

- Next.js 16.1.3（App Router）、React 19.2.3、TypeScript 5
- Tailwind CSS v4、lucide-react 0.562
- Neon Postgres（`@neondatabase/serverless` ^1.0.2）＋ Drizzle ORM 0.45 / drizzle-kit 0.31
- Resend REST API（Email 通知，選用）
- `@vercel/analytics`、`@vercel/speed-insights`

## 本機開發

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # 沒有測試，以 build 通過作為驗證
npm run lint
```

環境變數（`.env.local` ／ Vercel 專案設定，不要提交）：

| 名稱 | 用途 |
|------|------|
| `DATABASE_URL` | Neon Postgres 連線字串（App 與 drizzle-kit 都用） |
| `ADMIN_PASSWORD` | 後台登入密碼，也是 session token 的簽章金鑰 |
| `RESEND_API_KEY` | 選填，寄送詢價通知與新機到貨通知 |
| `NOTIFY_EMAIL` | 選填，詢價／託售通知收件人（可逗號分隔多個） |

## 資料庫與部署

- 資料表定義在 `lib/db/schema.ts`：`machines`（含不回傳前端的 `cost_price`）、`inquiries`、`seller_requests`、`subscribers`。
- Schema 變更走版本化流程：`npx drizzle-kit generate` 產生 `drizzle/*.sql`，再 `npx drizzle-kit migrate` 或在 Neon Console 執行。
- 資料層演進：Google Sheets + GAS → Firebase Firestore → 目前的 Neon Postgres。`gas/Code.gs`、`docs/firebase-migration.md`、`migration-data/` 都是舊架構遺留，現行程式不再使用（`CLAUDE.md` 的架構段落仍描述 GAS 版本，已過時）。
- 部署：Vercel；`next.config.ts` 有 `next/image` 遠端網域白名單，新增圖片來源時要加。
- 設計規範：`design-system/ton-teih/MASTER.md`（實際主色為紅色 `red-600`）。

## 相關文件

- `CLAUDE.md`：開發指引（資料流段落已過時，見上）
- `design-system/ton-teih/MASTER.md`：設計系統
- `docs/開發需求文檔.md`：PRD 對照、待辦與流量成長策略
- `docs/security-performance-review-2026-04-20.md`：資安與效能審查（已全數修正）
- `docs/firebase-migration.md`：Firebase 遷移紀錄（歷史文件）
