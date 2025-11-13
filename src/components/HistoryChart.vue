<template>
  <div class="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-2xl p-6 border border-gray-700">
    <h3 class="text-xl font-bold text-green-400 mb-4">{{ title }}</h3>
    <div class="h-64">
      <Line :data="chartData" :options="chartOptions" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Line } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale
} from 'chart.js';
import 'chartjs-adapter-date-fns';

// 註冊 Chart.js 組件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  TimeScale
);

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  data: {
    type: Array,
    required: true
  },
  dataKey: {
    type: String,
    required: true
  },
  label: {
    type: String,
    required: true
  },
  color: {
    type: String,
    default: 'rgb(75, 192, 192)'
  },
  unit: {
    type: String,
    default: ''
  }
});

const chartData = computed(() => {
  // 按站點分組數據
  const groupedData = {};
  
  props.data.forEach(item => {
    const stationId = item.station_id;
    if (!groupedData[stationId]) {
      groupedData[stationId] = [];
    }
    groupedData[stationId].push(item);
  });

  // 生成不同顏色
  const colors = [
    'rgb(75, 192, 192)',
    'rgb(255, 99, 132)',
    'rgb(54, 162, 235)',
    'rgb(255, 206, 86)',
    'rgb(153, 102, 255)'
  ];

  // 為每個站點建立數據集
  const datasets = Object.keys(groupedData).map((stationId, index) => {
    const stationData = groupedData[stationId];
    const color = colors[index % colors.length];
    
    return {
      label: stationId,
      data: stationData.map(item => ({
        x: new Date(item.time),
        y: item[props.dataKey]
      })),
      borderColor: color,
      backgroundColor: color.replace('rgb', 'rgba').replace(')', ', 0.1)'),
      tension: 0.4,
      fill: true,
      pointRadius: 3,
      pointHoverRadius: 6
    };
  });

  return {
    datasets
  };
});

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    mode: 'index',
    intersect: false,
  },
  plugins: {
    legend: {
      display: true,
      position: 'top',
      labels: {
        color: 'rgb(156, 163, 175)',
        font: {
          size: 12
        }
      }
    },
    tooltip: {
      backgroundColor: 'rgba(17, 24, 39, 0.9)',
      titleColor: 'rgb(167, 243, 208)',
      bodyColor: 'rgb(209, 213, 219)',
      borderColor: 'rgb(75, 192, 192)',
      borderWidth: 1,
      padding: 12,
      displayColors: true,
      callbacks: {
        label: function(context) {
          let label = context.dataset.label || '';
          if (label) {
            label += ': ';
          }
          if (context.parsed.y !== null) {
            label += context.parsed.y.toFixed(2) + ' ' + props.unit;
          }
          return label;
        }
      }
    }
  },
  scales: {
    x: {
      type: 'time',
      time: {
        unit: 'hour',
        displayFormats: {
          hour: 'HH:mm'
        }
      },
      title: {
        display: true,
        text: '時間',
        color: 'rgb(156, 163, 175)',
        font: {
          size: 14,
          weight: 'bold'
        }
      },
      ticks: {
        color: 'rgb(156, 163, 175)',
        maxRotation: 45,
        minRotation: 0
      },
      grid: {
        color: 'rgba(75, 85, 99, 0.3)',
        drawBorder: false
      }
    },
    y: {
      title: {
        display: true,
        text: props.label,
        color: 'rgb(156, 163, 175)',
        font: {
          size: 14,
          weight: 'bold'
        }
      },
      ticks: {
        color: 'rgb(156, 163, 175)',
        callback: function(value) {
          return value.toFixed(1) + ' ' + props.unit;
        }
      },
      grid: {
        color: 'rgba(75, 85, 99, 0.3)',
        drawBorder: false
      }
    }
  }
}));
</script>

