<template>
    <div class="fixed bottom-6 right-6 z-50">
        <!-- AI 按鈕 -->
        <button v-if="!isOpen" @click="toggleChat"
            class="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full p-4 shadow-2xl hover:scale-110 transition-transform duration-300 flex items-center gap-2">
            <span class="text-2xl">🤖</span>
            <span class="font-bold">AI 顧問</span>
        </button>

        <!-- AI 對話框 -->
        <div v-if="isOpen"
            class="bg-gray-800 rounded-2xl shadow-2xl border-2 border-purple-500 w-96 h-[600px] flex flex-col">
            <!-- 標題列 -->
            <div
                class="bg-gradient-to-r from-purple-600 to-pink-600 p-4 rounded-t-2xl flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <span class="text-2xl">🤖</span>
                    <div>
                        <h3 class="text-white font-bold">AI 農業顧問</h3>
                        <p class="text-xs text-purple-100">由 Gemini AI 提供支援</p>
                    </div>
                </div>
                <button @click="toggleChat" class="text-white hover:bg-white/20 rounded-full p-2 transition">
                    ✕
                </button>
            </div>

            <!-- 對話歷史 -->
            <div ref="chatContainer" class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-900">
                <!-- 歡迎訊息 -->
                <div v-if="messages.length === 0" class="text-center py-8">
                    <div class="text-6xl mb-4">🌱</div>
                    <p class="text-gray-400 text-sm mb-4">
                        您好！我是 AI 農業顧問<br />
                        我可以根據當前監測數據為您提供：
                    </p>
                    <div class="space-y-2 text-left">
                        <div class="bg-gray-800 rounded-lg p-3 text-sm text-gray-300">
                            💧 土壤灌溉建議
                        </div>
                        <div class="bg-gray-800 rounded-lg p-3 text-sm text-gray-300">
                            🌿 施肥管理建議
                        </div>
                        <div class="bg-gray-800 rounded-lg p-3 text-sm text-gray-300">
                            📊 數據異常分析
                        </div>
                        <div class="bg-gray-800 rounded-lg p-3 text-sm text-gray-300">
                            🔍 站點比較分析
                        </div>
                    </div>
                </div>

                <!-- 訊息列表 -->
                <div v-for="(message, index) in messages" :key="index" :class="[
                    'flex',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                ]">
                    <div :class="[
                        'max-w-[80%] rounded-2xl p-3',
                        message.role === 'user'
                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                            : 'bg-gray-800 text-gray-200 border border-gray-700'
                    ]">
                        <div class="flex items-start gap-2">
                            <span class="text-lg">
                                {{ message.role === 'user' ? '👤' : '🤖' }}
                            </span>
                            <div class="flex-1">
                                <div v-if="message.role === 'assistant'" class="prose prose-invert prose-sm max-w-none"
                                    v-html="formatMarkdown(message.content)"></div>
                                <div v-else class="text-sm whitespace-pre-wrap">
                                    {{ message.content }}
                                </div>
                                <div class="text-xs opacity-60 mt-1">
                                    {{ formatTime(message.timestamp) }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 載入中 -->
                <div v-if="isLoading" class="flex justify-start">
                    <div class="bg-gray-800 rounded-2xl p-3 border border-gray-700">
                        <div class="flex items-center gap-2">
                            <span class="text-lg">🤖</span>
                            <div class="flex gap-1">
                                <div class="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
                                <div class="w-2 h-2 bg-purple-500 rounded-full animate-bounce"
                                    style="animation-delay: 0.1s"></div>
                                <div class="w-2 h-2 bg-purple-500 rounded-full animate-bounce"
                                    style="animation-delay: 0.2s"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 快速問題按鈕 -->
            <div class="p-3 border-t border-gray-700 bg-gray-800">
                <div class="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                    <button v-for="(question, index) in quickQuestions" :key="index"
                        @click="sendQuickQuestion(question)" :disabled="isLoading"
                        class="bg-gray-700 hover:bg-purple-600 text-white text-xs px-3 py-2 rounded-full whitespace-nowrap transition disabled:opacity-50 disabled:cursor-not-allowed">
                        {{ question }}
                    </button>
                </div>
            </div>

            <!-- 輸入區 -->
            <div class="p-4 bg-gray-800 rounded-b-2xl border-t border-gray-700">
                <div class="flex gap-2">
                    <input v-model="userInput" @keypress.enter="sendMessage" :disabled="isLoading" type="text"
                        placeholder="輸入您的問題..."
                        class="flex-1 bg-gray-900 text-white rounded-lg px-4 py-2 border border-gray-700 focus:border-purple-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed" />
                    <button @click="sendMessage" :disabled="isLoading || !userInput.trim()"
                        class="bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg px-4 py-2 hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">
                        <span v-if="!isLoading">發送</span>
                        <span v-else>...</span>
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, nextTick, defineProps } from 'vue';

const props = defineProps({
    sensorData: {
        type: Array,
        default: () => []
    }
});

const isOpen = ref(false);
const userInput = ref('');
const messages = ref([]);
const isLoading = ref(false);
const chatContainer = ref(null);

const quickQuestions = [
    '分析當前土壤狀況',
    '需要灌溉嗎？',
    '施肥建議',
    '比較各站點差異',
    '有什麼異常？'
];

const toggleChat = () => {
    isOpen.value = !isOpen.value;
};

const sendQuickQuestion = (question) => {
    userInput.value = question;
    sendMessage();
};

const sendMessage = async () => {
    if (!userInput.value.trim() || isLoading.value) return;

    const question = userInput.value.trim();
    userInput.value = '';

    // 新增用戶訊息
    messages.value.push({
        role: 'user',
        content: question,
        timestamp: new Date()
    });

    isLoading.value = true;
    scrollToBottom();

    try {
        const response = await fetch('http://localhost:3001/api/ai-advice', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sensorData: props.sensorData,
                userQuestion: question
            })
        });

        const data = await response.json();

        if (data.success) {
            // 新增 AI 回應
            messages.value.push({
                role: 'assistant',
                content: data.advice,
                timestamp: new Date()
            });
        } else {
            throw new Error(data.error || '無法獲取 AI 建議');
        }
    } catch (error) {
        console.error('AI 建議錯誤:', error);
        messages.value.push({
            role: 'assistant',
            content: '抱歉，無法連接到 AI 服務。請稍後再試。\n\n錯誤訊息：' + error.message,
            timestamp: new Date()
        });
    } finally {
        isLoading.value = false;
        scrollToBottom();
    }
};

const scrollToBottom = async () => {
    await nextTick();
    if (chatContainer.value) {
        chatContainer.value.scrollTop = chatContainer.value.scrollHeight;
    }
};

const formatTime = (date) => {
    return date.toLocaleTimeString('zh-TW', {
        hour: '2-digit',
        minute: '2-digit'
    });
};

const formatMarkdown = (text) => {
    // 簡單的 Markdown 格式化
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/#{3} (.*?)$/gm, '<h4 class="font-bold text-purple-400 mt-3 mb-1">$1</h4>')
        .replace(/#{2} (.*?)$/gm, '<h3 class="font-bold text-purple-300 mt-4 mb-2 text-lg">$1</h3>')
        .replace(/#{1} (.*?)$/gm, '<h2 class="font-bold text-purple-200 mt-4 mb-2 text-xl">$1</h2>')
        .replace(/\n\n/g, '<br><br>')
        .replace(/\n/g, '<br>')
        .replace(/- (.*?)(<br>|$)/g, '<li class="ml-4">• $1</li>')
        .replace(/(\d+)\. (.*?)(<br>|$)/g, '<li class="ml-4">$1. $2</li>');
};
</script>

<style scoped>
.scrollbar-thin::-webkit-scrollbar {
    height: 4px;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
    background-color: rgba(139, 92, 246, 0.5);
    border-radius: 2px;
}

.scrollbar-thin::-webkit-scrollbar-track {
    background-color: rgba(31, 41, 55, 0.5);
}
</style>
