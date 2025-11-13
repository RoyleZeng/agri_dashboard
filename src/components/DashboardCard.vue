<template>
    <div
        class="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-2xl p-6 border border-gray-700 hover:border-green-500 transition-all duration-300">
        <!-- 站點標題 -->
        <div class="flex items-center justify-between mb-4">
            <h3 class="text-2xl font-bold text-green-400">{{ data.station_id }}</h3>
            <span class="text-xs text-gray-400">{{ data.sensors?.length || 0 }} 個感測器</span>
        </div>

        <!-- 時間戳記 -->
        <div class="text-xs text-gray-500 mb-4">
            最後更新: {{ formatTime(data.time) }}
        </div>

        <!-- 異常警報 -->
        <div v-if="alerts.length > 0" class="mb-4 space-y-2">
            <div v-for="alert in alerts" :key="alert.type" :class="[
                'p-3 rounded-lg border-l-4 animate-pulse',
                alert.type === 'water' ? 'bg-red-900/30 border-red-500' : 'bg-yellow-900/30 border-yellow-500'
            ]">
                <div class="flex items-center gap-2">
                    <span class="text-2xl">{{ alert.icon }}</span>
                    <div>
                        <div :class="[
                            'font-bold text-sm',
                            alert.type === 'water' ? 'text-red-400' : 'text-yellow-400'
                        ]">
                            {{ alert.title }}
                        </div>
                        <div class="text-xs text-gray-300">{{ alert.message }}</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 多深度感測器數據 -->
        <div class="space-y-4">
            <div v-for="sensor in data.sensors" :key="sensor.device"
                class="bg-gray-700/30 rounded-lg p-4 border border-gray-600">
                <!-- 感測器名稱 -->
                <div class="text-sm font-semibold text-cyan-400 mb-3">
                    {{ sensor.device }}
                </div>

                <!-- 數據網格 -->
                <div class="grid grid-cols-2 gap-3">
                    <!-- 土壤溫度 -->
                    <div class="bg-gray-800/50 rounded p-2">
                        <div class="text-xs text-gray-400 mb-1">土壤溫度</div>
                        <div class="text-lg font-bold text-orange-400">
                            {{ formatValue(sensor.soil_temp) }}
                            <span class="text-xs">°C</span>
                        </div>
                    </div>

                    <!-- 土壤濕度 -->
                    <div :class="[
                        'bg-gray-800/50 rounded p-2',
                        isLowMoisture(sensor.soil_moisture) ? 'ring-2 ring-red-500' : ''
                    ]">
                        <div class="text-xs text-gray-400 mb-1 flex items-center gap-1">
                            土壤濕度
                            <span v-if="isLowMoisture(sensor.soil_moisture)" class="text-red-400">⚠️</span>
                        </div>
                        <div :class="[
                            'text-lg font-bold',
                            isLowMoisture(sensor.soil_moisture) ? 'text-red-400' : 'text-blue-400'
                        ]">
                            {{ formatValue(sensor.soil_moisture) }}
                            <span class="text-xs">%</span>
                        </div>
                    </div>

                    <!-- 氮含量 -->
                    <div :class="[
                        'bg-gray-800/50 rounded p-2',
                        isAbnormalNPK(sensor.nitrogen) ? 'ring-2 ring-yellow-500' : ''
                    ]">
                        <div class="text-xs text-gray-400 mb-1 flex items-center gap-1">
                            氮 (N)
                            <span v-if="isAbnormalNPK(sensor.nitrogen)" class="text-yellow-400">⚠️</span>
                        </div>
                        <div :class="[
                            'text-lg font-bold',
                            isAbnormalNPK(sensor.nitrogen) ? 'text-yellow-400' : 'text-green-400'
                        ]">
                            {{ formatValue(sensor.nitrogen) }}
                            <span class="text-xs">mg/kg</span>
                        </div>
                    </div>

                    <!-- 磷含量 -->
                    <div :class="[
                        'bg-gray-800/50 rounded p-2',
                        isAbnormalNPK(sensor.phosphorus) ? 'ring-2 ring-yellow-500' : ''
                    ]">
                        <div class="text-xs text-gray-400 mb-1 flex items-center gap-1">
                            磷 (P)
                            <span v-if="isAbnormalNPK(sensor.phosphorus)" class="text-yellow-400">⚠️</span>
                        </div>
                        <div :class="[
                            'text-lg font-bold',
                            isAbnormalNPK(sensor.phosphorus) ? 'text-yellow-400' : 'text-purple-400'
                        ]">
                            {{ formatValue(sensor.phosphorus) }}
                            <span class="text-xs">mg/kg</span>
                        </div>
                    </div>

                    <!-- 鉀含量 -->
                    <div :class="[
                        'bg-gray-800/50 rounded p-2',
                        isAbnormalNPK(sensor.potassium) ? 'ring-2 ring-yellow-500' : ''
                    ]">
                        <div class="text-xs text-gray-400 mb-1 flex items-center gap-1">
                            鉀 (K)
                            <span v-if="isAbnormalNPK(sensor.potassium)" class="text-yellow-400">⚠️</span>
                        </div>
                        <div :class="[
                            'text-lg font-bold',
                            isAbnormalNPK(sensor.potassium) ? 'text-yellow-400' : 'text-yellow-400'
                        ]">
                            {{ formatValue(sensor.potassium) }}
                            <span class="text-xs">mg/kg</span>
                        </div>
                    </div>

                    <!-- 空氣溫度 -->
                    <div class="bg-gray-800/50 rounded p-2" v-if="sensor.air_temp !== null">
                        <div class="text-xs text-gray-400 mb-1">空氣溫度</div>
                        <div class="text-lg font-bold text-red-400">
                            {{ formatValue(sensor.air_temp) }}
                            <span class="text-xs">°C</span>
                        </div>
                    </div>
                </div>

                <!-- 空氣濕度 (如果有) -->
                <div v-if="sensor.air_humidity !== null" class="bg-gray-800/50 rounded p-2 mt-3">
                    <div class="text-xs text-gray-400 mb-1">空氣濕度</div>
                    <div class="text-lg font-bold text-cyan-400">
                        {{ formatValue(sensor.air_humidity) }}
                        <span class="text-xs">%</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
    data: {
        type: Object,
        required: true
    }
});

// 檢查是否缺水（濕度低於20%）
const isLowMoisture = (moisture) => {
    return moisture !== null && moisture < 20;
};

// 檢查氮磷鉀是否異常（值異常高，>100）
const isAbnormalNPK = (value) => {
    return value !== null && value > 100;
};

// 生成異常警報
const alerts = computed(() => {
    const alertList = [];

    // 檢查所有感測器
    if (props.data.sensors) {
        let hasLowMoisture = false;
        let hasAbnormalNPK = false;

        props.data.sensors.forEach(sensor => {
            if (isLowMoisture(sensor.soil_moisture)) {
                hasLowMoisture = true;
            }
            if (isAbnormalNPK(sensor.nitrogen) ||
                isAbnormalNPK(sensor.phosphorus) ||
                isAbnormalNPK(sensor.potassium)) {
                hasAbnormalNPK = true;
            }
        });

        if (hasLowMoisture) {
            alertList.push({
                type: 'water',
                icon: '💧',
                title: '缺水警報',
                message: '土壤濕度過低，建議立即灌溉'
            });
        }

        if (hasAbnormalNPK) {
            alertList.push({
                type: 'npk',
                icon: '⚠️',
                title: '養分異常',
                message: '氮磷鉀含量異常偏高，請檢查施肥狀況'
            });
        }
    }

    return alertList;
});

const formatValue = (value) => {
    if (value === null || value === undefined) return 'N/A';
    return typeof value === 'number' ? value.toFixed(1) : value;
};

const formatTime = (time) => {
    if (!time) return 'N/A';
    const date = new Date(time);
    return date.toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
};
</script>
