#!/bin/bash

echo "🌱 啟動土壤監測儀表板..."
echo ""

# 檢查 node_modules 是否存在
if [ ! -d "node_modules" ]; then
    echo "📦 安裝依賴..."
    npm install
    echo ""
fi

# 啟動後端 API
echo "🚀 啟動後端 API (http://localhost:3001)..."
npm run server &
BACKEND_PID=$!
echo "   後端 PID: $BACKEND_PID"
echo ""

# 等待後端啟動
sleep 3

# 啟動前端開發伺服器
echo "🎨 啟動前端 (http://localhost:5173)..."
npm run dev &
FRONTEND_PID=$!
echo "   前端 PID: $FRONTEND_PID"
echo ""

echo "✅ 系統已啟動！"
echo ""
echo "📊 訪問 http://localhost:5173 查看儀表板"
echo ""
echo "⚠️  按 Ctrl+C 停止所有服務"
echo ""

# 等待用戶中斷
trap "echo ''; echo '🛑 停止服務...'; kill $BACKEND_PID $FRONTEND_PID; exit" INT

# 保持腳本運行
wait


