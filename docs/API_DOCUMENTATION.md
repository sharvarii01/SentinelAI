# SentinelAI — API Reference & Integration Guide

SentinelAI exposes two main RESTful API surfaces:
1. **Backend Server API (`http://localhost:5000/api`)**: Node.js Express server handling business logic, database queries, Socket.IO broadcasts, and client request orchestration.
2. **AI Neural Vision Engine API (`http://localhost:8000/api/v1`)**: FastAPI Python server handling computer vision inference, stream management, and Groq LLM summary generation.

---

## 1. Backend Server REST API (`/api`)

### Health & System
| Method | Endpoint | Description | Sample Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Root API health status & version | `{"name":"SentinelAI Backend API","version":"4.8.2","status":"online"}` |
| `GET` | `/api/health` | Detailed database & system health | `{"status":"ok","database":"connected","uptime":120.4}` |
| `GET` | `/api/system/stats` | System diagnostics & telemetry | CPU, RAM, disk usage, active Socket.IO clients |

---

### Camera Management (`/api/cameras`)
| Method | Endpoint | Description | Query / Body Params |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cameras` | List all registered CCTV cameras | `?status=ONLINE` or `?zone=Platform` |
| `GET` | `/api/cameras/:id` | Get details and health metrics for a camera | `:id` (e.g. `CAM-01`) |
| `POST` | `/api/cameras/:id/start` | Trigger AI processing loop on a camera feed | Body: `{ "videoFile": "Platform1.mp4" }` |
| `POST` | `/api/cameras/:id/stop` | Stop AI processing loop for a camera | — |
| `GET` | `/api/cameras/:id/stream` | Stream camera video feed / mjpeg proxy | — |

---

### Security Alerts & Incidents (`/api/alerts` & `/api/incidents`)
| Method | Endpoint | Description | Query / Body Params |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/alerts` | Retrieve all active and historical security alerts | `?severity=CRITICAL` or `?status=ACTIVE` |
| `GET` | `/api/alerts/:id` | Get alert dossier and timeline | `:id` (e.g. `ALT-8924`) |
| `PATCH` | `/api/alerts/:id/status` | Update alert resolution status | Body: `{ "status": "RESOLVED", "actionTaken": "Escorted" }` |
| `GET` | `/api/incidents` | List all incidents logged in database | `?limit=50&offset=0` |
| `GET` | `/api/incidents/:id` | Detailed incident intelligence report | Includes Groq threat assessment summary |

---

### Dashboard & Analytics (`/api/dashboard` & `/api/crowd`)
| Method | Endpoint | Description | Sample Output |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/summary` | Central SOC KPIs (total cameras, active alerts, crowd count) | `{ "activeAlerts": 5, "totalCameras": 4, ... }` |
| `GET` | `/api/dashboard/cameras` | Compact status list of all camera nodes | Camera health and live counts |
| `GET` | `/api/dashboard/alerts` | Recent high-priority alerts list | List of recent alert objects |
| `GET` | `/api/dashboard/timeline` | Audit trail of security events | Chronological event logs |
| `GET` | `/api/crowd/summary` | Spatial crowd density & zone breakdown | `{ "platform1": 45, "concourse": 120, ... }` |

---

### Reports & Staff (`/api/reports` & `/api/staff`)
| Method | Endpoint | Description | Query / Body Params |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reports` | List generated security and daily reports | — |
| `POST` | `/api/reports/generate` | Generate a new security audit report | Body: `{ "type": "Security", "dateRange": "Today" }` |
| `GET` | `/api/staff` | List active RPF officers and SOC staff | `?status=On Duty` |
| `GET` | `/api/shifts` | Shift roster and operational commanders | — |

---

## 2. AI Neural Vision Engine API (`/api/v1`)

### Health & Models
| Method | Endpoint | Description | Sample Output |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Root-level AI engine health check | `{"status":"healthy","yolo_loaded":true}` |
| `GET` | `/api/v1/health` | API health check | `{"engine":"SentinelAI YOLOv8 + ByteTrack"}` |
| `GET` | `/api/v1/models/status` | YOLOv8 and ByteTrack model loading status | Model path, confidence thresholds |

---

### Vision Pipeline & AI Summaries
| Method | Endpoint | Description | Request Body Payload |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/detect/image` | Run single-frame YOLOv8 object detection | Form Data: `file` (image binary) |
| `POST` | `/api/v1/pipeline/process-video` | Start background video stream processing | `{ "video_path": "Platform1.mp4", "camera_id": "CAM-01" }` |
| `POST` | `/api/v1/pipeline/stop-video` | Terminate background stream processing | `{ "camera_id": "CAM-01" }` |
| `POST` | `/api/v1/ai/generate-summary` | Generate LLM threat intelligence summary | `{ "incident_code": "INC-0814", "event_title": "..." }` |

---

## 3. Internal API Authentication Header

When the AI Service makes internal HTTP requests to the Backend Server (e.g. `POST /api/internal/event` or `POST /api/internal/telemetry`), it includes the secret authentication header:

```http
x-ai-internal-secret: <AI_INTERNAL_SECRET>
```

This prevents unauthorized external calls to internal telemetry endpoints.
