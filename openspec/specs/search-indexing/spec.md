# search-indexing Specification

## Purpose

確保每個公開頁面都向搜尋引擎宣告正確的標準網址，讓內頁能以自己的網址被收錄。

## Requirements

### Requirement: 公開頁面宣告自己的標準網址
每個公開頁面 SHALL 輸出唯一一個 canonical 標籤，其值為該頁面在 `https://www.tonteih.com` 下的絕對網址，且不含查詢參數。

#### Scenario: 首頁
- **WHEN** 搜尋引擎讀取首頁
- **THEN** canonical 為 `https://www.tonteih.com`

#### Scenario: 靜態內頁
- **WHEN** 搜尋引擎讀取 `/used-equipment`、`/trade-in` 或 `/faq`
- **THEN** canonical 為該頁面自己的絕對網址，而不是首頁網址

#### Scenario: 機台詳情頁
- **WHEN** 搜尋引擎讀取某台公開機台的詳情頁
- **THEN** canonical 為包含該機台 ID 的詳情頁絕對網址

#### Scenario: 網址帶有查詢參數
- **WHEN** 搜尋引擎讀取 `/used-equipment?category=LSR`
- **THEN** canonical 為 `https://www.tonteih.com/used-equipment`
