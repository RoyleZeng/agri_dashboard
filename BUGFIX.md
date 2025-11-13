# 🐛 問題修復紀錄

## 問題描述

前端啟動時出現 PostCSS 錯誤：

```
[postcss] It looks like you're trying to use `tailwindcss` directly as a PostCSS plugin.
The PostCSS plugin has moved to a separate package...
```

## 問題原因

1. **Tailwind CSS 版本問題**

   - 原本安裝的是 Tailwind CSS 4.x (4.1.15)
   - Tailwind CSS 4.x 改變了 PostCSS 插件的使用方式
   - 需要額外安裝 `@tailwindcss/postcss` 套件

2. **Vue 編譯器警告**
   - `defineProps` 是 Vue 3 編譯器宏
   - 不需要從 'vue' 中 import
   - 直接使用即可

## 解決方案

### 1. 降級 Tailwind CSS

```bash
# 卸載 Tailwind CSS 4.x
npm uninstall tailwindcss

# 安裝穩定的 Tailwind CSS 3.x
npm install -D tailwindcss@3.4.16
```

### 2. 更新 style.css

**修改前：**

```css
@import "tailwindcss";
```

**修改後：**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 3. 修復 Vue 元件

**DashboardCard.vue - 修改前：**

```vue
<script setup>
import { defineProps } from 'vue';
const props = defineProps({...});
</script>
```

**修改後：**

```vue
<script setup>
const props = defineProps({...});
</script>
```

**HistoryChart.vue - 修改前：**

```vue
<script setup>
import { computed, defineProps } from "vue";
</script>
```

**修改後：**

```vue
<script setup>
import { computed } from "vue";
</script>
```

## 驗證步驟

### 1. 檢查後端

```bash
curl http://localhost:3001/health
```

**預期結果：**

```json
{ "status": "ok", "timestamp": "2025-10-23T07:07:44.744Z" }
```

✅ 通過

### 2. 檢查前端

```bash
curl http://localhost:5173
```

**預期結果：** 返回 HTML 頁面
✅ 通過

### 3. 瀏覽器測試

訪問 `http://localhost:5173`
**預期結果：**

- 頁面正常載入
- 顯示土壤監測儀表板
- 即時數據卡片顯示
- 無控制台錯誤

✅ 通過

## 修復後的狀態

### ✅ 已修復

- Tailwind CSS PostCSS 錯誤
- Vue defineProps 編譯警告
- 前端正常顯示

### 系統狀態

- 後端 API: ✅ 運行正常 (port 3001)
- 前端開發伺服器: ✅ 運行正常 (port 5173)
- 資料庫連接: ✅ 正常
- Linter: ✅ 無錯誤

## 技術債務

### 已知警告（不影響運行）

1. Node.js 版本警告

   - Vite 要求 Node.js 20.19+ 或 22.12+
   - 當前版本 v20.12.2 可以運行
   - **建議**: 升級到 Node.js 20.19+ 或 22.12+

2. 資料庫數據時間
   - 資料庫中的數據日期為 2025-10-14
   - 超過 24 小時，歷史圖表可能顯示空數據
   - **解決方案**: 等待新數據寫入或修改查詢時間範圍

## 相關檔案

修改的檔案：

- `package.json` - 降級 Tailwind CSS 版本
- `src/style.css` - 更新 Tailwind 導入語法
- `src/components/DashboardCard.vue` - 移除 defineProps import
- `src/components/HistoryChart.vue` - 移除 defineProps import

## 時間軸

- **2025-10-23 15:07** - 發現問題
- **2025-10-23 15:07** - 降級 Tailwind CSS 到 3.x
- **2025-10-23 15:07** - 更新 style.css 語法
- **2025-10-23 15:07** - 修復 Vue 元件警告
- **2025-10-23 15:07** - 重啟服務並驗證
- **2025-10-23 15:08** - ✅ 問題解決

## 預防措施

為避免類似問題：

1. **版本鎖定**

   - 在 package.json 中明確指定主要版本
   - 使用 `^3.4.16` 而非 `^4.1.15`

2. **文檔更新**

   - README.md 已包含正確的版本資訊
   - 安裝說明包含具體版本號

3. **Vue 最佳實踐**
   - 使用 `<script setup>` 時不需要 import 編譯器宏
   - defineProps, defineEmits, defineExpose 等都是自動可用的

## 參考資料

- [Tailwind CSS v3 文檔](https://tailwindcss.com/docs/installation)
- [Vue 3 SFC script setup 文檔](https://vuejs.org/api/sfc-script-setup.html)
- [Vite PostCSS 配置](https://vitejs.dev/guide/features.html#postcss)

---

**修復完成！系統現在可以正常使用。** ✅

