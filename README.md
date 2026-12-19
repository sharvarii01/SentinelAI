# SentinelAI

<div align="center">

## AI-Powered Intelligent CCTV Analytics Platform

**Transforming Railway Surveillance into Proactive, Autonomous Security & Operations Intelligence**

[![Smart India Hackathon](https://img.shields.io/badge/Smart%20India%20Hackathon-2026-blue?style=for-the-badge)](https://www.sih.gov.in/)
[![Problem Statement](https://img.shields.io/badge/Problem%20Statement-SIH1349-black?style=for-the-badge)](https://www.sih.gov.in/)
[![React](https://img.shields.io/badge/React-TypeScript-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![AI](https://img.shields.io/badge/AI-Computer%20Vision-orange?style=for-the-badge)](https://pytorch.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

**Smart India Hackathon 2026 · Problem Statement SIH1349 · Ministry of Railways**

</div>

---

## Table of Contents

- [Executive Summary](#executive-summary)
- [The Problem We Solve](#the-problem-we-solve)
- [How SentinelAI Works](#how-sentinelai-works)
- [Core Functional Capabilities](#core-functional-capabilities)
  - [1. Security Intelligence & Threat Detection](#1-security-intelligence--threat-detection)
  - [2. Crowd Telemetry & Stampede Prevention](#2-crowd-telemetry--stampede-prevention)
  - [3. CCTV Fleet Health & Diagnostic Intelligence](#3-cctv-fleet-health--diagnostic-intelligence)
  - [4. End-to-End Incident Lifecycle Management](#4-end-to-end-incident-lifecycle-management)
- [Application Modules & Operations](#application-modules--operations)
  - [1. Central SOC Dashboard](#1-central-soc-dashboard)
  - [2. Live Monitoring Matrix](#2-live-monitoring-matrix)
  - [3. Camera Fleet Management](#3-camera-fleet-management)
  - [4. Security Alerts & Investigation Dossier](#4-security-alerts--investigation-dossier)
  - [5. Crowd Analytics & Spatial Density](#5-crowd-analytics--spatial-density)
  - [6. Chronological Audit Timeline](#6-chronological-audit-timeline)
  - [7. AI-Assisted Reports & Forensics](#7-ai-assisted-reports--forensics)
  - [8. Enterprise Configuration Suite](#8-enterprise-configuration-suite)
- [AI & Computer Vision Pipeline](#ai--computer-vision-pipeline)
- [System Architecture & Data Flow](#system-architecture--data-flow)
- [Real-World Operational Scenarios](#real-world-operational-scenarios)
- [Technology Stack](#technology-stack)
- [Project Directory Structure](#project-directory-structure)
- [Installation & Setup Guide](#installation--setup-guide)
- [Future Enhancements](#future-enhancements)
- [Research References](#research-references)
- [License](#license)

---

## Executive Summary

**SentinelAI** is an enterprise-grade, real-time intelligent CCTV analytics and situational awareness platform architected for Indian Railways and major transit hubs.

Traditional CCTV networks operate passively—recording hundreds of video feeds that require human operators to continuously scan monitors for safety breaches, overcrowding, and crimes. SentinelAI transforms existing CCTV infrastructure into an **autonomous, proactive security and operations layer**.

By combining state-of-the-art **Computer Vision (YOLOv8, ByteTrack), super-resolution enhancement (Real-ESRGAN, NAFNet), real-time spatial heuristics, and LLM-powered incident reporting (Groq Llama-3-70B)**, SentinelAI continuously inspects every camera feed in real time. It automatically flags anomalies, detects unattended baggage, computes passenger flow and platform density, dispatches instant alerts to Railway Protection Force (RPF) personnel, and compiles comprehensive audit reports.

---

## The Problem We Solve

Railway stations handle millions of passengers daily across complex multi-platform layouts. Monitoring these environments presents severe operational challenges:

```text
┌───────────────────────────────┐        ┌───────────────────────────────┐
│     HUMAN OPERATOR FATIGUE    │        │      LATE CROWD SURGE ALERT   │
│ Hundreds of simultaneous feeds│        │ Stampedes form in seconds;    │
│ lead to missed visual events. │   VS   │ manual detection is too slow. │
└───────────────────────────────┘        └───────────────────────────────┘
┌───────────────────────────────┐        ┌───────────────────────────────┐
│   UNNOTICED ABANDONED OBJECTS │        │   UNAUTHORIZED TRACK ACCESS   │
│ Luggage left unattended in    │        │ Trespassing into restricted   │
│ busy concourses goes unflagged│        │ yards and tracks causes risks.│
└───────────────────────────────┘        └───────────────────────────────┘
```

SentinelAI eliminates these vulnerabilities by providing **24/7 automated visual vigilance**, allowing security staff to shift from passive watching to targeted, immediate response.

---

## How SentinelAI Works

SentinelAI connects directly to existing RTSP/ONVIF CCTV cameras, ingests the video streams, and executes a multi-stage AI inference and event management pipeline:

```text
  Existing Station CCTV
            │
            ▼
 Live RTSP Stream Ingestion
            │
            ▼
 Frame Preprocessing & Optical Quality Assessment
            │
   ┌────────┴────────┐
   ▼ (Standard)      ▼ (Degraded / Low-Light)
   │           Real-ESRGAN / NAFNet Image Enhancement
   └────────┬────────┘
            │
            ▼
 Neural Object Detection (YOLOv8)
    [Identifies: Passengers, Luggage/Bags, Staff, Vehicles]
            │
            ▼
 Persistent Multi-Object Tracking (ByteTrack)
    [Maintains continuous tracking IDs through crowds and occlusions]
            │
            ▼
 Spatial & Temporal Heuristics Engine
    [Evaluates: Stay Dwell Time, Virtual Tripwires, Polygon Intrusions, Density]
            │
            ▼
 Real-Time Security Alert & Telemetry Generation
            │
 ┌──────────┴────────────────────────┬─────────────────────────┐
 ▼                                   ▼                         ▼
Central SOC Dashboard           Security Alerts Hub      RPF Mobile Dispatch
(Headcounts & KPI Stream)      (Forensic Dossier & Rota) (Instant Audio & Push)
 │                                   │                         │
 └──────────────────┬────────────────┘                         │
                    ▼                                          │
       Chronological Audit Timeline                            │
                    │                                          │
                    ▼                                          │
       AI-Assisted Investigation Reports ◄─────────────────────┘
```

---

## Core Functional Capabilities

### 1. Security Intelligence & Threat Detection
- **Abandoned Luggage & Parcel Identification**: Tracks the spatial distance between a passenger and their baggage. If stationary separation exceeds the safety threshold (e.g. 15 seconds), a high-severity alert is generated with a snapshot and bounding box.
- **Restricted-Area Intrusion**: Monitors virtual perimeter polygons across railway tracks, signal relay rooms, transformer yards, and parcel docks. Any unauthorized entry triggers immediate sirens and operator alerts.
- **Suspicious Loitering & Dwell Analysis**: Detects anomalous loitering near critical nodes such as ticket counters, baggage scanners, and ATM kiosks.
- **Unauthorized Track Crossing**: Identifies passengers attempting dangerous track crossings between platforms instead of using foot overbridges (FOBs).

### 2. Crowd Telemetry & Stampede Prevention
- **Real-Time Headcount & Passenger Flow**: Bidirectional flow tracking across entry/exit turnstiles, platform staircases, and foot overbridges.
- **Dynamic Platform Occupancy**: Compares real-time crowd headcount against platform design capacity (square meters per person):
  - **Normal** (<60% capacity)
  - **Elevated** (60% - 85% capacity)
  - **Critical Surge** (>85% capacity)
- **Spatial Heatmaps**: Generates live thermal density maps to highlight passenger choke points.

### 3. CCTV Fleet Health & Diagnostic Intelligence
- **Continuous Stream Telemetry**: Real-time tracking of camera FPS, latency, bitrate, and network packet health.
- **Optical Obstruction & Blur Detection**: Flags cameras with dirty lenses, physical obstructions, defocusing, or nighttime illumination failures.
- **Outage Notifications**: Alerts maintenance engineers the second a camera goes offline or drops below acceptable frame rates.

### 4. End-to-End Incident Lifecycle Management
Every detected event flows through a rigorous, auditable operational lifecycle:

```text
Detected -> Alert Created -> Acknowledged -> Officer Assigned -> Investigating -> Resolved -> Forensic Report
```

---

## Application Modules & Operations

### 1. Central SOC Dashboard
The central Security Operations Center (SOC) dashboard serves as the operational cockpit for station commanders:
- **Top KPI Telemetry**: Active camera counts, online status ratio, critical alerts, passenger footfall, and on-duty RPF staff.
- **Crowd Flow Telemetry Chart**: 24-hour passenger headcount curve juxtaposed against dynamic station safety capacity.
- **Live Priority Feeds**: Pinned multi-camera live video snapshots from sensitive platforms and concourses.
- **Recent Incident Triage**: Fast-action table for incoming security events with severity badges and direct investigation shortcuts.
- **Hardware & Inference Diagnostics**: GPU vRAM utilization, neural inference latency (ms), and CPU/memory health.

### 2. Live Monitoring Matrix
An ultra-responsive surveillance interface tailored for active station monitoring:
- **Flexible Grid Matrix**: Seamlessly switch between **2x2 (4 feeds)**, **3x3 (9 feeds)**, and **4x4 (16 feeds)** surveillance layouts.
- **AI Vision Overlays**: Real-time bounding boxes, object confidence scores, tracking trails, and crowd count indicators rendered directly over video streams.
- **Zone Filters**: Instant multi-zone filtering (*Platform 1–6, Concourse, FOB 1/2, Waiting Hall, Ticketing, Parcel Office, Parking*).
- **PTZ & Forensic Tools**: Digital zoom, frame freeze, one-click HD snapshot capture, and fullscreen theater mode.

### 3. Camera Fleet Management
A unified inventory and diagnostic suite for all station optical assets:
- **Hardware Inventory**: Camera ID, model, IP/RTSP stream URL, location, zone tags, and orientation.
- **Stream Telemetry**: Live FPS, current resolution (1080p / 4K), stream bitrate (Mbps), and network latency (ms).
- **Maintenance Ledger**: Scheduled service dates, optical health indicators, and hardware fault history.

### 4. Security Alerts & Investigation Dossier
The incident management core of SentinelAI:
- **Multi-Dimensional Filtering**: Search and filter by severity (*Critical, High, Medium, Low*), status (*New, Acknowledged, Investigating, Resolved*), zone, and camera ID.
- **Full-Page Forensic Dossier**: Clicking any alert opens an in-depth dossier containing:
  - High-resolution forensic snapshot with AI bounding boxes.
  - Neural confidence percentage and detection timestamp.
  - Assigned RPF officer contact, patrol unit, and dispatch logs.
  - Chronological incident activity history.
  - Interactive status updater, note taking, and one-click resolution dispatch.

### 5. Crowd Analytics & Spatial Density
Comprehensive passenger volume and spatial congestion intelligence:
- **Platform Occupancy Gauges**: Real-time visual progress meters across all platforms:
  ```text
  Platform 1: [████████████████░░░░] 80% (Elevated)
  Platform 2: [██████████░░░░░░░░░░] 52% (Optimal)
  Platform 3: [████████████████████] 94% (CRITICAL SURGE)
  ```
- **Spatial Heatmaps**: Live color-graded heatmaps visualizing passenger concentration across station choke points.
- **Hourly Volume Forecaster**: AI predictive curves estimating upcoming peak surges based on train timetable arrivals.

### 6. Chronological Audit Timeline
A tamper-resistant, chronological operational audit ledger:
- Tracks all system events: camera status changes, AI threat detections, alert dispatches, officer acknowledgments, and resolutions.
- Microsecond-precision timestamps with filterable tags by event category, severity, and camera source.
- Direct export to PDF and CSV formats for formal security audits.

### 7. AI-Assisted Reports & Forensics
Automated reporting engine converting system data into structured official documentation:
- **Report Categories**: Daily SOC Shift Handovers, Incident Investigation Summaries, Crowd Density Compliance Audits, Camera Fleet Uptime Reports.
- **LLM Summary Generation**: Integrates Groq Llama-3-70B to automatically synthesize complex multi-camera incident data into clear, professional executive summaries.
- One-click export to PDF, Excel, and CSV.

### 8. Enterprise Configuration Suite
A 12-module configuration system structured with dedicated full-page sub-views:
- **User Profile**: Operator credentials, security PIN, role management, and session logs.
- **Organization Details**: Station division code, Indian Railways zone, and SOC operational tier.
- **AI Detection Thresholds**: Configurable sliders for crowd density limits (60% - 95%), loitering dwell timeouts, and intrusion sensitivity.
- **Camera Preferences**: Default startup grid layout, fallback video resolution, and auto-reconnect intervals.
- **Notification Relays**: RPF radio broadcast integration, SMS gateways, email relays, and audio alarm triggers.
- **Theme & Localization**: Dark/Light mode tokens, font scaling, and multi-language support (English, Hindi, Bengali, Tamil, Telugu, Marathi).
- **System Information & Hardware**: CUDA GPU acceleration status, neural engine latency, memory allocation, and model weights inventory.

---

## AI & Computer Vision Pipeline

```text
              CCTV Camera (RTSP / H.264 / H.265 Stream)
                                │
                                ▼
               OpenCV Stream Decoder & Frame Buffer
                                │
                                ▼
               Adaptive Frame Sampler (15 FPS Base)
                                │
                                ▼
               Frame Quality Assessment & Deblur
                 ┌──────────────┴──────────────┐
                 ▼ (Good Quality)              ▼ (Degraded / Low-Light)
                 │                       Real-ESRGAN / NAFNet
                 │                       Image Enhancement
                 └──────────────┬──────────────┘
                                │
                                ▼
               YOLOv8 Object Detection (PyTorch / CUDA)
              (Persons, Luggage/Bags, Vehicles, Anomalies)
                                │
                                ▼
               ByteTrack Multi-Object Tracking
                (Maintains persistent IDs across frames)
                                │
                                ▼
               Spatial & Temporal Heuristic Engine
       (Tripwires, Dwell Timers, Bounding-Box Proximities)
                                │
                                ▼
               Structured JSON Event Payload Generated
                                │
                                ▼
               Node.js Backend & Real-Time Alert Engine
```

### Deep Learning Model Breakdown

| Technology | Implementation & Operational Purpose |
| :--- | :--- |
| **OpenCV** | Hardware-accelerated RTSP stream ingestion, frame extraction, color space conversion, and preprocessing. |
| **YOLOv8** | High-throughput object detection identifying passengers, unattended bags, RPF personnel, and unauthorized vehicles with CUDA/TensorRT acceleration. |
| **ByteTrack** | Advanced multi-object tracking that preserves persistent track IDs even through dense crowd occlusions and cross-overs. |
| **PyTorch** | Deep learning framework executing quantized TensorRT/ONNX neural inference at sub-30ms latency per frame. |
| **Real-ESRGAN** | Super-resolution enhancement applied to distant, pixelated, or low-light CCTV crops before forensic recognition. |
| **NAFNet** | Nonlinear activation-free neural network for rapid optical deblurring and noise reduction on high-speed camera frames. |
| **Groq Llama-3-70B** | Ultra-low latency LLM inference generating natural language incident briefs, forensic chronologies, and official investigation summaries. |

---

## System Architecture & Data Flow

```text
                             STATION CCTV NETWORK
                                       │
                                (RTSP Streams)
                                       ▼
                       AI VISION SERVICE (FastAPI)
                     ┌──────────────────────────────────┐
                     │ • OpenCV Video Decoders          │
                     │ • YOLOv8 Detection Engine        │
                     │ • ByteTrack ID Association       │
                     │ • Spatial Geometry Evaluator     │
                     └────────────────┬─────────────────┘
                                      │ (HTTP / Webhook Stream)
                                      ▼
                          NODE.JS BACKEND (Express)
                     ┌──────────────────────────────────┐
                     │ • REST API Endpoints             │
                     │ • Prisma ORM Data Layer          │
                     │ • Socket.IO Real-Time Gateway    │
                     │ • Groq AI Summarizer Client      │
                     └────────┬────────────────┬────────┘
                              │                │
              ┌───────────────┘                └───────────────┐
              ▼                                                ▼
     PostgreSQL Database                               Socket.IO Gateway
  (Incidents, Cameras, Audits)                      (Real-Time WebSocket)
              │                                                │
              └───────────────────────┬────────────────────────┘
                                      ▼
                            REACT FRONTEND (Vite)
  ┌─────────────────────────────────────────────────────────────────────────┐
  │  Dashboard  │  Live Feeds  │  Cameras  │  Alerts  │  Crowd Analytics    │
  │               Timeline     │  Reports  │  Settings                      │
  └─────────────────────────────────────────────────────────────────────────┘
```

---

## Real-World Operational Scenarios

### Scenario 1: Unattended Luggage on Platform 3
1. **Detection**: A passenger places a backpack on a bench at Platform 3 and walks away towards the exit.
2. **AI Spatial Association**: YOLOv8 detects both the `person` and `backpack`. ByteTrack assigns persistent IDs. The Heuristic Engine tracks the expanding bounding-box distance between them.
3. **Threshold Trigger**: After 15 seconds of stationary dwell without the owner present, an **ABANDONED_OBJECT** event is generated.
4. **Alert Broadcast**: An audible alarm sounds in the SOC Dashboard, the live preview card pins the snapshot, and an alert is dispatched to the duty RPF officer.
5. **Investigation & Resolution**: The officer inspects the parcel, verifies ownership, marks the incident as **Resolved** in the mobile interface, and an automated forensic entry is appended to the station log.

### Scenario 2: Critical Crowd Surge on Foot Overbridge (FOB)
1. **Surge Monitoring**: Two express trains arrive simultaneously at Platforms 1 and 2, causing passenger streams to merge on Foot Overbridge 1.
2. **Crowd Analytics**: The system measures passenger flow rate and density exceeding **92% safety capacity**.
3. **Automated Interlock**: A **CRITICAL CROWD SURGE** alert triggers. SOC operators are prompted to adjust platform display indicators and deploy crowd control marshals to divert incoming passengers to Foot Overbridge 2.

```text
┌─────────────────────────────────────────────────────────────────┐
│  CRITICAL CROWD SURGE ALERT                                     │
│  Location: Foot Overbridge 1 (Connecting Platforms 1 & 2)       │
│  Current Density: 92.4% [████████████████████] CRITICAL         │
│  Headcount: 312 passengers · Safety Threshold: 200 pax          │
│  Camera: CAM-04 (FOB Staircase North)                           │
│  Action Required: Divert incoming passenger flow to FOB 2       │
└─────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Frontend Application
- **Core**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS v4, Vanilla CSS Design System Tokens, shadcn/ui components
- **Routing**: React Router v7
- **Charts & Visualization**: Recharts, Custom Canvas Density Heatmaps
- **Motion & Icons**: Lucide React, Framer Motion
- **Notifications**: React Hot Toast

### Backend API
- **Runtime**: Node.js (v20+ LTS)
- **Framework**: Express.js, TypeScript
- **Database & ORM**: PostgreSQL, Prisma ORM
- **Real-Time Streaming**: Socket.IO
- **Authentication**: Firebase Authentication & Firebase Admin SDK

### AI & Computer Vision Microservice
- **Language**: Python 3.10+
- **API Framework**: FastAPI, Uvicorn
- **Vision Engines**: OpenCV, Ultralytics YOLOv8, ByteTrack
- **Deep Learning Acceleration**: PyTorch (CUDA & TensorRT enabled)
- **Image Restoration**: Real-ESRGAN, NAFNet
- **AI Text & Summaries**: Groq Cloud SDK (Llama-3-70B)

### Infrastructure & Deployment
- **Containers**: Docker, Docker Compose
- **Reverse Proxy**: Nginx
- **Version Control**: Git, GitHub

---

## Project Directory Structure

```text
SentinelAI/
├── client/                         # Frontend Application (React + Vite + TS)
│   ├── src/
│   │   ├── components/             # Reusable Component Architecture
│   │   │   ├── alerts/             # Alert Cards, Dossier, Filters, Modals
│   │   │   ├── crowd-analytics/    # Heatmaps, Density Meters, Headcount Charts
│   │   │   ├── dashboard/          # KPI Cards, Live Feeds, Telemetry Charts
│   │   │   ├── settings/           # 12 Dedicated Settings Module Components
│   │   │   └── ui/                 # Core Design System Primitives & shadcn UI
│   │   ├── layouts/                # Main Application Shell & Navigation
│   │   ├── pages/                  # Top-Level Page Views
│   │   ├── routes/                 # Client Route Tree
│   │   ├── services/               # API Service Layer & Mock Providers
│   │   ├── types/                  # TypeScript Data Models
│   │   └── index.css               # Global Styling System & CSS Variables
│   ├── package.json
│   └── vite.config.ts
│
├── server/                         # Backend Application (Node.js + Express)
│   ├── src/
│   │   ├── controllers/            # Request Handlers & Business Logic
│   │   ├── routes/                 # Express REST Endpoints
│   │   ├── services/               # Socket.IO & Groq Integration Services
│   │   ├── middlewares/            # Auth Guards & Validation
│   │   └── index.ts                # Server Bootstrapper
│   ├── prisma/
│   │   └── schema.prisma           # Prisma Data Schema
│   └── package.json
│
├── ai-service/                     # AI Computer Vision Microservice (Python)
│   ├── app/
│   │   ├── api/                    # FastAPI Endpoints
│   │   ├── detection/              # YOLOv8 Vision Pipeline
│   │   ├── tracking/               # ByteTrack Object Association
│   │   ├── enhancement/            # Real-ESRGAN Super-Resolution
│   │   └── main.py                 # Service Entrypoint
│   └── requirements.txt
│
├── docker-compose.yml              # Multi-Container Deployment Orchestration
├── README.md                       # Platform Documentation
└── LICENSE                         # MIT License
```

---

## Installation & Setup Guide

### Prerequisites
- **Node.js**: `v20.x` or higher
- **Python**: `3.10` or higher (with CUDA toolkit for GPU acceleration)
- **Git**: Latest version

### 1. Clone the Repository
```bash
git clone https://github.com/Harsh-Shrivastava1/SentinelAI.git
cd SentinelAI
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
The frontend will launch at `http://localhost:5173`.

### 3. Backend Setup
```bash
cd ../server
npm install
npx prisma generate
npm run dev
```
The backend API will run at `http://localhost:5000`.

### 4. AI Vision Service Setup
```bash
cd ../ai-service
python -m venv venv

# Windows:
venv\Scripts\activate
# Linux / macOS:
# source venv/bin/activate

pip install -r requirements.txt
python main.py
```
The FastAPI AI service will start at `http://localhost:8000`.

---

## Future Enhancements

- **Weapon & Violence Recognition**: Automated detection of holstered/brandished weapons and physical altercations.
- **Optical Fire & Smoke Detection**: Visual flame and smoke plume detection operating faster than traditional ceiling heat sensors.
- **Multi-Camera Re-Identification (Re-ID)**: Track suspects across non-overlapping camera fields of view throughout the station complex.
- **Edge AI Box Deployment**: Running quantized TensorRT models directly on NVIDIA Jetson devices inside station wiring closets.
- **Digital Twin Simulation**: 3D spatial simulation of passenger evacuation routes during emergencies.
- **RPF Mobile Companion App**: Field responder application with push audio alerts, live CCTV snapshot delivery, and GPS dispatch.

---

## Research References

- **YOLOv8 Architecture**: Ultralytics Real-Time Object Detection ([Ultralytics Docs](https://docs.ultralytics.com/))
- **ByteTrack**: Multi-Object Tracking by Associating Every Detection Box ([arXiv:2110.06864](https://arxiv.org/abs/2110.06864))
- **Real-ESRGAN**: Training Real-World Blind Super-Resolution with Pure Synthetic Data ([arXiv:2107.10833](https://arxiv.org/abs/2107.10833))
- **NAFNet**: Nonlinear Activation Free Network for Image Restoration ([arXiv:2204.04676](https://arxiv.org/abs/2204.04676))
- **OpenCV**: Open Source Computer Vision Library ([OpenCV.org](https://opencv.org/))
- **Groq Llama-3-70B**: High-Speed Inference Engine ([Groq Docs](https://console.groq.com/docs))

---

## License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

<div align="center">

### SentinelAI

**Making Existing Railway CCTV Cameras Intelligent**

*Smart India Hackathon 2026 · Problem Statement SIH1349 · Ministry of Railways*

</div>
