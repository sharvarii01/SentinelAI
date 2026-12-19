# SentinelAI — System Architecture & Component Design

## 1. High-Level Architecture Overview

SentinelAI is an enterprise-grade AI surveillance and threat detection platform. It uses a decoupled microservices architecture designed for real-time edge vision processing, low-latency Socket.IO event broadcasting, and secure database persistence.

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        SENTINELAI WEB FRONTEND                          │
│             React 19 + Vite 6 + Tailwind CSS + Lucide Icons             │
│   (Dashboard, Live Monitoring, Camera Management, Threat Alerts, etc.)  │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTP REST & WebSocket (Socket.IO)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       SENTINELAI BACKEND SERVER                         │
│                    Node.js + Express + TypeScript                       │
│ ┌──────────────────────┐ ┌──────────────────────┐ ┌──────────────────┐ │
│ │  REST API Controllers│ │  Socket.IO Broadcast │ │ Prisma ORM Client│ │
│ └──────────────────────┘ └──────────────────────┘ └────────┬─────────┘ │
└────────────────────────────────────▲───────────────────────┼────────────┘
                                     │ Internal HTTP         │ Prisma PG
                                     │                       ▼
┌────────────────────────────────────┴───┐ ┌──────────────────────────────┐
│       NEURAL VISION ENGINE (AI)        │ │      POSTGRESQL DATABASE     │
│       Python + FastAPI + PyTorch       │ │   (Cloud / Managed PG Pool)  │
│ ┌─────────────┐ ┌────────────────────┐ │ │                              │
│ │  YOLOv8x    │ │  ByteTrack Tracker │ │ │ • Cameras & Health           │
│ └─────────────┘ └────────────────────┘ │ │ • Incidents & Security Alerts│
│ ┌─────────────┐ ┌────────────────────┐ │ │ • Crowd Metrics & Telemetry  │
│ │ EventEngine │ │ Groq Llama-3-70B   │ │ │ • Staff, Shifts, Reports     │
│ └─────────────┘ └────────────────────┘ │ └──────────────────────────────┘
└────────────────────────────────────────┘
```

---

## 2. Component Breakdown

### 2.1 Frontend Client (`/client`)
- **Framework**: React 19, Vite 6, TypeScript
- **Styling**: Tailwind CSS v4, Lucide React icons
- **State & Real-Time**: Socket.IO Client for instant alert popups and live telemetry streaming
- **Modules**:
  - **SOC Dashboard**: Central operational overview, real-time KPI metrics, active security threats.
  - **Live Monitoring**: 2x2 multi-stream grid, RTSP/MP4 playback, live bounding box overlays.
  - **Camera Management**: Fleet status, health diagnostics, resolution, FPS, and telemetry controls.
  - **Alerts & Investigation**: Detailed incident breakdown, timeline audit, AI threat intelligence summary.
  - **Crowd Analytics**: Hourly passenger density charts, zone distribution, stampede risk indicators.
  - **Reports & Forensics**: Automated PDF/JSON summary report generation powered by Groq LLM.

### 2.2 Backend Express Server (`/server`)
- **Runtime**: Node.js 24+, Express 5, TypeScript
- **Database Access**: Prisma ORM with `@prisma/adapter-pg` driver adapter
- **Real-Time Layer**: `socket.io` server instance emitting real-time telemetry, camera updates, and alert events
- **Core Responsibilities**:
  - Exposes RESTful API endpoints for cameras, incidents, alerts, crowd metrics, staff, and reports.
  - Ingests internal events from AI Neural Engine via secret-authenticated internal routes (`/api/internal/*`).
  - Implements event deduplication and persistence throttling (30s heartbeat window).

### 2.3 AI Neural Vision Engine (`/ai-service`)
- **Runtime**: Python 3.10+, FastAPI, Uvicorn
- **AI Models & Frameworks**:
  - **YOLOv8**: Object detection (people, abandoned baggage, backpacks, handbags, suitcases).
  - **ByteTrack**: Multi-object tracking (MOT) maintaining unique track IDs across continuous frames.
  - **Event Engine**: Heuristic spatial rule engine (Intrusion boundaries, Crowd Surge thresholds, Loitering dwell time).
  - **Groq LLM**: Llama-3-70B integration for automated threat assessment and operator guidance summaries.
- **Hardware Acceleration**: CPU, CUDA GPU, or OpenVINO NPU.

### 2.4 Database Layer (PostgreSQL)
- **Database Engine**: PostgreSQL 16+
- **Schema Management**: Prisma schema (`server/prisma/schema.prisma`)
- **Key Entities**: `User`, `Station`, `Camera`, `CameraHealth`, `Incident`, `Alert`, `TimelineEvent`, `CrowdMetric`, `StaffMember`, `Shift`, `Report`, `ReportItem`.

---

## 3. Real-Time Event Architecture (Socket.IO)

SentinelAI uses a WebSocket event pipeline for zero-latency alert distribution:

```text
AI Engine → (POST /api/internal/event) → Express Backend → Socket.IO Emit → Frontend React UI
```

### Supported Socket.IO Events

| Event Name | Direction | Payload Description |
| :--- | :--- | :--- |
| `alert_new` | Server → Client | Dispatched when a new security threat (Intrusion, Crowd Surge, Abandoned Object) occurs. |
| `alert_updated` | Server → Client | Triggered when an officer acknowledges or resolves an alert. |
| `camera_telemetry` | Server → Client | Live per-frame headcount, baggage count, and FPS metrics. |
| `crowd_updated` | Server → Client | Real-time zone density updates for spatial crowd analytics charts. |
| `system_health` | Server → Client | System diagnostics, video stream status, and backend connectivity. |

---

## 4. Security Architecture

1. **Internal Service Authentication**: The AI Service authenticates with the Backend Server using an `AI_INTERNAL_SECRET` header token.
2. **Environment Variable Protection**: Database URLs, API keys, and secret tokens are loaded strictly via `.env` files and never committed to source control.
3. **API Rate Limiting**: Managed via `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX` environment variables.
