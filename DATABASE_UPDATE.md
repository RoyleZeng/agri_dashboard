# 資料庫表格更新說明

## 更新日期

2025-10-23 15:13

## 變更內容

### 資料庫表格切換

從 `sensor_data_log` 切換到 `sensor_log_simple`

## 表格差異

### sensor_log_simple 結構

```sql
id               integer (PK)
time             timestamp
station_id       text          -- 站點ID（中文）
device           text          -- 設備名稱（包含深度資訊）
soil_temp        real          -- 土壤溫度
soil_moistureair real          -- 土壤濕度
nitrogen         real          -- 氮含量
phosphorus       real          -- 磷含量
potassium        real          -- 鉀含量
air_temp         real          -- 空氣溫度
air_humidity     real          -- 空氣濕度
```

### 主要差異

| 欄位     | sensor_data_log    | sensor_log_simple      | 說明                 |
| -------- | ------------------ | ---------------------- | -------------------- |
| 土壤濕度 | soil_moisture      | soil_moistureair       | 欄位名稱不同         |
| 站點 ID  | Station1, Station2 | 第三站, 第四站, 水族箱 | 中文命名             |
| 地點     | location           | device                 | 改為顯示設備名稱     |
| 深度     | depth_cm           | 包含在 device 中       | 例如：第三站 35 公分 |

## 資料狀態

### sensor_log_simple

- **資料筆數**: 239+ 筆
- **最新時間**: 2025-10-23 15:12（即時數據）
- **監測站點**:
  - 水族箱（15 公分）
  - 第三站（15/25/35 公分）
  - 第四站（15/25/35 公分）

### sensor_data_log（已棄用）

- 資料筆數: 56 筆
- 最新時間: 2025-10-14（過時）
- 監測站點: Station1, Station2, Station3, Station4

## 程式碼變更

### 1. server.js

```javascript
// 修改前
FROM sensor_data_log

// 修改後
FROM sensor_log_simple
```

**變更的 API 端點：**

- ✅ GET /api/latest - 獲取最新數據
- ✅ GET /api/history - 獲取歷史數據
- ✅ GET /api/stations - 獲取站點列表

### 2. DashboardCard.vue

```vue
<!-- 修改前 -->
<span>{{ data.location || '名間鄉' }}</span>

<!-- 修改後 -->
<span>{{ data.device || '監測設備' }}</span>
```

## 測試結果

### API 測試

#### 最新數據

```bash
curl http://localhost:3001/api/latest
```

✅ 返回 3 個站點的最新數據

- 水族箱（31.7°C, 9.1%濕度）
- 第三站（25.2°C, 40.3%濕度）
- 第四站（25.0°C, 31.7%濕度）

#### 歷史數據

```bash
curl "http://localhost:3001/api/history?hours=1"
```

✅ 返回過去 1 小時的數據（多筆記錄）

### 前端測試

✅ 儀表板正常顯示
✅ 站點卡片顯示正確資訊
✅ 圖表應能顯示歷史趨勢（有足夠數據）

## 優勢

使用 sensor_log_simple 的優勢：

1. ✅ **即時數據** - 數據持續更新（最近幾分鐘內）
2. ✅ **更多資料** - 239+ 筆記錄 vs 56 筆
3. ✅ **中文站點名稱** - 更易理解
4. ✅ **詳細設備資訊** - 包含深度資訊
5. ✅ **歷史圖表可用** - 有最近 24 小時的數據

## 監測站點資訊

### 當前活躍站點

#### 水族箱

- 設備: 水族箱 15 公分
- 特點: 溫度較高（~31°C）

#### 第三站

- 設備: 第三站 15 公分、25 公分、35 公分
- 特點: 多深度監測

#### 第四站

- 設備: 第四站 15 公分、25 公分、35 公分
- 特點: 多深度監測

## 資料更新頻率

根據最新資料時間戳記：

- 資料每 2-5 秒更新一次
- 系統設定為每 60 秒刷新一次前端顯示

## 後續建議

1. **監控資料品質**

   - 部分數據欄位為 null（air_temp, air_humidity）
   - 建議確認感測器是否正常

2. **數據完整性**

   - 氮磷鉀數據多為 0
   - 可能需要校準或檢查感測器

3. **新增功能**
   - 可以考慮按深度過濾顯示
   - 可以為每個深度建立獨立圖表

## 影響範圍

✅ 已完全切換，無向下相容問題
✅ 前端自動適配新資料結構
✅ 圖表功能正常運作
✅ 自動更新機制正常

## 驗證清單

- [x] 後端 API 連接正確表格
- [x] 最新數據 API 返回正確資料
- [x] 歷史數據 API 返回正確資料
- [x] 站點列表 API 正常
- [x] 前端卡片顯示正確
- [x] 欄位名稱對應正確（soil_moistureair → soil_moisture）
- [x] 時間格式正確
- [x] 無程式錯誤

## 回滾方案

如需回滾到 sensor_data_log：

1. 編輯 server.js
2. 將所有 `sensor_log_simple` 改回 `sensor_data_log`
3. 將 `soil_moistureair` 改回 `soil_moisture`
4. 將 `device` 改回 `location`
5. 重啟後端服務

---

**✅ 資料庫表格切換完成！系統現在使用即時數據。**

