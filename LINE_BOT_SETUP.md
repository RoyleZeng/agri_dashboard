# ✅ LINE Bot 設定完成

## 🎉 您的 LINE Bot 憑證

### 已設定的資訊

- ✅ **Channel ID**: `2008471016`
- ✅ **Channel Secret**: `f3556d33aa679c315904d1df4bd0b4f0`
- ✅ **Channel Access Token**: 已設定（已寫入 server.js）
- ✅ **Bot 名稱**: 土壤監測Bot
- ✅ **Bot ID**: `@877dgxkl`

---

## 🚀 啟動系統

### 1. 啟動後端（終端機 1）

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

### 2. 啟動前端（終端機 2）

```bash
cd /Users/phoenix/Desktop/project/agri_dashboard
npm run dev
```

### 3. 訪問網頁

開啟瀏覽器：**http://localhost:5173**

---

## 📱 設定 LINE Bot Webhook（重要！）

### 本地開發測試（使用 ngrok）

#### 步驟 1：安裝 ngrok

```bash
# 如果尚未安裝
brew install ngrok

# 或從官網下載
# https://ngrok.com/download
```

#### 步驟 2：啟動 ngrok（終端機 3）

```bash
ngrok http 3001
```

**輸出範例**：
```
Session Status                online
Account                       YourAccount (Plan: Free)
Version                       3.x.x
Region                        Asia Pacific (ap)
Forwarding                    https://abc123.ngrok.io -> http://localhost:3001
```

**複製 HTTPS URL**（例如：`https://abc123.ngrok.io`）

#### 步驟 3：設定 LINE Webhook

1. 回到 [LINE Developers Console](https://developers.line.biz/console/)
2. 進入您的 Channel（土壤監測Bot）
3. 點擊 **「Messaging API」** 分頁
4. 找到 **「Webhook settings」**
5. 在 **「Webhook URL」** 填入：
   ```
   https://abc123.ngrok.io/webhook
   ```
   ⚠️ 記得加上 `/webhook`

6. 點擊 **「Update」**（更新）或 **「儲存」**
7. 點擊 **「Verify」**（驗證）按鈕測試連接
8. 將 **「Use webhook」** 設為 **Enabled**（開啟）

#### 步驟 4：關閉自動回覆（建議）

在同一頁面：
- **「Auto-reply messages」** → 關閉（Disabled）
- **「Greeting messages」** → 關閉（Disabled）

這樣您的 Bot 程式才能完全控制回覆內容。

---

## 🧪 測試 LINE Bot

### 1. 加入您的 Bot

**方法 A：掃描 QR Code**
1. 到 LINE Developers Console
2. Messaging API 分頁
3. 找到 QR Code 並用手機 LINE 掃描

**方法 B：使用 Bot ID**
1. 在 LINE 中搜尋：`@877dgxkl`
2. 點擊加入好友

### 2. 測試指令

在 LINE 對話中輸入：

#### 訂閱功能
```
訂閱
```
**預期回應**：
```
✅ 訂閱成功！

您將會收到：
📊 每日土壤監測報告
⚠️ 異常警報通知
🤖 AI 分析建議

輸入「取消訂閱」可以停止接收通知。
```

#### 獲取報告
```
報告
```
**預期回應**：
```
🌱 土壤監測報告
📅 2025-11-11 15:00:00
━━━━━━━━━━━━━━━━

📍 第一站
⏰ 2025-11-11 13:43:00

1. 第一站表面
   🌡️ 土壤溫度: 24.6°C
   💧 土壤濕度: 26.2%
   ...
```

#### 查看狀態
```
狀態
```

#### 查看幫助
```
幫助
```

---

## 🌐 網頁管理功能

打開 **http://localhost:5173** 後：

### 左下角：📱 LINE 推播管理

點擊後可以：
- 📊 查看訂閱者數量
- ⚡ 推播監測報告給所有訂閱者
- 💬 推播自訂訊息
- 🔄 刷新訂閱者資訊

### 右下角：🤖 AI 顧問

點擊後可以：
- 提問當前土壤狀況
- 獲得灌溉和施肥建議
- AI 分析監測數據

---

## 📊 API 測試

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

---

## ⚠️ 重要注意事項

### 1. ngrok 限制
- **免費版 ngrok URL 會變動**：每次重啟 ngrok，URL 會改變
- 需要重新到 LINE Console 更新 Webhook URL
- 付費版可以使用固定 URL

### 2. Webhook 要求
- ✅ 必須是 HTTPS（ngrok 提供）
- ✅ 必須可從外部訪問
- ✅ 後端必須正在運行

### 3. 免費配額
- LINE Bot：每月 500 則推播訊息
- Reply 和 Webhook 回覆：無限制
- 超過配額需要付費

### 4. 安全性
- ⚠️ 不要公開分享您的 Token 和 Secret
- ⚠️ 如果洩漏，到 LINE Console 重新發行

---

## 🎯 完整啟動流程

### 一次啟動所有服務

```bash
# 終端機 1：後端
cd /Users/phoenix/Desktop/project/agri_dashboard && node server.js

# 終端機 2：前端
cd /Users/phoenix/Desktop/project/agri_dashboard && npm run dev

# 終端機 3：ngrok（測試 LINE Webhook）
ngrok http 3001
```

### 檢查清單

- [ ] 後端運行中（port 3001）
- [ ] 前端運行中（port 5173）
- [ ] ngrok 運行中（取得 HTTPS URL）
- [ ] LINE Webhook URL 已設定
- [ ] LINE Webhook 已啟用
- [ ] LINE 自動回覆已關閉
- [ ] 在 LINE 中加入 Bot
- [ ] 測試「訂閱」指令
- [ ] 測試「報告」指令

---

## 🐛 故障排除

### Q: Bot 沒有回應
**檢查**：
1. 後端是否運行中？
2. ngrok 是否運行中？
3. LINE Webhook URL 是否正確？
4. LINE Webhook 是否已啟用？
5. 自動回覆是否已關閉？

**測試方法**：
```bash
# 測試後端
curl http://localhost:3001/health

# 測試 ngrok URL（替換為您的 URL）
curl https://abc123.ngrok.io/health
```

### Q: Webhook 驗證失敗
**可能原因**：
1. URL 填錯（忘記加 `/webhook`）
2. 後端沒有運行
3. ngrok 沒有運行
4. 防火牆阻擋

**解決方法**：
1. 確認 URL 格式：`https://xxxxx.ngrok.io/webhook`
2. 測試後端：`curl http://localhost:3001/webhook`
3. 查看後端 console 日誌

### Q: 推播失敗
**檢查**：
1. Token 和 Secret 是否正確？
2. 訂閱者是否存在？
3. 是否超過配額限制？

### Q: ngrok URL 一直變動
**解決方法**：
1. 使用 ngrok 付費版（固定 URL）
2. 或部署到正式伺服器（Heroku, AWS, GCP 等）

---

## 🚀 部署到生產環境

### 部署選項

1. **Heroku**（簡單）
2. **AWS EC2 / Google Cloud**（靈活）
3. **Vercel / Netlify**（前端）+ **Railway**（後端）
4. **自己的 VPS**

### 部署後需要：
1. 設定環境變數（不要寫死 Token）
2. 使用正式的 HTTPS 網址
3. 到 LINE Console 更新 Webhook URL
4. 設定資料庫持久化訂閱者資料

---

## 📞 需要幫助？

### 相關文檔
- [LINE_BOT_README.md](LINE_BOT_README.md) - 詳細功能說明
- [SETUP_COMPLETE.md](SETUP_COMPLETE.md) - 完整系統設定
- [AI_ADVISOR_README.md](AI_ADVISOR_README.md) - AI 功能說明

### 官方資源
- [LINE Developers](https://developers.line.biz/)
- [LINE Messaging API 文檔](https://developers.line.biz/en/docs/messaging-api/)
- [ngrok 文檔](https://ngrok.com/docs)

---

## ✅ 設定完成！

您的 LINE Bot 已經準備就緒！

### 快速啟動
```bash
# 三個終端機分別執行：
node server.js          # 後端
npm run dev             # 前端
ngrok http 3001         # ngrok
```

### 下一步
1. 📱 在 LINE 中加入您的 Bot（`@877dgxkl`）
2. ✍️ 輸入「訂閱」開始接收通知
3. 📊 在網頁左下角管理推播功能
4. 🤖 在網頁右下角使用 AI 顧問

🎉 **祝您使用愉快！**

