# 🔑 Gemini API 配額管理說明

## 當前問題

您遇到了 API 配額限制錯誤：

```
[429 Too Many Requests] You exceeded your current quota
```

## 配額限制 (免費方案)

### Gemini 2.0 Flash Experimental

- 每分鐘請求數：**15 次**
- 每分鐘輸入 Token：**1,000,000**
- 每天請求數：**1,500 次**

### Gemini 1.5 Flash / Pro

- 每分鐘請求數：**15 次**
- 每分鐘輸入 Token：**1,000,000**
- 每天請求數：**1,500 次**

## 可用模型列表

### ✅ 穩定版本（推薦）

1. **gemini-1.5-flash** (推薦)

   - 速度：⚡⚡⚡ 最快
   - 成本：💰 免費額度充足
   - 適用：日常對話、即時分析

2. **gemini-1.5-pro**
   - 速度：⚡⚡ 較慢
   - 成本：💰 免費額度有限
   - 適用：深度分析、複雜問題

### ⚠️ 實驗版本

3. **gemini-2.0-flash-exp**
   - 速度：⚡⚡⚡ 最快
   - 成本：💰 可能有配額限制
   - 適用：測試最新功能

### ❌ 不存在的模型

- ~~gemini-2.5-flash~~ (尚未發布)

## 解決方案

### 方案 1: 等待配額重置

配額每分鐘重置一次。錯誤訊息顯示：

```
Please retry in 11.5s
```

等待 15 秒後重試。

### 方案 2: 使用穩定模型（推薦）

修改 `server.js` 使用 `gemini-1.5-flash`：

```javascript
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
```

### 方案 3: 申請付費方案

訪問 [Google AI Studio](https://aistudio.google.com/) 升級到付費方案：

**付費方案配額**：

- 每分鐘請求數：**2,000 次**
- 每分鐘輸入 Token：**4,000,000**
- 按使用量計費

## 當前配置

**API Key**: `AIzaSyDzrIECZE6ctf4r0_eE59nuneZbih8UbwI`

**當前模型**: `gemini-2.5-flash` (❌ 此模型不存在)

**建議改為**: `gemini-1.5-flash`

## 修改步驟

### 1. 停止後端

```bash
pkill -f "node server.js"
```

### 2. 編輯 server.js

找到第 17 行：

```javascript
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
```

改為：

```javascript
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
```

### 3. 重新啟動

```bash
node server.js
```

## 配額監控

### 查看使用量

訪問：https://aistudio.google.com/app/apikey

查看您的：

- 今日使用量
- 剩餘配額
- 使用歷史

### 避免配額用完

1. **限制請求頻率**

   - 不要連續快速提問
   - 建議間隔至少 5 秒

2. **優化提示詞**

   - 避免過長的輸入
   - 精簡問題描述

3. **快取回應**
   - 相同問題使用快取
   - 避免重複查詢

## 錯誤代碼說明

### 429 Too Many Requests

- **原因**: 超過每分鐘請求限制
- **解決**: 等待 1 分鐘後重試

### 403 Forbidden

- **原因**: API Key 無效或已禁用
- **解決**: 檢查 API Key 設定

### 404 Not Found

- **原因**: 模型名稱錯誤
- **解決**: 使用正確的模型名稱

## 最佳實踐

### 1. 使用穩定模型

```javascript
// ✅ 推薦
model: "gemini-1.5-flash";

// ⚠️ 謹慎使用（可能有配額問題）
model: "gemini-2.0-flash-exp";

// ❌ 不存在
model: "gemini-2.5-flash";
```

### 2. 實作重試邏輯

在 `server.js` 中添加重試機制：

```javascript
async function generateWithRetry(prompt, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const result = await model.generateContent(prompt);
      return result;
    } catch (error) {
      if (error.message.includes("429")) {
        // 等待並重試
        await new Promise((resolve) => setTimeout(resolve, 2000 * (i + 1)));
        continue;
      }
      throw error;
    }
  }
  throw new Error("重試次數已達上限");
}
```

### 3. 添加速率限制

使用 express-rate-limit：

```bash
npm install express-rate-limit
```

```javascript
import rateLimit from "express-rate-limit";

const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 分鐘
  max: 10, // 限制 10 次請求
  message: "請求過於頻繁，請稍後再試",
});

app.post("/api/ai-advice", aiLimiter, async (req, res) => {
  // ...
});
```

## 檢查配額狀態

```bash
# 測試 API 是否可用
curl -X POST \
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyDzrIECZE6ctf4r0_eE59nuneZbih8UbwI" \
  -H "Content-Type: application/json" \
  -d '{"contents":[{"parts":[{"text":"Hello"}]}]}'
```

如果返回 429，表示配額已用完。

## 總結

### ⚠️ 當前問題

- 使用了不存在的模型 `gemini-2.5-flash`
- 或者 API 配額已達上限

### ✅ 建議方案

1. **立即**: 改用 `gemini-1.5-flash`
2. **短期**: 等待配額重置（每分鐘）
3. **長期**: 考慮付費方案或實作速率限制

### 📝 下一步

1. 編輯 `server.js`
2. 將模型改為 `gemini-1.5-flash`
3. 重啟後端
4. 測試 AI 功能

---

**需要協助嗎？**

如果需要我幫您修改為穩定的模型，請告訴我！
