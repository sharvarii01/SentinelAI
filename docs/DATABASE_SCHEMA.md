# SentinelAI — Database Schema & Data Dictionary

SentinelAI uses **Prisma ORM** with **PostgreSQL 16+**.

- **Prisma Schema File**: `server/prisma/schema.prisma`
- **Database Driver Adapter**: `@prisma/adapter-pg` (`pg` connection pool)
- **Configuration File**: `server/prisma.config.ts`

---

## 1. Entity Relationship Overview

```text
  ┌──────────────┐          ┌──────────────┐
  │   Station    │─────────<│    Camera    │
  └──────┬───────┘          └──────┬───────┘
         │                         │
         ├─────────────────┐       ├─────────────┐
         ▼                 ▼       ▼             ▼
  ┌──────────────┐  ┌────────────┐ ┌──────┐ ┌─────────────┐
  │ StaffMember  │  │CrowdMetric │ │Alert │ │CameraHealth │
  └──────────────┘  └────────────┘ └───┬──┘ └─────────────┘
                                       │
                                       ▼
                                ┌─────────────┐          ┌───────────────┐
                                │  Incident   │─────────<│ TimelineEvent │
                                └─────────────┘          └───────────────┘
```

---

## 2. Table Specifications & Models

### 2.1 `User`
Stores system operators, station commanders, and administrative accounts.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | String (UUID) | `@id` | Primary key |
| `operatorId` | String | `@unique` | Unique operator badge/login ID |
| `name` | String | — | Full operator name |
| `role` | String | Default: `"OPERATOR"` | Account privilege role |
| `email` | String? | Nullable | Email address |
| `passwordHash` | String? | Nullable | Encrypted password hash |
| `shift` | String | Default: `"Morning"` | Assigned operational shift |
| `createdAt` | DateTime | `@default(now())` | Record creation timestamp |
| `updatedAt` | DateTime | `@updatedAt` | Record last update timestamp |

---

### 2.2 `Station`
Stores railway station metadata, SOC status, and security clearance levels.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | String (UUID) | `@id` | Primary key |
| `name` | String | Default: `"New Delhi Central"` | Station facility name |
| `code` | String | `@unique`, Default: `"NDLS"` | Official station code |
| `division` | String | Default: `"Northern Railway..."` | Railway division |
| `zone` | String | Default: `"Northern Zone"` | Railway operational zone |
| `socStatus` | String | Default: `"NORMAL"` | SOC threat level status |
| `currentShift` | String | Default: `"Shift 02..."` | Current active shift timing |
| `shiftCommander` | String | Default: `"Commander..."` | Lead duty commander name |
| `activeOfficers` | Int | Default: `18` | Number of officers on duty |
| `securityLevel` | String | Default: `"ALPHA-II SECURE"` | Security protocol level |
| `weather` | String | Default: `"32°C..."` | Live weather telemetry |

---

### 2.3 `Camera`
Stores registered CCTV camera node configurations, stream URLs, and live counts.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | String | `@id` | Primary camera ID (e.g. `CAM-01`) |
| `code` | String | `@unique` | Unique camera code |
| `name` | String | — | Human-readable camera label |
| `location` | String | — | Physical placement location |
| `zone` | String | — | Functional zone (Platform, Concourse) |
| `status` | Enum (`CameraStatus`)| Default: `ONLINE` | Camera status |
| `fps` | Int | Default: `30` | Stream frame rate |
| `resolution` | String | Default: `"1080p @ 30 FPS"` | Stream resolution |
| `latency` | Int | Default: `16` | Latency in milliseconds |
| `streamUrl` | String | Default: `"/api/cameras/..."` | Stream proxy endpoint |
| `peopleCount` | Int | Default: `0` | Live detected headcount |
| `backpackCount` | Int | Default: `0` | Live detected backpack count |
| `handbagCount` | Int | Default: `0` | Live detected handbag count |
| `suitcaseCount` | Int | Default: `0` | Live detected suitcase count |
| `baggageCount` | Int | Default: `0` | Total baggage count |
| `activeAlertsCount`| Int | Default: `0` | Active unhandled alert count |
| `videoFile` | String? | Nullable | Source mock video file |
| `stationId` | String? | Foreign Key (`Station`) | Associated station ID |

---

### 2.4 `CameraHealth`
Stores diagnostic telemetry and hardware status for camera nodes.

| Field Name | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | String (UUID) | `@id` | Primary key |
| `cameraId` | String | `@unique`, FK (`Camera`) | One-to-one link to `Camera` |
| `healthPercentage` | Float | Default: `98.5` | Overall hardware health % |
| `connectionStatus` | Enum (`ConnectionStatus`) | Default: `STABLE` | Network link stability |
| `storageStatus` | String | Default: `"Normal"` | Storage drive health |
| `maintenanceStatus`| String | Default: `"Optimal"` | Scheduled maintenance flag |

---

### 2.5 `Incident` & `Alert`
Stores threat events detected by the AI Neural Engine.

#### `Incident`
- Stores full incident dossiers, detection types, RPF dispatch details, and Groq threat summaries.
- Key fields: `incidentCode` (`@unique`), `eventTitle`, `category`, `severity` (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), `status` (`ACTIVE`, `INVESTIGATING`, `RESOLVED`), `confidence`, `summary`, `threatAssessment`.

#### `Alert`
- Stores actionable notification cards pushed to operators in real time.
- Key fields: `alertCode` (`@unique`), `eventTitle`, `category`, `severity`, `status` (`ACTIVE`, `ACKNOWLEDGED`, `INVESTIGATING`, `RESOLVED`), `incidentId` (One-to-One FK to `Incident`).

---

### 2.6 `CrowdMetric`, `StaffMember`, `Shift`, `Report`, `ReportItem`, `TimelineEvent`
- **`CrowdMetric`**: Tracks hourly passenger headcounts across platforms 1–6, concourse, and waiting halls for spatial density heatmaps.
- **`StaffMember`**: RPF officer directory, badge numbers, assigned zones, and status.
- **`Shift`**: Duty rosters, shift commanders, and operational handoff checklists.
- **`Report` & `ReportItem`**: Security and crowd analytics reports with summary KPIs.
- **`TimelineEvent`**: Granular chronological audit log of AI detections, dispatches, and resolutions.

---

## 3. Database Enums

```prisma
enum IncidentSeverity {
  CRITICAL
  HIGH
  MEDIUM
  LOW
}

enum IncidentStatus {
  ACTIVE
  INVESTIGATING
  RESOLVED
}

enum CameraStatus {
  ONLINE
  OFFLINE
  DEGRADED
  MAINTENANCE
  PROCESSING
  STOPPED
}

enum AlertStatus {
  ACTIVE
  ACKNOWLEDGED
  INVESTIGATING
  RESOLVED
}

enum ConnectionStatus {
  STABLE
  DEGRADED
  OFFLINE
}
```

---

## 4. Database Operations & Migration

### Generate Prisma Client
```bash
cd server && npx prisma generate
```

### Validate Schema
```bash
cd server && npx prisma validate
```

### Deploy Schema Changes
```bash
cd server && npx prisma db push
```
