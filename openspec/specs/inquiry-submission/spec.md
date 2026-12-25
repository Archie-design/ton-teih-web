# inquiry-submission Specification

## Purpose

以最低的填寫門檻接收訪客的詢價與託售申請，並確保資料可靠地儲存且業務能收到通知。

## Requirements

### Requirement: 只有姓名與電話為必填聯絡資料
所有詢價與託售表單 SHALL 只將姓名與電話列為必填的聯絡資料，Email 為選填並明確標示。

#### Scenario: 未填 Email 送出
- **WHEN** 訪客填寫姓名與電話、將 Email 留白後送出
- **THEN** 系統接受申請並顯示成功訊息

#### Scenario: Email 格式錯誤
- **WHEN** 訪客填寫了格式不正確的 Email
- **THEN** 系統不儲存申請，並提示 Email 格式不正確

#### Scenario: 缺少姓名或電話
- **WHEN** 送出的資料缺少姓名或電話
- **THEN** 系統不儲存申請，並提示需填寫姓名與電話

### Requirement: 只在儲存成功後回報成功
系統 SHALL 只在申請已寫入資料庫後才向訪客顯示成功。

#### Scenario: 儲存成功
- **WHEN** 訪客送出有效的申請且資料庫寫入成功
- **THEN** 訪客看到成功訊息，且該筆申請出現在對應的後台列表

#### Scenario: 儲存失敗
- **WHEN** 資料庫無法寫入
- **THEN** 訪客看到失敗訊息，而不是成功訊息

### Requirement: 新申請通知業務
系統 SHALL 在申請儲存後，寄送通知信給已設定的收件人；通知失敗 MUST NOT 影響訪客看到的送出結果，且 MUST 留下可供查詢的錯誤紀錄。

#### Scenario: 通知成功
- **WHEN** 新的詢價或託售申請儲存成功且通知設定完整
- **THEN** 收件人收到含有申請內容與後台連結的通知信

#### Scenario: 寄信服務拒絕請求
- **WHEN** 申請已儲存，但寄信服務回傳錯誤或無法連線
- **THEN** 訪客仍看到成功訊息，且伺服器記錄寄信失敗的原因
