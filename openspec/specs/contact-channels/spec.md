# contact-channels Specification

## Purpose

讓訪客不必填寫表單，也能用電話或 Email 一鍵聯繫東鐵工程，特別是使用手機的訪客。

## Requirements

### Requirement: 電話可直接撥打
網站 SHALL 將公開頁面上顯示的聯絡電話呈現為可撥打的連結。

#### Scenario: 手機訪客點選首頁電話
- **WHEN** 訪客在手機上點選首頁聯繫區塊的電話號碼
- **THEN** 裝置開啟撥號功能並帶入該號碼

#### Scenario: 託售表單送出失敗
- **WHEN** 託售申請送出失敗並顯示改以電話聯繫的提示
- **THEN** 提示中的電話號碼可直接點選撥打

### Requirement: Email 可直接寫信
網站 SHALL 將公開頁面上顯示的聯絡 Email 呈現為可開啟寫信功能的連結。

#### Scenario: 點選首頁 Email
- **WHEN** 訪客點選首頁聯繫區塊的 Email
- **THEN** 裝置開啟郵件程式並帶入收件地址
