# 🚀 農業監測儀表板 - 部署指南

## ⚠️ 重要：敏感資訊配置

此專案**不包含**任何 API 金鑰或憑證。在部署前，您需要自行配置以下資訊：

### 1. Google Sheets API 憑證

1. 前往 [Google Cloud Console](https://console.cloud.google.com/)
2. 創建服務帳戶並下載 JSON 金鑰文件
3. 將金鑰文件命名為您選擇的名稱（例如：`service-account-key.json`）
4. 將文件放在專案根目錄
5. 在 Google Sheets 中分享您的試算表給服務帳戶的電子郵件地址

### 2. Google Gemini AI API

1. 前往 [Google AI Studio](https://makersuite.google.com/app/apikey)
2. 創建 API 金鑰
3. 在 `server.js` 第 16 行更新：
   ```javascript
   const GEMINI_API_KEY = 'YOUR_GEMINI_API_KEY';
   ```

### 3. LINE Bot 憑證

1. 前往 [LINE Developers Console](https://developers.line.biz/)
2. 創建 Messaging API Channel
3. 獲取 Channel Access Token 和 Channel Secret
4. 在 `server.js` 第 21-24 行更新：
   ```javascript
   const LINE_CONFIG = {
     channelAccessToken: 'YOUR_CHANNEL_ACCESS_TOKEN',
     channelSecret: 'YOUR_CHANNEL_SECRET'
   };
   ```

### 4. Google Sheets ID

在 `server.js` 第 11 行更新您的 Google Sheets ID：
```javascript
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';
```

## 📦 安裝步驟

```bash
# 1. 克隆專案
git clone https://github.com/RoyleZeng/agri_dashboard.git
cd agri_dashboard

# 2. 安裝依賴
npm install

# 3. 配置敏感資訊（參考上方說明）

# 4. 啟動後端伺服器
node server.js

# 5. 在新終端啟動前端開發伺服器
npm run dev
```

## 🌐 LINE Bot Webhook 設定

如需使用 LINE Bot 推播功能：

1. 使用 ngrok 或其他工具將本地伺服器公開到網際網路：
   ```bash
   ngrok http 3001
   ```

2. 在 LINE Developers Console 設定 Webhook URL：
   ```
   https://YOUR_NGROK_URL/webhook
   ```

3. 啟用 Webhook

## 📊 資料來源

此專案設計用於從 Google Sheets 讀取感測器數據，試算表格式應包含以下欄位：

- `time` - 時間戳記
- `station_id` - 監測站 ID
- `device` - 裝置名稱
- `soil_temp` - 土壤溫度
- `soil_moistureair` - 土壤濕度
- `nitrogen` - 氮含量
- `phosphorus` - 磷含量
- `potassium` - 鉀含量
- `air_temp` - 空氣溫度
- `air_humidity` - 空氣濕度

## 🔒 安全性注意事項

- ❌ **絕對不要**將 API 金鑰或憑證提交到 Git
- ✅ 所有敏感文件已在 `.gitignore` 中排除
- ✅ 建議使用環境變數來管理敏感資訊
- ✅ 定期輪換 API 金鑰

## 📝 更多文檔

- `README.md` - 專案概述
- `SETUP_COMPLETE.md` - 完整設定指南
- `LINE_BOT_README.md` - LINE Bot 功能說明
- `AI_ADVISOR_README.md` - AI 顧問功能說明
- `GOOGLE_SHEETS_README.md` - Google Sheets 整合說明

## 🆘 問題排除

如遇到問題，請參考各功能的專屬 README 文件，或在 GitHub Issues 提出問題。

