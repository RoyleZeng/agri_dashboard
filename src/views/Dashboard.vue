<template>
  <div class="min-h-screen bg-gray-900 py-8 px-4">
    <div class="max-w-7xl mx-auto">
      <!-- 頁面標題 -->
      <div class="text-center mb-8">
        <h1 class="text-4xl font-bold text-green-400 mb-2">🌱 土壤監測儀表板</h1>
        <p class="text-gray-400">名間鄉農業監測系統</p>
        <div class="mt-4 flex items-center justify-center gap-4 text-sm flex-wrap">
          <div class="flex items-center gap-2">
            <div :class="isConnected ? 'bg-green-500' : 'bg-red-500'" class="w-3 h-3 rounded-full animate-pulse"></div>
            <span class="text-gray-400">
              {{ isConnected ? '已連線' : '連線中...' }}
            </span>
          </div>
          <div class="text-gray-400">
            下次更新: {{ countdown }}秒
          </div>
          <div class="text-gray-400">
            最後更新: {{ lastUpdate }}
          </div>
        </div>
      </div>

      <!-- 錯誤訊息 -->
      <div v-if="error" class="bg-red-900/50 border border-red-500 rounded-lg p-4 mb-8">
        <div class="flex items-center gap-2">
          <span class="text-red-400 text-xl">⚠️</span>
          <div>
            <div class="text-red-400 font-bold">連線錯誤</div>
            <div class="text-red-300 text-sm">{{ error }}</div>
          </div>
        </div>
      </div>

      <!-- 載入中 -->
      <div v-if="loading && !latestData.length" class="text-center py-20">
        <div class="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-green-400"></div>
        <p class="text-gray-400 mt-4">載入中...</p>
      </div>

      <!-- 最新數據卡片 -->
      <div v-else>
        <h2 class="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <span>📊</span>
          即時監測數據
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          <DashboardCard v-for="station in latestData" :key="station.station_id" :data="station" />
        </div>

        <!-- 歷史資料圖表 -->
        <div v-if="historyData.length > 0">
          <h2 class="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <span>📈</span>
            歷史趨勢圖表（最近24小時）
          </h2>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <HistoryChart title="土壤溫度趨勢" :data="historyData" dataKey="soil_temp" label="溫度" color="rgb(251, 146, 60)"
              unit="°C" />
            <HistoryChart title="土壤濕度趨勢" :data="historyData" dataKey="soil_moisture" label="濕度"
              color="rgb(59, 130, 246)" unit="%" />
            <HistoryChart title="氮含量趨勢" :data="historyData" dataKey="nitrogen" label="氮含量" color="rgb(34, 197, 94)"
              unit="mg/kg" />
            <HistoryChart title="磷含量趨勢" :data="historyData" dataKey="phosphorus" label="磷含量" color="rgb(168, 85, 247)"
              unit="mg/kg" />
            <HistoryChart title="鉀含量趨勢" :data="historyData" dataKey="potassium" label="鉀含量" color="rgb(234, 179, 8)"
              unit="mg/kg" />
            <HistoryChart title="空氣溫度趨勢" :data="historyData" dataKey="air_temp" label="空氣溫度" color="rgb(239, 68, 68)"
              unit="°C" />
          </div>
        </div>
      </div>
    </div>

    <!-- AI 顧問 -->
    <AIAdvisor :sensor-data="latestData" />

    <!-- LINE Bot 管理 -->
    <LineBotManager />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import DashboardCard from '../components/DashboardCard.vue';
import HistoryChart from '../components/HistoryChart.vue';
import AIAdvisor from '../components/AIAdvisor.vue';
import LineBotManager from '../components/LineBotManager.vue';

const API_BASE_URL = 'http://localhost:3001';
const UPDATE_INTERVAL = 60000; // 60秒

const latestData = ref([]);
const historyData = ref([]);
const loading = ref(true);
const error = ref(null);
const isConnected = ref(false);
const lastUpdate = ref('尚未更新');
const countdown = ref(60);

let updateInterval = null;
let countdownInterval = null;

// 獲取最新數據
const fetchLatestData = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/latest`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();

    if (result.success) {
      latestData.value = result.data;
      isConnected.value = true;
      error.value = null;
      lastUpdate.value = new Date().toLocaleTimeString('zh-TW');
    } else {
      throw new Error(result.error || '獲取數據失敗');
    }
  } catch (err) {
    console.error('獲取最新數據錯誤:', err);
    error.value = err.message;
    isConnected.value = false;
  }
};

// 獲取歷史數據
const fetchHistoryData = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/history?hours=24`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const result = await response.json();

    if (result.success) {
      historyData.value = result.data;
    } else {
      throw new Error(result.error || '獲取歷史數據失敗');
    }
  } catch (err) {
    console.error('獲取歷史數據錯誤:', err);
  }
};

// 獲取所有數據
const fetchData = async () => {
  loading.value = true;
  await Promise.all([
    fetchLatestData(),
    fetchHistoryData()
  ]);
  loading.value = false;

  // 重置倒數計時
  countdown.value = 60;
};

// 倒數計時
const startCountdown = () => {
  countdownInterval = setInterval(() => {
    countdown.value--;
    if (countdown.value < 0) {
      countdown.value = 60;
    }
  }, 1000);
};

// 組件掛載時
onMounted(async () => {
  // 初始載入
  await fetchData();

  // 啟動定時更新（每分鐘）
  updateInterval = setInterval(fetchData, UPDATE_INTERVAL);

  // 啟動倒數計時
  startCountdown();

  console.log('✅ 儀表板已啟動，每60秒自動更新一次');
});

// 組件卸載時清理
onUnmounted(() => {
  if (updateInterval) {
    clearInterval(updateInterval);
  }
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
  console.log('🛑 儀表板已停止');
});
</script>
