# SentinelAI — Installation, Setup & Deployment Guide

This guide covers local development setup, environment configuration, database setup, and production Docker containerization.

---

## 1. System Requirements

- **Operating System**: Windows 10/11, Ubuntu 20.04+, or macOS
- **Node.js**: v18.0.0 or higher (v24.x recommended)
- **Python**: v3.10 or higher
- **PostgreSQL**: v16.0 or higher (Local or Managed Cloud PG Pool)
- **Docker & Docker Compose**: (Optional, for containerized deployment)

---

## 2. Environment Variables Configuration

SentinelAI requires environment configuration files in three locations:

### 2.1 Backend Server (`server/.env`)
```env
NODE_ENV=development
PORT=5000
DATABASE_URL="postgres://<user>:<password>@<host>:5432/<dbname>?sslmode=require"
AI_SERVICE_URL=http://localhost:8000
AI_INTERNAL_SECRET=<your_secret_token>
CORS_ORIGIN=http://localhost:5173
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=1000
```

### 2.2 Frontend Client (`client/.env`)
```env
VITE_API_URL=/api
VITE_SOCKET_URL=http://localhost:5000
```

### 2.3 AI Service (`ai-service/.env`)
```env
APP_ENV=development
APP_HOST=0.0.0.0
APP_PORT=8000
APP_DEBUG=true
AI_MODE=demo
MODEL_WEIGHTS_DIR=./weights
YOLO_MODEL_PATH=yolov8n.pt
DEVICE=cpu
BACKEND_URL=http://localhost:5000
NODE_BACKEND_URL=http://localhost:5000
AI_INTERNAL_SECRET=<your_secret_token>
GROQ_API_KEY=gsk_...
CORS_ORIGINS=http://localhost:5173,http://localhost:5000
```

---

## 3. Local Development Quickstart

### Step 1: Install Node.js Dependencies
```bash
# In project root:
npm install
```

### Step 2: Set Up Python Virtual Environment
```bash
cd ai-service
python -m venv venv

# On Windows:
.\venv\Scripts\activate

# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
```

### Step 3: Initialize Database Schema
```bash
cd server
npx prisma generate
npx prisma db push
```

### Step 4: Start All Services Concurrently
From the project root:
```bash
npm run dev
```

This concurrently launches:
- **Frontend Client**: `http://localhost:5173`
- **Backend Express Server**: `http://localhost:5000`
- **AI Neural Vision Core**: `http://localhost:8000`

---

## 4. Production Docker Deployment

SentinelAI includes a ready-to-use `docker-compose.yml` for multi-container orchestration.

```bash
# Build and start all services in detached mode
docker-compose up -d --build
```

### Docker Services Containerized

| Service | Container Name | Port Mapping |
| :--- | :--- | :--- |
| `postgres` | `sentinelai-postgres` | `5432:5432` |
| `server` | `sentinelai-server` | `5000:5000` |
| `ai-service` | `sentinelai-ai` | `8000:8000` |
| `client` | `sentinelai-client` | `3000:80` |

---

## 5. Troubleshooting & Health Checks

- **Check Backend Health**: `curl http://localhost:5000/api/health`
- **Check AI Engine Health**: `curl http://localhost:8000/health`
- **Verify Prisma Schema**: `cd server && npx prisma validate`
- **Compile Python Check**: `cd ai-service && python -m compileall app main.py`
