<template>
    <div class="fixed bottom-6 left-6 z-50">
        <!-- 管理按鈕 -->
        <button v-if="!isOpen" @click="togglePanel"
            class="bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full p-4 shadow-2xl hover:scale-110 transition-transform duration-300 flex items-center gap-2">
            <span class="text-2xl">📱</span>
            <span class="font-bold">LINE 推播</span>
            <span v-if="subscriberCount > 0" class="bg-white text-green-600 rounded-full px-2 py-1 text-xs font-bold">
                {{ subscriberCount }}
            </span>
        </button>

        <!-- 管理面板 -->
        <div v-if="isOpen" class="bg-gray-800 rounded-2xl shadow-2xl border-2 border-green-500 w-96 flex flex-col">
            <!-- 標題列 -->
            <div
                class="bg-gradient-to-r from-green-600 to-emerald-600 p-4 rounded-t-2xl flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <span class="text-2xl">📱</span>
                    <div>
                        <h3 class="text-white font-bold">LINE Bot 管理</h3>
                        <p class="text-xs text-green-100">訂閱者：{{ subscriberCount }} 人</p>
                    </div>
                </div>
                <button @click="togglePanel" class="text-white hover:bg-white/20 rounded-full p-2 transition">
                    ✕
                </button>
            </div>

            <!-- 內容區 -->
            <div class="p-4 space-y-4 max-h-[500px] overflow-y-auto bg-gray-900">
                <!-- 訂閱者資訊 -->
                <div class="bg-gray-800 rounded-lg p-4 border border-gray-700">
                    <div class="flex items-center justify-between mb-2">
                        <h4 class="text-white font-semibold flex items-center gap-2">
                            <span>👥</span>
                            <span>訂閱者管理</span>
                        </h4>
                        <button @click="fetchSubscribers" class="text-green-400 hover:text-green-300 text-sm">
                            🔄 刷新
                        </button>
                    </div>
                    <div class="text-gray-400 text-sm space-y-1">
                        <p>當前訂閱人數：<span class="text-white font-bold">{{ subscriberCount }}</span></p>
                        <p class="text-xs text-gray-500">
                            訂閱者可透過 LINE 輸入「訂閱」加入
                        </p>
                    </div>
                </div>

                <!-- 快速推播按鈕 -->
                <div class="bg-gray-800 rounded-lg p-4 border border-gray-700">
                    <h4 class="text-white font-semibold mb-3 flex items-center gap-2">
                        <span>⚡</span>
                        <span>快速推播</span>
                    </h4>
                    <div class="space-y-2">
                        <button @click="broadcastReport" :disabled="isSending || subscriberCount === 0"
                            class="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed font-medium">
                            <span v-if="!isSending">📊 推播監測報告</span>
                            <span v-else>⏳ 推播中...</span>
                        </button>

                        <button @click="showCustomMessage = !showCustomMessage" :disabled="subscriberCount === 0"
                            class="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed font-medium">
                            💬 自訂訊息推播
                        </button>
                    </div>
                </div>

                <!-- 自訂訊息輸入 -->
                <div v-if="showCustomMessage" class="bg-gray-800 rounded-lg p-4 border border-gray-700">
                    <h4 class="text-white font-semibold mb-3">自訂訊息</h4>
                    <textarea v-model="customMessage" placeholder="輸入要推播的訊息..."
                        class="w-full bg-gray-900 text-white rounded-lg px-3 py-2 border border-gray-700 focus:border-purple-500 focus:outline-none min-h-[100px] text-sm"></textarea>
                    <div class="flex gap-2 mt-3">
                        <button @click="broadcastCustomMessage" :disabled="isSending || !customMessage.trim()"
                            class="flex-1 bg-purple-500 hover:bg-purple-600 text-white py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium">
                            發送
                        </button>
                        <button @click="showCustomMessage = false; customMessage = ''"
                            class="px-4 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg transition text-sm">
                            取消
                        </button>
                    </div>
                </div>

                <!-- 推播結果 -->
                <div v-if="lastResult" :class="resultClasses">
                    <div class="flex items-start gap-2">
                        <span class="text-lg">{{ lastResult.success ? '✅' : '❌' }}</span>
                        <div class="flex-1">
                            <p class="font-medium">{{ lastResult.message }}</p>
                            <p v-if="lastResult.count !== undefined" class="text-xs mt-1 opacity-80">
                                推播給 {{ lastResult.count }} 位訂閱者
                            </p>
                            <p class="text-xs mt-1 opacity-60">
                                {{ formatTime(lastResult.timestamp) }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- LINE Bot 說明 -->
                <div class="bg-gray-800 rounded-lg p-4 border border-gray-700">
                    <h4 class="text-white font-semibold mb-2 flex items-center gap-2">
                        <span>ℹ️</span>
                        <span>使用說明</span>
                    </h4>
                    <div class="text-gray-400 text-xs space-y-1">
                        <p>1. 用戶在 LINE 中加入您的 Bot</p>
                        <p>2. 輸入「訂閱」開始接收通知</p>
                        <p>3. 系統會自動推播異常警報</p>
                        <p>4. 可手動推播報告給所有訂閱者</p>
                    </div>
                    <div class="mt-3 p-2 bg-gray-900 rounded text-xs">
                        <p class="text-green-400 font-mono">LINE Bot 可用指令：</p>
                        <p class="text-gray-500 mt-1">訂閱 | 取消訂閱 | 報告 | 狀態 | 幫助</p>
                    </div>
                </div>

                <!-- QR Code 區域（佔位） -->
                <div class="bg-gray-800 rounded-lg p-4 border border-gray-700 text-center">
                    <h4 class="text-white font-semibold mb-2">📱 LINE Bot QR Code</h4>
                    <div class="bg-gray-900 rounded-lg p-8 mb-2">
                        <p class="text-gray-500 text-sm">請至 LINE Developers Console</p>
                        <p class="text-gray-500 text-sm">下載您的 Bot QR Code</p>
                    </div>
                    <a href="https://developers.line.biz/console/" target="_blank"
                        class="text-green-400 hover:text-green-300 text-xs underline">
                        開啟 LINE Developers Console →
                    </a>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';

const isOpen = ref(false);
const subscriberCount = ref(0);
const isSending = ref(false);
const showCustomMessage = ref(false);
const customMessage = ref('');
const lastResult = ref(null);

const API_BASE_URL = 'http://localhost:3001/api';

const togglePanel = () => {
    isOpen.value = !isOpen.value;
    if (isOpen.value) {
        fetchSubscribers();
    }
};

const fetchSubscribers = async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/subscribers`);
        const data = await response.json();
        if (data.success) {
            subscriberCount.value = data.count;
        }
    } catch (error) {
        console.error('獲取訂閱者錯誤:', error);
    }
};

const broadcastReport = async () => {
    if (isSending.value || subscriberCount.value === 0) return;

    isSending.value = true;
    lastResult.value = null;

    try {
        const response = await fetch(`${API_BASE_URL}/broadcast`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'report' })
        });

        const data = await response.json();
        lastResult.value = {
            success: data.success,
            message: data.success ? '✅ 報告推播成功' : '❌ 推播失敗',
            count: data.count,
            timestamp: new Date()
        };
    } catch (error) {
        console.error('推播報告錯誤:', error);
        lastResult.value = {
            success: false,
            message: '❌ 推播失敗：' + error.message,
            timestamp: new Date()
        };
    } finally {
        isSending.value = false;
    }
};

const broadcastCustomMessage = async () => {
    if (isSending.value || !customMessage.value.trim()) return;

    isSending.value = true;
    lastResult.value = null;

    try {
        const response = await fetch(`${API_BASE_URL}/broadcast`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: customMessage.value,
                type: 'text'
            })
        });

        const data = await response.json();
        lastResult.value = {
            success: data.success,
            message: data.success ? '✅ 訊息推播成功' : '❌ 推播失敗',
            count: data.count,
            timestamp: new Date()
        };

        if (data.success) {
            customMessage.value = '';
            showCustomMessage.value = false;
        }
    } catch (error) {
        console.error('推播訊息錯誤:', error);
        lastResult.value = {
            success: false,
            message: '❌ 推播失敗：' + error.message,
            timestamp: new Date()
        };
    } finally {
        isSending.value = false;
    }
};

const resultClasses = computed(() => [
    'rounded-lg p-3 border',
    {
        'bg-green-900/30 border-green-500 text-green-100': lastResult.value?.success,
        'bg-red-900/30 border-red-500 text-red-100': !lastResult.value?.success
    }
]);

const formatTime = (date) => {
    return date.toLocaleTimeString('zh-TW', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
};

onMounted(() => {
    fetchSubscribers();
    // 每 30 秒更新訂閱者數量
    setInterval(fetchSubscribers, 30000);
});
</script>

<style scoped>
/* 自訂滾動條 */
::-webkit-scrollbar {
    width: 6px;
}

::-webkit-scrollbar-track {
    background: rgba(31, 41, 55, 0.5);
}

::-webkit-scrollbar-thumb {
    background: rgba(16, 185, 129, 0.5);
    border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
    background: rgba(16, 185, 129, 0.7);
}
</style>
