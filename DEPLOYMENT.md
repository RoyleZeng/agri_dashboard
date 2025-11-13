# 🚀 部署指南

## 開發環境啟動

### 方式一：一鍵啟動（推薦）
```bash
./start.sh
```

### 方式二：分別啟動
```bash
# 終端機 1 - 後端
npm run server

# 終端機 2 - 前端  
npm run dev
```

訪問: http://localhost:5173

---

## 生產環境部署

### 1. 建置前端

```bash
npm run build
```

這會在 `dist/` 目錄生成靜態檔案。

### 2. 使用 PM2 部署（推薦）

#### 安裝 PM2
```bash
npm install -g pm2
```

#### 建立 ecosystem.config.cjs
```javascript
module.exports = {
  apps: [
    {
      name: 'agri-api',
      script: './server.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      }
    }
  ]
};
```

#### 啟動服務
```bash
# 啟動後端 API
pm2 start ecosystem.config.cjs

# 查看狀態
pm2 status

# 查看日誌
pm2 logs agri-api

# 設定開機自啟
pm2 startup
pm2 save
```

### 3. 使用 Nginx 提供前端靜態檔案

#### 安裝 Nginx
```bash
# macOS
brew install nginx

# Ubuntu/Debian
sudo apt-get install nginx
```

#### 配置 Nginx
建立 `/etc/nginx/sites-available/agri-dashboard`:

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 改成你的域名或 IP
    
    # 前端靜態檔案
    root /path/to/agri_dashboard/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API 代理
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

#### 啟用配置
```bash
sudo ln -s /etc/nginx/sites-available/agri-dashboard /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 4. 使用 Docker 部署

#### 建立 Dockerfile
```dockerfile
FROM node:20-alpine

WORKDIR /app

# 複製依賴檔案
COPY package*.json ./

# 安裝依賴
RUN npm ci --only=production

# 複製原始碼
COPY . .

# 建置前端
RUN npm run build

# 暴露端口
EXPOSE 3001

# 啟動後端
CMD ["node", "server.js"]
```

#### 建立 docker-compose.yml
```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DB_HOST=192.168.1.201
      - DB_NAME=postgres
      - DB_USER=postgres
      - DB_PASSWORD=1234
    restart: unless-stopped
    
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./dist:/usr/share/nginx/html
      - ./nginx.conf:/etc/nginx/conf.d/default.conf
    depends_on:
      - api
    restart: unless-stopped
```

#### 啟動 Docker 容器
```bash
docker-compose up -d
```

---

## 環境變數配置

### 建立 .env 檔案
```bash
# 資料庫配置
DB_HOST=192.168.1.201
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=1234

# API 配置
API_PORT=3001

# 前端配置
VITE_API_URL=http://localhost:3001
```

### 更新 server.js 使用環境變數
```javascript
import dotenv from 'dotenv';
dotenv.config();

const pool = new pg.Pool({
  host: process.env.DB_HOST || '192.168.1.201',
  database: process.env.DB_NAME || 'postgres',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '1234',
  port: parseInt(process.env.DB_PORT) || 5432,
});
```

### 安裝 dotenv
```bash
npm install dotenv
```

---

## 安全性建議

### 1. 使用 HTTPS
```bash
# 使用 Let's Encrypt
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 2. 設定防火牆
```bash
# Ubuntu/Debian
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 3. 限制資料庫訪問
- 只允許應用伺服器 IP 連接資料庫
- 使用強密碼
- 定期更新密碼

### 4. 環境變數
- 不要將 .env 提交到 Git
- 生產環境使用專用密碼
- 使用密鑰管理服務 (AWS Secrets Manager, Azure Key Vault)

### 5. API 安全
```javascript
// 添加速率限制
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 分鐘
  max: 100 // 限制 100 次請求
});

app.use('/api/', limiter);
```

---

## 監控和日誌

### 1. PM2 監控
```bash
pm2 monit
```

### 2. 日誌管理
```bash
# 查看日誌
pm2 logs

# 清除日誌
pm2 flush

# 設定日誌輪轉
pm2 install pm2-logrotate
```

### 3. 健康檢查
設定定時任務檢查服務狀態：
```bash
# 添加到 crontab
*/5 * * * * curl -f http://localhost:3001/health || systemctl restart agri-api
```

---

## 備份策略

### 1. 資料庫備份
```bash
# 每日備份
pg_dump -h 192.168.1.201 -U postgres postgres > backup_$(date +%Y%m%d).sql

# 添加到 crontab
0 2 * * * /path/to/backup_script.sh
```

### 2. 程式碼備份
- 使用 Git 版本控制
- 定期推送到遠端倉庫
- 標記版本標籤

---

## 效能優化

### 1. 前端優化
- ✅ 使用 Vite 建置（已包含）
- ✅ Tree shaking（已啟用）
- ✅ 程式碼分割（Vue 自動處理）
- 考慮使用 CDN

### 2. 後端優化
- ✅ 使用連接池（已配置）
- 考慮添加 Redis 快取
- 使用 Nginx gzip 壓縮

### 3. 資料庫優化
```sql
-- 添加索引
CREATE INDEX idx_time ON sensor_data_log(time DESC);
CREATE INDEX idx_station ON sensor_data_log(station_id);
```

---

## 故障排除

### 問題 1: 無法連接資料庫
```bash
# 檢查資料庫是否運行
pg_isready -h 192.168.1.201

# 測試連接
psql -h 192.168.1.201 -U postgres -d postgres
```

### 問題 2: 端口被佔用
```bash
# 查找佔用端口的程序
lsof -i :3001
lsof -i :5173

# 終止程序
kill -9 <PID>
```

### 問題 3: PM2 服務異常
```bash
# 重啟服務
pm2 restart agri-api

# 查看錯誤日誌
pm2 logs agri-api --err

# 刪除並重新啟動
pm2 delete agri-api
pm2 start ecosystem.config.cjs
```

---

## 更新部署

```bash
# 1. 拉取最新程式碼
git pull origin main

# 2. 安裝依賴
npm install

# 3. 建置前端
npm run build

# 4. 重啟後端
pm2 restart agri-api

# 5. 清除 Nginx 快取（如果有）
sudo nginx -s reload
```

---

## 檢查清單

部署前確認：
- [ ] 資料庫連接正常
- [ ] 環境變數已配置
- [ ] 前端已建置
- [ ] 防火牆規則已設定
- [ ] HTTPS 已配置（生產環境）
- [ ] 備份策略已實施
- [ ] 監控已啟用
- [ ] 日誌輪轉已配置
- [ ] 文檔已更新

---

## 聯絡支援

如有問題，請查看：
- README.md - 專案說明
- QUICKSTART.md - 快速開始
- PROJECT_SUMMARY.md - 功能總結
- TEST_REPORT.md - 測試報告


