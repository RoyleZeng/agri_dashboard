import express from 'express';
import cors from 'cors';
import { google } from 'googleapis';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { messagingApi } from '@line/bot-sdk';
import fs from 'fs';

const app = express();
const PORT = 3001;

// Google Sheets 配置
const SPREADSHEET_ID = '19WwbA_eKULegQKqQxrvgr402p83PBFjxgJaRc_rkMek';
const RANGE = '工作表1!A:K'; // 讀取 A 到 K 欄

// Gemini AI 配置
const GEMINI_API_KEY = 'AIzaSyDzrIECZE6ctf4r0_eE59nuneZbih8UbwI';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

// LINE Bot 配置
const LINE_CONFIG = {
  channelAccessToken: 'mncssu+umtkedcjNkN3t7EdLmOg3BYdcmG17OODsUjKhlplaDfIHy506ucUnNkzAggenToazU0TxeOzKnDz2BZjDsOInyI79fyPi7BlxctqMCBsehT37Bm7WIudM6GssGbIXbRM2O4qYnQs+ybZ33QdB04t89/1O/w1cDnyilFU=',
  channelSecret: 'f3556d33aa679c315904d1df4bd0b4f0'
};

const lineClient = new messagingApi.MessagingApiClient({
  channelAccessToken: LINE_CONFIG.channelAccessToken
});

// 訂閱者管理（簡單記憶體存儲，生產環境建議使用資料庫）
const subscribers = new Set();

// 讀取 Service Account 金鑰
const credentials = JSON.parse(
  fs.readFileSync('./agri-473507-9b42460bbc21.json', 'utf8')
);

// 建立 Google Sheets API 客戶端
const auth = new google.auth.GoogleAuth({
  credentials,
  scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
});

const sheets = google.sheets({ version: 'v4', auth });

// 啟用 CORS
app.use(cors());
app.use(express.json());

// LINE Bot Webhook 中間件（需要原始 body）
app.use('/webhook', express.raw({ type: 'application/json' }));

// 從 Google Sheets 讀取數據
async function getSheetData() {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: RANGE,
    });

    const rows = response.data.values;
    if (!rows || rows.length === 0) {
      return [];
    }

    // 跳過標題列，將數據轉換為物件格式
    const headers = rows[0];
    const data = rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index] || null;
      });
      return obj;
    });

    return data;
  } catch (error) {
    console.error('讀取 Google Sheets 錯誤:', error);
    throw error;
  }
}

// 解析數據並轉換為數字類型
function parseRow(row) {
  return {
    time: row.time,
    station_id: row.station_id,
    device: row.device,
    soil_temp: row.soil_temp ? parseFloat(row.soil_temp) : null,
    soil_moisture: row.soil_moistureair ? parseFloat(row.soil_moistureair) : null,
    nitrogen: row.nitrogen ? parseFloat(row.nitrogen) : null,
    phosphorus: row.phosphorus ? parseFloat(row.phosphorus) : null,
    potassium: row.potassium ? parseFloat(row.potassium) : null,
    air_temp: row.air_temp ? parseFloat(row.air_temp) : null,
    air_humidity: row.air_humidity ? parseFloat(row.air_humidity) : null,
  };
}

// API 路由：獲取最新數據（合併多深度感測器）
app.get('/api/latest', async (req, res) => {
  try {
    const allData = await getSheetData();
    
    // 按站點分組並取最新時間的數據
    const stationGroups = {};
    
    allData.forEach(row => {
      const stationId = row.station_id;
      const time = new Date(row.time);
      
      if (!stationGroups[stationId]) {
        stationGroups[stationId] = {
          latestTime: time,
          rows: []
        };
      }
      
      // 更新最新時間
      if (time > stationGroups[stationId].latestTime) {
        stationGroups[stationId].latestTime = time;
        stationGroups[stationId].rows = [];
      }
      
      // 只保留最新時間的數據（允許1分鐘內的誤差）
      const timeDiff = Math.abs(time - stationGroups[stationId].latestTime);
      if (timeDiff < 60000) { // 1分鐘內
        stationGroups[stationId].rows.push(row);
      }
    });
    
    // 格式化為合併後的數據結構
    const formattedData = Object.entries(stationGroups).map(([stationId, group]) => {
      const sensors = group.rows.map(row => {
        const parsed = parseRow(row);
        
        // 提取深度資訊
        const depthMatch = row.device?.match(/(\d+)公分/);
        const depth = depthMatch ? parseInt(depthMatch[1]) : 
                     (row.device?.includes('表面') ? 0 : 999);
        
        return {
          device: row.device,
          depth: depth,
          soil_temp: parsed.soil_temp,
          soil_moisture: parsed.soil_moisture,
          nitrogen: parsed.nitrogen,
          phosphorus: parsed.phosphorus,
          potassium: parsed.potassium,
          air_temp: parsed.air_temp,
          air_humidity: parsed.air_humidity
        };
      });
      
      // 按深度排序
      sensors.sort((a, b) => a.depth - b.depth);
      
      return {
        station_id: stationId,
        time: group.latestTime.toISOString(),
        sensors: sensors
      };
    });
    
    res.json({
      success: true,
      data: formattedData,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('獲取最新數據錯誤:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// API 路由：獲取歷史數據（用於圖表）
app.get('/api/history', async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 24;
    const stationId = req.query.station_id;
    
    const allData = await getSheetData();
    const now = new Date();
    const cutoffTime = new Date(now.getTime() - hours * 60 * 60 * 1000);
    
    // 過濾時間範圍內的數據
    let filteredData = allData.filter(row => {
      const time = new Date(row.time);
      const isInRange = time >= cutoffTime;
      const matchStation = !stationId || row.station_id === stationId;
      return isInRange && matchStation;
    });
    
    // 按時間和站點分組，計算平均值
    const grouped = {};
    
    filteredData.forEach(row => {
      const time = new Date(row.time);
      // 取整到分鐘
      const minuteKey = new Date(time.getFullYear(), time.getMonth(), 
                                 time.getDate(), time.getHours(), time.getMinutes());
      const key = `${minuteKey.toISOString()}_${row.station_id}`;
      
      if (!grouped[key]) {
        grouped[key] = {
          time: minuteKey,
          station_id: row.station_id,
          temps: [],
          moistures: [],
          nitrogens: [],
          phosphoruses: [],
          potassiums: [],
          air_temps: [],
          air_humidities: []
        };
      }
      
      const parsed = parseRow(row);
      if (parsed.soil_temp !== null) grouped[key].temps.push(parsed.soil_temp);
      if (parsed.soil_moisture !== null) grouped[key].moistures.push(parsed.soil_moisture);
      if (parsed.nitrogen !== null) grouped[key].nitrogens.push(parsed.nitrogen);
      if (parsed.phosphorus !== null) grouped[key].phosphoruses.push(parsed.phosphorus);
      if (parsed.potassium !== null) grouped[key].potassiums.push(parsed.potassium);
      if (parsed.air_temp !== null) grouped[key].air_temps.push(parsed.air_temp);
      if (parsed.air_humidity !== null) grouped[key].air_humidities.push(parsed.air_humidity);
    });
    
    // 計算平均值
    const avgData = Object.values(grouped).map(group => {
      const avg = (arr) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
      
      return {
        time: group.time.toISOString(),
        station_id: group.station_id,
        soil_temp: avg(group.temps),
        soil_moisture: avg(group.moistures),
        nitrogen: avg(group.nitrogens),
        phosphorus: avg(group.phosphoruses),
        potassium: avg(group.potassiums),
        air_temp: avg(group.air_temps),
        air_humidity: avg(group.air_humidities)
      };
    });
    
    // 按時間排序
    avgData.sort((a, b) => new Date(a.time) - new Date(b.time));
    
    res.json({
      success: true,
      data: avgData,
      count: avgData.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('獲取歷史數據錯誤:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// API 路由：獲取所有站點列表
app.get('/api/stations', async (req, res) => {
  try {
    const allData = await getSheetData();
    
    const stations = {};
    allData.forEach(row => {
      if (row.station_id) {
        if (!stations[row.station_id]) {
          stations[row.station_id] = new Set();
        }
        if (row.device) {
          stations[row.station_id].add(row.device);
        }
      }
    });
    
    const result = Object.entries(stations).map(([station_id, devices]) => ({
      station_id,
      devices: Array.from(devices)
    }));
    
    res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('獲取站點列表錯誤:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 健康檢查端點
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API 路由：AI 農業建議
app.post('/api/ai-advice', async (req, res) => {
  try {
    const { sensorData, userQuestion } = req.body;
    
    // 建立提示詞，包含當前監測數據
    const prompt = `你是一位專業的農業顧問，專精於土壤管理和作物栽培。

## 當前監測數據：
${JSON.stringify(sensorData, null, 2)}

## 用戶問題：
${userQuestion || '請分析當前土壤狀況並提供建議'}

## 分析指南：
1. 分析各站點的土壤溫度、濕度狀況
2. 評估氮磷鉀含量是否適當
3. 檢查是否有異常情況（如缺水、養分過高/過低）
4. 根據當前狀況提供具體的農業管理建議
5. 如果有多個站點，請比較並說明差異

請用繁體中文回答，提供專業但易懂的建議。`;

    // 調用 Gemini API
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const advice = response.text();
    
    res.json({
      success: true,
      advice: advice,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI 建議生成錯誤:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ==================== LINE Bot 功能 ====================

// LINE Bot Webhook - 接收用戶訊息
app.post('/webhook', async (req, res) => {
  try {
    const events = req.body.events;
    
    if (!events || events.length === 0) {
      return res.status(200).send('No events');
    }

    // 處理每個事件
    await Promise.all(events.map(handleEvent));
    
    res.status(200).send('OK');
  } catch (error) {
    console.error('LINE Webhook 錯誤:', error);
    res.status(500).send('Error');
  }
});

// 處理 LINE 事件
async function handleEvent(event) {
  if (event.type !== 'message' || event.message.type !== 'text') {
    return null;
  }

  const userId = event.source.userId;
  const userMessage = event.message.text.toLowerCase().trim();

  let replyText = '';

  // 指令處理
  if (userMessage === '訂閱' || userMessage === 'subscribe') {
    subscribers.add(userId);
    replyText = '✅ 訂閱成功！\n\n您將會收到：\n📊 每日土壤監測報告\n⚠️ 異常警報通知\n🤖 AI 分析建議\n\n輸入「取消訂閱」可以停止接收通知。';
  } else if (userMessage === '取消訂閱' || userMessage === 'unsubscribe') {
    subscribers.delete(userId);
    replyText = '✅ 已取消訂閱\n\n您將不會再收到通知。\n如需重新訂閱，請輸入「訂閱」。';
  } else if (userMessage === '狀態' || userMessage === 'status') {
    const isSubscribed = subscribers.has(userId);
    replyText = `📊 訂閱狀態：${isSubscribed ? '✅ 已訂閱' : '❌ 未訂閱'}\n\n` +
                `📈 當前訂閱人數：${subscribers.size} 人\n\n` +
                `指令說明：\n` +
                `• 訂閱 - 開始接收通知\n` +
                `• 取消訂閱 - 停止接收通知\n` +
                `• 報告 - 獲取當前監測報告\n` +
                `• 幫助 - 查看指令說明`;
  } else if (userMessage === '報告' || userMessage === 'report') {
    try {
      const report = await generateReport();
      replyText = report;
    } catch (error) {
      replyText = '❌ 獲取報告失敗，請稍後再試。';
    }
  } else if (userMessage === '幫助' || userMessage === 'help') {
    replyText = '🌱 土壤監測 LINE Bot 指令說明\n\n' +
                '📋 可用指令：\n' +
                '• 訂閱 - 開始接收每日報告和警報\n' +
                '• 取消訂閱 - 停止接收通知\n' +
                '• 報告 - 立即獲取當前監測報告\n' +
                '• 狀態 - 查看訂閱狀態\n' +
                '• 幫助 - 顯示此說明\n\n' +
                '💡 訂閱後您將收到：\n' +
                '• 📊 每日土壤監測摘要\n' +
                '• ⚠️ 異常狀況即時警報\n' +
                '• 🤖 AI 農業管理建議';
  } else {
    replyText = '您好！👋\n\n' +
                '請輸入以下指令：\n' +
                '• 訂閱 - 開始接收通知\n' +
                '• 報告 - 獲取監測報告\n' +
                '• 幫助 - 查看所有指令\n\n' +
                '或訪問：http://localhost:5173';
  }

  // 回覆訊息
  return lineClient.replyMessage({
    replyToken: event.replyToken,
    messages: [{ type: 'text', text: replyText }]
  });
}

// 生成監測報告
async function generateReport() {
  try {
    const latestData = await getLatestData();
    
    if (!latestData || latestData.length === 0) {
      return '❌ 目前沒有監測數據';
    }

    let report = '🌱 土壤監測報告\n';
    report += `📅 ${new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })}\n`;
    report += '━━━━━━━━━━━━━━━━\n\n';

    latestData.forEach(station => {
      report += `📍 ${station.station_id}\n`;
      report += `⏰ ${new Date(station.time).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })}\n\n`;
      
      station.sensors.forEach((sensor, index) => {
        report += `${index + 1}. ${sensor.device}\n`;
        report += `   🌡️ 土壤溫度: ${sensor.soil_temp?.toFixed(1) || 'N/A'}°C\n`;
        report += `   💧 土壤濕度: ${sensor.soil_moisture?.toFixed(1) || 'N/A'}%\n`;
        report += `   🌿 氮: ${sensor.nitrogen?.toFixed(0) || 'N/A'} mg/kg\n`;
        report += `   🌿 磷: ${sensor.phosphorus?.toFixed(0) || 'N/A'} mg/kg\n`;
        report += `   🌿 鉀: ${sensor.potassium?.toFixed(0) || 'N/A'} mg/kg\n`;
        
        // 檢查異常
        if (sensor.soil_moisture < 20) {
          report += `   ⚠️ 警告：濕度過低，建議灌溉\n`;
        }
        if (sensor.nitrogen > 100 || sensor.phosphorus > 100 || sensor.potassium > 100) {
          report += `   ⚠️ 警告：養分含量偏高\n`;
        }
        report += '\n';
      });
      
      report += '━━━━━━━━━━━━━━━━\n';
    });

    return report;
  } catch (error) {
    console.error('生成報告錯誤:', error);
    throw error;
  }
}

// 獲取最新數據（用於 LINE Bot）
async function getLatestData() {
  try {
    const allData = await getSheetData();
    const stationGroups = {};
    
    allData.forEach(row => {
      const stationId = row.station_id;
      const time = new Date(row.time);
      
      if (!stationGroups[stationId]) {
        stationGroups[stationId] = {
          latestTime: time,
          rows: []
        };
      }
      
      if (time > stationGroups[stationId].latestTime) {
        stationGroups[stationId].latestTime = time;
        stationGroups[stationId].rows = [];
      }
      
      const timeDiff = Math.abs(time - stationGroups[stationId].latestTime);
      if (timeDiff < 60000) {
        stationGroups[stationId].rows.push(row);
      }
    });
    
    const formattedData = Object.entries(stationGroups).map(([stationId, group]) => {
      const sensors = group.rows.map(row => {
        const depthMatch = row.device?.match(/(\d+)公分/);
        const depth = depthMatch ? parseInt(depthMatch[1]) : 
                     (row.device?.includes('表面') ? 0 : 999);
        
        return {
          device: row.device,
          depth: depth,
          soil_temp: parseFloat(row.soil_temp),
          soil_moisture: parseFloat(row.soil_moistureair),
          nitrogen: parseFloat(row.nitrogen),
          phosphorus: parseFloat(row.phosphorus),
          potassium: parseFloat(row.potassium),
          air_temp: parseFloat(row.air_temp),
          air_humidity: parseFloat(row.air_humidity)
        };
      });
      
      sensors.sort((a, b) => a.depth - b.depth);
      
      return {
        station_id: stationId,
        time: group.latestTime.toISOString(),
        sensors: sensors
      };
    });
    
    return formattedData;
  } catch (error) {
    console.error('獲取最新數據錯誤:', error);
    return [];
  }
}

// API：推播訊息給所有訂閱者
app.post('/api/broadcast', async (req, res) => {
  try {
    const { message, type } = req.body; // type: 'text' or 'report'
    
    if (subscribers.size === 0) {
      return res.json({
        success: true,
        message: '目前沒有訂閱者',
        count: 0
      });
    }

    let messageText = message;
    
    if (type === 'report') {
      messageText = await generateReport();
    }

    const messages = [{
      type: 'text',
      text: messageText
    }];

    // 推播給所有訂閱者
    const subscriberArray = Array.from(subscribers);
    await lineClient.multicast({
      to: subscriberArray,
      messages: messages
    });

    res.json({
      success: true,
      message: '推播成功',
      count: subscribers.size
    });
  } catch (error) {
    console.error('推播錯誤:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// API：獲取訂閱者列表
app.get('/api/subscribers', (req, res) => {
  res.json({
    success: true,
    count: subscribers.size,
    subscribers: Array.from(subscribers)
  });
});

// API：推播異常警報
app.post('/api/broadcast-alert', async (req, res) => {
  try {
    const { alertType, station, details } = req.body;
    
    if (subscribers.size === 0) {
      return res.json({
        success: true,
        message: '目前沒有訂閱者',
        count: 0
      });
    }

    let alertMessage = '⚠️ 監測異常警報 ⚠️\n\n';
    alertMessage += `📅 ${new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' })}\n`;
    alertMessage += `📍 站點：${station || '未知'}\n\n`;
    
    if (alertType === 'water') {
      alertMessage += '💧 警報類型：土壤濕度過低\n';
      alertMessage += `📊 當前濕度：${details?.moisture || 'N/A'}%\n`;
      alertMessage += '💡 建議：立即進行灌溉\n';
    } else if (alertType === 'npk') {
      alertMessage += '🌿 警報類型：養分含量異常\n';
      alertMessage += `📊 氮(N)：${details?.nitrogen || 'N/A'} mg/kg\n`;
      alertMessage += `📊 磷(P)：${details?.phosphorus || 'N/A'} mg/kg\n`;
      alertMessage += `📊 鉀(K)：${details?.potassium || 'N/A'} mg/kg\n`;
      alertMessage += '💡 建議：檢查施肥狀況\n';
    }
    
    alertMessage += '\n請立即查看儀表板了解詳情：\nhttp://localhost:5173';

    const subscriberArray = Array.from(subscribers);
    await lineClient.multicast({
      to: subscriberArray,
      messages: [{ type: 'text', text: alertMessage }]
    });

    res.json({
      success: true,
      message: '警報推播成功',
      count: subscribers.size
    });
  } catch (error) {
    console.error('警報推播錯誤:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 啟動伺服器
app.listen(PORT, () => {
  console.log(`🚀 後端 API 伺服器運行在 http://localhost:${PORT}`);
  console.log(`📊 數據來源: Google Sheets`);
  console.log(`📋 Spreadsheet ID: ${SPREADSHEET_ID}`);
  console.log(`📊 API 端點:`);
  console.log(`   - GET /api/latest - 獲取最新數據`);
  console.log(`   - GET /api/history?hours=24 - 獲取歷史數據`);
  console.log(`   - GET /api/stations - 獲取站點列表`);
});
