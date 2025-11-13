# 📱 LINE Bot 推播功能說明

## 概述

系統已整合 LINE Messaging API，可以將土壤監測報告和異常警報推播給 LINE 訂閱者。

## 功能特色

### ✅ 訂閱管理

- 📲 用戶透過 LINE 對話即可訂閱/取消訂閱
- 👥 支援多人同時訂閱
- 📊 即時查看訂閱狀態

### ✅ 自動推播

- 📊 每日土壤監測報告
- ⚠️ 異常警報即時通知
- 🤖 AI 分析建議

### ✅ 互動指令

- 💬 支援多種指令
- 📝 即時獲取監測報告
- 🔍 查詢訂閱狀態

## LINE Bot 設定步驟

### 1. 建立 LINE Bot

1. 訪問 [LINE Developers Console](https://developers.line.biz/console/)
2. 登入您的 LINE 帳號
3. 點擊「Create」建立新的 Provider
4. 建立 Messaging API Channel

### 2. 取得憑證

在 Messaging API 設定頁面取得：

**Channel Access Token**:

- 位置：Messaging API settings
- 點擊「Issue」生成 Token
- 複製長期的 Channel Access Token

**Channel Secret**:

- 位置：Basic settings
- 在 Channel secret 欄位複製

### 3. 設定環境變數

建立 `.env` 檔案：

```bash
LINE_CHANNEL_ACCESS_TOKEN=your_channel_access_token_here
LINE_CHANNEL_SECRET=your_channel_secret_here
```

或直接在 `server.js` 中替換：

```javascript
const LINE_CONFIG = {
  channelAccessToken: "YOUR_CHANNEL_ACCESS_TOKEN",
  channelSecret: "YOUR_CHANNEL_SECRET",
};
```

### 4. 設定 Webhook URL

在 LINE Developers Console：

1. 進入 Messaging API settings
2. 設定 Webhook URL:
   ```
   https://your-domain.com/webhook
   ```
3. 啟用「Use webhook」
4. 停用「Auto-reply messages」（選填）

**本地開發測試**：使用 ngrok

```bash
# 安裝 ngrok
npm install -g ngrok

# 啟動 ngrok
ngrok http 3001

# 複製 https URL 設定到 LINE Webhook
```

## LINE Bot 指令

用戶可以在 LINE 對話中使用以下指令：

### 訂閱管理

| 指令                        | 說明         | 回應         |
| --------------------------- | ------------ | ------------ |
| `訂閱` 或 `subscribe`       | 開始接收通知 | 訂閱確認訊息 |
| `取消訂閱` 或 `unsubscribe` | 停止接收通知 | 取消訂閱確認 |
| `狀態` 或 `status`          | 查看訂閱狀態 | 訂閱資訊     |

### 查詢功能

| 指令               | 說明             | 回應             |
| ------------------ | ---------------- | ---------------- |
| `報告` 或 `report` | 獲取當前監測報告 | 完整土壤監測數據 |
| `幫助` 或 `help`   | 查看指令說明     | 指令列表         |

### 範例對話

```
用戶: 訂閱
Bot: ✅ 訂閱成功！

您將會收到：
📊 每日土壤監測報告
⚠️ 異常警報通知
🤖 AI 分析建議

輸入「取消訂閱」可以停止接收通知。

---

用戶: 報告
Bot: 🌱 土壤監測報告
📅 2025-11-11 14:50:00

━━━━━━━━━━━━━━━━

📍 第一站
⏰ 2025-11-11 13:43:00

1. 第一站表面
   🌡️ 土壤溫度: 24.6°C
   💧 土壤濕度: 26.2%
   🌿 氮: 0 mg/kg
   🌿 磷: 0 mg/kg
   🌿 鉀: 0 mg/kg

━━━━━━━━━━━━━━━━
```

## API 端點

### 1. POST /webhook

LINE Bot Webhook 接收端點

**用途**: 接收 LINE 平台的事件（用戶訊息、加入好友等）

**由 LINE 平台自動調用**

### 2. POST /api/broadcast

推播訊息給所有訂閱者

**請求格式**:

```json
{
  "message": "自訂訊息內容",
  "type": "text"
}
```

或推播報告：

```json
{
  "type": "report"
}
```

**回應格式**:

```json
{
  "success": true,
  "message": "推播成功",
  "count": 5
}
```

**測試**:

```bash
curl -X POST http://localhost:3001/api/broadcast \
  -H "Content-Type: application/json" \
  -d '{"type": "report"}'
```

### 3. POST /api/broadcast-alert

推播異常警報

**請求格式**:

```json
{
  "alertType": "water",
  "station": "第一站",
  "details": {
    "moisture": 15.5
  }
}
```

**alertType 選項**:

- `water`: 土壤濕度過低
- `npk`: 養分含量異常

**回應格式**:

```json
{
  "success": true,
  "message": "警報推播成功",
  "count": 5
}
```

**測試**:

```bash
curl -X POST http://localhost:3001/api/broadcast-alert \
  -H "Content-Type: application/json" \
  -d '{
    "alertType": "water",
    "station": "第一站",
    "details": {"moisture": 15.5}
  }'
```

### 4. GET /api/subscribers

獲取訂閱者列表

**回應格式**:

```json
{
  "success": true,
  "count": 5,
  "subscribers": ["U1234...", "U5678..."]
}
```

**測試**:

```bash
curl http://localhost:3001/api/subscribers
```

## 推播報告範例

### 土壤監測報告

```
🌱 土壤監測報告
📅 2025-11-11 14:50:00
━━━━━━━━━━━━━━━━

📍 第一站
⏰ 2025-11-11 13:43:00

1. 第一站表面
   🌡️ 土壤溫度: 24.6°C
   💧 土壤濕度: 26.2%
   🌿 氮: 0 mg/kg
   🌿 磷: 0 mg/kg
   🌿 鉀: 0 mg/kg

2. 第一站15公分
   🌡️ 土壤溫度: 24.8°C
   💧 土壤濕度: 38.4%
   🌿 氮: 0 mg/kg
   🌿 磷: 0 mg/kg
   🌿 鉀: 13 mg/kg

━━━━━━━━━━━━━━━━
```

### 異常警報

```
⚠️ 監測異常警報 ⚠️

📅 2025-11-11 14:50:00
📍 站點：第一站

💧 警報類型：土壤濕度過低
📊 當前濕度：15.5%
💡 建議：立即進行灌溉

請立即查看儀表板了解詳情：
http://localhost:5173
```

## 整合到前端

### 自動異常警報

在 Dashboard.vue 中，當檢測到異常時自動推播：

```javascript
const checkAnomaly = async (data) => {
  let waterAnomaly = false;
  let npkAnomaly = false;
  let alertStation = "";
  let alertDetails = {};

  data.forEach((station) => {
    station.sensors.forEach((sensor) => {
      if (sensor.soil_moisture < 20 && !waterAnomaly) {
        waterAnomaly = true;
        alertStation = station.station_id;
        alertDetails = { moisture: sensor.soil_moisture };
      }
      if (
        (sensor.nitrogen > 100 ||
          sensor.phosphorus > 100 ||
          sensor.potassium > 100) &&
        !npkAnomaly
      ) {
        npkAnomaly = true;
        alertStation = station.station_id;
        alertDetails = {
          nitrogen: sensor.nitrogen,
          phosphorus: sensor.phosphorus,
          potassium: sensor.potassium,
        };
      }
    });
  });

  // 推播警報
  if (waterAnomaly) {
    await fetch("http://localhost:3001/api/broadcast-alert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        alertType: "water",
        station: alertStation,
        details: alertDetails,
      }),
    });
  } else if (npkAnomaly) {
    await fetch("http://localhost:3001/api/broadcast-alert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        alertType: "npk",
        station: alertStation,
        details: alertDetails,
      }),
    });
  }
};
```

### 定時推播每日報告

使用 node-cron 定時推播：

```bash
npm install node-cron
```

在 server.js 中：

```javascript
import cron from "node-cron";

// 每天早上 8 點推播報告
cron.schedule("0 8 * * *", async () => {
  try {
    await fetch("http://localhost:3001/api/broadcast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "report" }),
    });
    console.log("每日報告已推播");
  } catch (error) {
    console.error("定時推播錯誤:", error);
  }
});
```

## 訂閱者管理

### 當前實作

使用記憶體（Set）存儲訂閱者：

```javascript
const subscribers = new Set();
```

### 生產環境建議

使用資料庫（PostgreSQL / MongoDB）：

```javascript
// PostgreSQL 範例
CREATE TABLE subscribers (
  user_id VARCHAR(255) PRIMARY KEY,
  subscribed_at TIMESTAMP DEFAULT NOW(),
  active BOOLEAN DEFAULT TRUE
);

// 新增訂閱者
INSERT INTO subscribers (user_id) VALUES ($1)
ON CONFLICT (user_id) DO UPDATE SET active = TRUE;

// 取消訂閱
UPDATE subscribers SET active = FALSE WHERE user_id = $1;

// 獲取活躍訂閱者
SELECT user_id FROM subscribers WHERE active = TRUE;
```

## 測試步驟

### 1. 設定 LINE Bot

1. 建立 LINE Bot
2. 取得 Channel Access Token 和 Channel Secret
3. 更新 server.js 中的設定

### 2. 啟動服務

```bash
# 啟動後端
node server.js

# 使用 ngrok 建立公開 URL（測試用）
ngrok http 3001
```

### 3. 設定 Webhook

將 ngrok 提供的 HTTPS URL 設定到 LINE Webhook：

```
https://xxxx-xx-xx-xxx-xxx.ngrok.io/webhook
```

### 4. 測試對話

1. 在 LINE 中掃描 Bot 的 QR Code
2. 輸入「訂閱」測試訂閱功能
3. 輸入「報告」測試報告功能
4. 輸入「狀態」查看訂閱狀態

### 5. 測試推播

```bash
# 推播報告給所有訂閱者
curl -X POST http://localhost:3001/api/broadcast \
  -H "Content-Type: application/json" \
  -d '{"type": "report"}'

# 推播異常警報
curl -X POST http://localhost:3001/api/broadcast-alert \
  -H "Content-Type: application/json" \
  -d '{
    "alertType": "water",
    "station": "第一站",
    "details": {"moisture": 15.5}
  }'
```

## 常見問題

### Q: Webhook 無法接收訊息

A:

1. 確認 Webhook URL 是 HTTPS（LINE 只接受 HTTPS）
2. 確認 URL 可以從外部訪問
3. 檢查 LINE Console 的 Webhook 設定是否啟用
4. 查看後端日誌是否有錯誤

### Q: 推播失敗

A:

1. 確認 Channel Access Token 正確
2. 確認訂閱者 User ID 有效
3. 檢查是否超過 LINE API 配額限制
4. 查看後端錯誤訊息

### Q: 本地測試如何設定 Webhook

A:
使用 ngrok 建立臨時公開 URL：

```bash
ngrok http 3001
# 使用提供的 HTTPS URL 設定到 LINE Webhook
```

### Q: 如何保存訂閱者資料

A:
當前使用記憶體存儲，重啟服務會遺失。
建議使用資料庫或 JSON 檔案持久化。

## LINE API 配額

### 免費方案

- 推播訊息：500 則/月
- Webhook 接收：無限制
- Reply API：無限制

### 付費方案

- 依據使用量計費
- 無訊息數量限制

## 安全性建議

### 1. 驗證 Webhook 簽章

```javascript
import crypto from "crypto";

function validateSignature(body, signature, channelSecret) {
  const hash = crypto
    .createHmac("SHA256", channelSecret)
    .update(body)
    .digest("base64");
  return hash === signature;
}

app.post("/webhook", (req, res) => {
  const signature = req.headers["x-line-signature"];
  if (!validateSignature(req.body, signature, LINE_CONFIG.channelSecret)) {
    return res.status(401).send("Unauthorized");
  }
  // 處理事件...
});
```

### 2. 環境變數管理

永遠不要將 Token 和 Secret 直接寫入程式碼，使用環境變數：

```bash
# .env
LINE_CHANNEL_ACCESS_TOKEN=your_token
LINE_CHANNEL_SECRET=your_secret
```

```javascript
import dotenv from "dotenv";
dotenv.config();

const LINE_CONFIG = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,
};
```

### 3. 速率限制

實作推播速率限制，避免超過 LINE API 配額。

## 進階功能

### 1. Rich Menu

建立圖形化選單按鈕

### 2. Flex Message

使用自訂格式顯示監測數據

### 3. Quick Reply

提供快速回覆按鈕

### 4. 圖表推播

生成圖表圖片並推播

## 檔案位置

```
agri_dashboard/
├── server.js                         # 後端（包含 LINE Bot）
├── LINE_BOT_README.md                # 本文檔
└── .env                              # 環境變數（需自行建立）
```

## 下一步

1. 建立 LINE Bot 並取得憑證
2. 更新 server.js 中的 Token 和 Secret
3. 使用 ngrok 測試 Webhook
4. 在 LINE 中訂閱並測試功能
5. 部署到生產環境並設定正式 Webhook URL

---

## ✅ LINE Bot 功能已整合完成！

**立即開始使用：**

1. 設定 LINE Bot 憑證
2. 啟動後端服務
3. 在 LINE 中輸入「訂閱」
4. 開始接收監測報告和警報！

🎉 享受智能推播功能！
