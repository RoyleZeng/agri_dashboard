# 📊 Google Sheets 資料來源說明

## 概述

系統已切換為從 Google Sheets 讀取資料，無需 PostgreSQL 資料庫。

## Google Sheets 資訊

**Spreadsheet URL**: https://docs.google.com/spreadsheets/d/19WwbA_eKULegQKqQxrvgr402p83PBFjxgJaRc_rkMek/edit?gid=0#gid=0

**Spreadsheet ID**: `19WwbA_eKULegQKqQxrvgr402p83PBFjxgJaRc_rkMek`

**工作表名稱**: `工作表1`

**資料範圍**: `A:K` (欄位 A 到 K)

## 資料欄位

| 欄位名稱 | 說明 | 類型 |
|---------|------|------|
| time | 時間戳記 | DateTime |
| station_id | 站點 ID | String |
| device | 設備名稱 | String |
| soil_temp | 土壤溫度 | Number (°C) |
| soil_moistureair | 土壤濕度 | Number (%) |
| nitrogen | 氮含量 | Number (mg/kg) |
| phosphorus | 磷含量 | Number (mg/kg) |
| potassium | 鉀含量 | Number (mg/kg) |
| air_temp | 空氣溫度 | Number (°C) |
| air_humidity | 空氣濕度 | Number (%) |

## 監測站點

根據 Google Sheets 數據，系統監測以下站點：

1. **第一站**
   - 第一站表面
   - 第一站15公分
   - 第一站25公分

2. **第二站**
   - 第二站表面
   - 第二站15公分
   - 第二站25公分
   - 茶園溫溼度感測器

3. **第三站**
   - 第三站表面
   - 第三站15公分
   - 第三站25公分

4. **第四站**
   - 第四站表面
   - 第四站15公分
   - 第四站25公分

## Service Account 設定

### 1. Service Account 金鑰檔案

已放置在專案根目錄：
```
agri-473507-9b42460bbc21.json
```

### 2. Service Account Email
```
agri-data@agri-473507.iam.gserviceaccount.com
```

### 3. 權限設定

⚠️ **重要**: 必須將 Service Account 加入 Google Sheets 的共用權限：

1. 開啟 Google Sheets: https://docs.google.com/spreadsheets/d/19WwbA_eKULegQKqQxrvgr402p83PBFjxgJaRc_rkMek/edit
2. 點擊右上角「共用」按鈕
3. 新增以下 Email 並給予「檢視者」權限：
   ```
   agri-data@agri-473507.iam.gserviceaccount.com
   ```
4. 點擊「傳送」

## 安裝套件

系統已安裝 Google Sheets API 套件：

```bash
npm install googleapis
```

## 啟動方式

### 1. 啟動後端 API

```bash
node server.js
```

或使用 npm script:
```bash
npm run server
```

**預期輸出**:
```
🚀 後端 API 伺服器運行在 http://localhost:3001
📊 數據來源: Google Sheets
📋 Spreadsheet ID: 19WwbA_eKULegQKqQxrvgr402p83PBFjxgJaRc_rkMek
📊 API 端點:
   - GET /api/latest - 獲取最新數據
   - GET /api/history?hours=24 - 獲取歷史數據
   - GET /api/stations - 獲取站點列表
```

### 2. 啟動前端

```bash
npm run dev
```

### 3. 訪問系統

打開瀏覽器: **http://localhost:5173**

## API 端點說明

### 1. GET /api/latest

獲取所有站點的最新數據（自動合併多深度感測器）

**回應格式**:
```json
{
  "success": true,
  "data": [
    {
      "station_id": "第一站",
      "time": "2025-11-11T13:43:00.000Z",
      "sensors": [
        {
          "device": "第一站表面",
          "depth": 0,
          "soil_temp": 24.6,
          "soil_moisture": 26.2,
          "nitrogen": 0,
          "phosphorus": 0,
          "potassium": 0,
          "air_temp": null,
          "air_humidity": null
        },
        {
          "device": "第一站15公分",
          "depth": 15,
          "soil_temp": 24.8,
          "soil_moisture": 38.4,
          ...
        }
      ]
    }
  ],
  "timestamp": "2025-11-11T14:00:00.000Z"
}
```

### 2. GET /api/history?hours=24

獲取歷史數據（每分鐘每站點的平均值）

**參數**:
- `hours`: 小時數（預設 24）
- `station_id`: 站點 ID（選填，用於過濾特定站點）

**回應格式**:
```json
{
  "success": true,
  "data": [
    {
      "time": "2025-11-11T12:00:00.000Z",
      "station_id": "第一站",
      "soil_temp": 24.7,
      "soil_moisture": 35.2,
      "nitrogen": 5.3,
      "phosphorus": 2.1,
      "potassium": 15.6,
      "air_temp": null,
      "air_humidity": null
    }
  ],
  "count": 100,
  "timestamp": "2025-11-11T14:00:00.000Z"
}
```

### 3. GET /api/stations

獲取所有站點列表

**回應格式**:
```json
{
  "success": true,
  "data": [
    {
      "station_id": "第一站",
      "devices": ["第一站表面", "第一站15公分", "第一站25公分"]
    }
  ],
  "timestamp": "2025-11-11T14:00:00.000Z"
}
```

## 數據處理邏輯

### 1. 最新數據合併

- 從 Google Sheets 讀取所有數據
- 按站點分組
- 找出每個站點的最新時間
- 取該時間點（±1分鐘內）的所有深度數據
- 按深度排序（表面 → 15公分 → 25公分）
- 合併為單一站點物件

### 2. 歷史數據聚合

- 過濾指定時間範圍內的數據
- 按分鐘和站點分組
- 計算同一分鐘內多個深度的平均值
- 按時間排序
- 返回圖表數據

### 3. 異常檢測（前端）

系統會自動檢測並顯示異常：

**缺水警報** (濕度 < 20%):
- 紅色警報框
- 警報訊息：「土壤濕度過低，建議立即灌溉」

**氮磷鉀異常** (任一值 > 100 mg/kg):
- 黃色警報框
- 警報訊息：「氮磷鉀含量異常偏高，請檢查施肥狀況」

## 測試步驟

### 1. 測試健康檢查
```bash
curl http://localhost:3001/health
```
預期: `{"status":"ok","timestamp":"..."}`

### 2. 測試最新數據
```bash
curl http://localhost:3001/api/latest
```
預期: 返回 4 個站點的合併數據

### 3. 測試歷史數據
```bash
curl "http://localhost:3001/api/history?hours=1"
```
預期: 返回最近 1 小時的數據

### 4. 測試站點列表
```bash
curl http://localhost:3001/api/stations
```
預期: 返回所有站點及其設備列表

## 常見問題

### Q: 後端啟動失敗，顯示權限錯誤
A: 確認已將 Service Account Email 加入 Google Sheets 的共用權限。

### Q: API 返回空數據
A: 
1. 確認 Google Sheets 中有數據
2. 確認工作表名稱為「工作表1」
3. 確認欄位名稱正確

### Q: 時間格式錯誤
A: Google Sheets 中的時間格式應為：`YYYY-MM-DD HH:MM:SS`
例如：`2025-11-11 13:43:00`

### Q: 前端顯示連線錯誤
A: 
1. 確認後端 API 正在運行（port 3001）
2. 檢查瀏覽器控制台是否有 CORS 錯誤
3. 確認 API_BASE_URL 設定正確

## 優勢

### ✅ 無需資料庫
- 不需要 PostgreSQL 伺服器
- 不需要維護資料庫連線
- 數據存儲在 Google Sheets

### ✅ 易於管理
- 可以直接在 Google Sheets 編輯數據
- 支援多人協作
- 自動備份（Google Drive）

### ✅ 即時更新
- API 每次調用都讀取最新數據
- 前端每分鐘自動刷新

### ✅ 成本低
- Google Sheets 免費
- 無需資料庫主機費用

## 注意事項

### ⚠️ API 配額限制

Google Sheets API 有使用配額：
- 每分鐘 60 次讀取請求
- 每日 500 次讀取請求

建議：
- 實作快取機制
- 避免過於頻繁的 API 調用

### ⚠️ 回應速度

- Google Sheets API 回應時間約 200-500ms
- 比直接查詢資料庫稍慢
- 適合資料量不大的應用

### ⚠️ 資料完整性

- 確保 Google Sheets 數據格式正確
- 空值會被轉換為 null
- 時間格式需要一致

## 檔案結構

```
agri_dashboard/
├── agri-473507-9b42460bbc21.json   # Service Account 金鑰
├── server.js                         # 後端 API（Google Sheets）
├── src/
│   ├── components/
│   │   ├── DashboardCard.vue        # 數據卡片（含異常檢測）
│   │   └── HistoryChart.vue         # 歷史圖表
│   └── views/
│       └── Dashboard.vue            # 主儀表板
├── package.json
└── GOOGLE_SHEETS_README.md          # 本文檔
```

## 切換回 PostgreSQL

如需切換回 PostgreSQL：

1. 還原舊的 `server.js` 檔案
2. 更新資料庫連線設定
3. 重新啟動後端

---

**✅ Google Sheets 整合完成！**

**📊 數據來源**: [Google Sheets](https://docs.google.com/spreadsheets/d/19WwbA_eKULegQKqQxrvgr402p83PBFjxgJaRc_rkMek/edit?gid=0#gid=0)

**🚀 立即啟動**: 
```bash
node server.js  # 後端
npm run dev     # 前端
```

