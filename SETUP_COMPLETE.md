# 🎉 系統設定完成指南

## 已整合功能

✅ **Google Sheets 資料來源** - 即時讀取監測數據  
✅ **Gemini AI 顧問** - 智能農業建議  
✅ **LINE Bot 推播** - 訂閱者通知系統  
✅ **異常檢測** - 自動警報系統  
✅ **歷史圖表** - 24 小時趨勢分析

---

## 🚀 啟動步驟

### 1. 設定 LINE Bot（選填）

如需使用 LINE 推播功能，請先設定：

#### a. 建立 LINE Bot

1. 訪問 [LINE Developers Console](https://developers.line.biz/console/)
2. 建立新的 Messaging API Channel
3. 取得 **Channel Access Token** 和 **Channel Secret**

#### b. 更新設定

在 `server.js` 第 21-24 行，替換為您的憑證：

```javascript
const LINE_CONFIG = {
  channelAccessToken: "您的_CHANNEL_ACCESS_TOKEN",
  channelSecret: "您的_CHANNEL_SECRET",
};
```

或建立 `.env` 檔案（推薦）：

```bash
LINE_CHANNEL_ACCESS_TOKEN=您的_token
LINE_CHANNEL_SECRET=您的_secret
```

#### c. 設定 Webhook（本地測試需要）

使用 ngrok 建立公開 URL：

```bash
# 安裝 ngrok（如果尚未安裝）
brew install ngrok

# 啟動 ngrok
ngrok http 3001

# 複製 HTTPS URL（如：https://xxxx.ngrok.io）
# 到 LINE Developers Console 設定 Webhook URL：
# https://xxxx.ngrok.io/webhook
```

### 2. 啟動後端服務

開啟終端機，執行：

```bash
cd /Users/phoenix/Desktop/project/agri_dashboard
node server.js
```

**預期輸出**：

```
🚀 後端 API 伺服器運行在 http://localhost:3001
📊 數據來源: Google Sheets
📋 Spreadsheet ID: 19WwbA_eKULegQKqQxrvgr402p83PBFjxgJaRc_rkMek
📊 API 端點:
   - GET /api/latest - 獲取最新數據
   - GET /api/history?hours=24 - 獲取歷史數據
   - GET /api/stations - 獲取站點列表
```

### 3. 啟動前端服務

開啟**另一個**終端機，執行：

```bash
cd /Users/phoenix/Desktop/project/agri_dashboard
npm run dev
```

**預期輸出**：

```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### 4. 訪問系統

開啟瀏覽器，訪問：

👉 **http://localhost:5173**

---

## 📱 系統功能使用

### 儀表板主頁

- 📊 **即時監測數據** - 自動每分鐘更新
- 📈 **歷史趨勢圖表** - 查看 24 小時數據變化
- ⚠️ **異常警報** - 自動檢測缺水和養分異常

### AI 顧問（右下角）

點擊 **🤖 AI 顧問** 按鈕：

**快速問題**：

- 分析當前土壤狀況
- 需要灌溉嗎？
- 施肥建議
- 比較各站點差異
- 有什麼異常？

**自訂提問**：

- 輸入任何農業相關問題
- AI 會根據當前監測數據回答

### LINE Bot 管理（左下角）

點擊 **📱 LINE 推播** 按鈕：

**功能**：

- 📊 查看訂閱者數量
- ⚡ 推播監測報告給所有訂閱者
- 💬 推播自訂訊息
- 📱 查看 LINE Bot 使用說明

### LINE Bot 用戶端

用戶可以在 LINE 中使用以下指令：

| 指令       | 功能             |
| ---------- | ---------------- |
| `訂閱`     | 開始接收通知     |
| `取消訂閱` | 停止接收通知     |
| `報告`     | 立即獲取監測報告 |
| `狀態`     | 查看訂閱狀態     |
| `幫助`     | 顯示指令說明     |

---

## 🔧 API 測試

### 測試訂閱者列表

```bash
curl http://localhost:3001/api/subscribers
```

### 測試推播報告

```bash
curl -X POST http://localhost:3001/api/broadcast \
  -H "Content-Type: application/json" \
  -d '{"type": "report"}'
```

### 測試推播警報

```bash
curl -X POST http://localhost:3001/api/broadcast-alert \
  -H "Content-Type: application/json" \
  -d '{
    "alertType": "water",
    "station": "第一站",
    "details": {"moisture": 15.5}
  }'
```

### 測試 AI 建議

```bash
curl -X POST http://localhost:3001/api/ai-advice \
  -H "Content-Type: application/json" \
  -d '{
    "sensorData": [],
    "userQuestion": "當前土壤狀況如何？"
  }'
```

---

## 📂 專案結構

```
agri_dashboard/
├── server.js                              # 後端 API
│   ├── Google Sheets 資料讀取
│   ├── Gemini AI 整合
│   └── LINE Bot 功能
│
├── src/
│   ├── components/
│   │   ├── DashboardCard.vue             # 監測數據卡片
│   │   ├── HistoryChart.vue              # 歷史圖表
│   │   ├── AIAdvisor.vue                 # AI 顧問對話框
│   │   └── LineBotManager.vue            # LINE Bot 管理面板
│   │
│   └── views/
│       └── Dashboard.vue                  # 主儀表板
│
├── README.md                              # 專案說明
├── LINE_BOT_README.md                     # LINE Bot 詳細說明
├── AI_ADVISOR_README.md                   # AI 顧問詳細說明
├── GOOGLE_SHEETS_README.md                # Google Sheets 說明
├── GEMINI_API_QUOTA.md                    # Gemini API 配額說明
└── SETUP_COMPLETE.md                      # 本文檔
```

---

## ⚙️ 系統設定

### Google Sheets

- ✅ 已設定
- Spreadsheet ID: `19WwbA_eKULegQKqQxrvgr402p83PBFjxgJaRc_rkMek`
- Service Account: `agri-data@agri-473507.iam.gserviceaccount.com`

### Gemini AI

- ✅ 已設定
- Model: `gemini-1.5-flash`
- API Key: 已配置

### LINE Bot

- ⚠️ 需要您設定 Token 和 Secret
- 功能已完整實作
- 設定後即可使用

---

## 🎯 使用場景

### 場景 1：每日監測

1. 打開儀表板查看即時數據
2. 點擊 AI 顧問詢問「分析當前土壤狀況」
3. 根據建議進行農業管理

### 場景 2：異常警報

系統檢測到異常時：

1. 儀表板會高亮顯示異常站點
2. 自動推播警報給 LINE 訂閱者
3. 用戶可立即查看詳情並採取行動

### 場景 3：定期報告

管理員可以：

1. 點擊左下角 LINE Bot 管理
2. 推播監測報告給所有訂閱者
3. 或設定定時自動推播

### 場景 4：用戶查詢

用戶可以在 LINE 中：

1. 輸入「報告」立即獲取最新數據
2. 隨時查看訂閱狀態
3. 取消或重新訂閱

---

## 📝 注意事項

### Google Sheets

- 每分鐘最多 60 次 API 請求
- 確保 Service Account 有權限訪問

### Gemini AI

- 免費配額：每分鐘 15 次請求
- 建議適度使用

### LINE Bot

- 免費方案：每月 500 則推播訊息
- 需要 HTTPS Webhook URL（本地測試用 ngrok）
- 訂閱者資料目前存在記憶體（重啟會遺失）

---

## 🐛 故障排除

### 後端無法啟動

**檢查**：

1. 確認 Node.js 版本（需要 v20+）
2. 確認所有套件已安裝：`npm install`
3. 檢查 Google Sheets 憑證檔案存在

**錯誤**: `@line/bot-sdk does not provide an export named 'default'`  
**解決**: 已修正，使用 `import { messagingApi } from '@line/bot-sdk'`

### 前端無法顯示數據

**檢查**：

1. 後端是否正常運行（port 3001）
2. 瀏覽器控制台是否有錯誤
3. 測試 API：`curl http://localhost:3001/api/latest`

### LINE Bot 無法接收訊息

**檢查**：

1. Webhook URL 是否設定正確
2. URL 必須是 HTTPS
3. Token 和 Secret 是否正確
4. LINE Console 的 Webhook 是否啟用

### AI 回應錯誤

**檢查**：

1. Gemini API Key 是否正確
2. 是否超過配額限制（429 錯誤）
3. 等待 1 分鐘後重試

---

## 📞 技術支援

### 相關文檔

- [LINE Bot 詳細說明](LINE_BOT_README.md)
- [AI 顧問說明](AI_ADVISOR_README.md)
- [Google Sheets 說明](GOOGLE_SHEETS_README.md)
- [Gemini API 配額](GEMINI_API_QUOTA.md)

### 官方資源

- [LINE Developers](https://developers.line.biz/)
- [Google AI Studio](https://aistudio.google.com/)
- [Vue.js 文檔](https://vuejs.org/)
- [Chart.js 文檔](https://www.chartjs.org/)

---

## ✨ 系統已就緒！

### 快速啟動命令

```bash
# 終端機 1：後端
cd /Users/phoenix/Desktop/project/agri_dashboard && node server.js

# 終端機 2：前端
cd /Users/phoenix/Desktop/project/agri_dashboard && npm run dev

# 瀏覽器
open http://localhost:5173
```

### 下一步建議

1. ⭐ 設定 LINE Bot 憑證（如需推播功能）
2. 🧪 測試所有功能
3. 📱 邀請用戶訂閱 LINE Bot
4. 🚀 部署到生產環境

---

**祝您使用愉快！** 🎉🌱

如有任何問題，請參考相關文檔或聯繫技術支援。
