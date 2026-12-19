# SentinelAI — Security Architecture & Compliance Guidelines

Security and privacy are paramount when processing live surveillance feeds in critical transit infrastructure.

---

## 1. Security Architecture & Principles

### 1.1 Secret Isolation & Zero Hardcoded Credentials
- All sensitive credentials (database passwords, API tokens, internal secrets, Groq keys) are strictly managed via environment variables (`.env`).
- `.env` files are explicitly included in `.gitignore` and `.dockerignore`.
- Application code accesses secrets only via standard runtime environment variables (`process.env` in Node.js, `os.getenv` in Python).

### 1.2 Inter-Service Authentication
- The Express Backend and Python AI Engine communicate over an authenticated internal API interface.
- Requests to `/api/internal/*` require a secret matching header:
  ```http
  x-ai-internal-secret: <AI_INTERNAL_SECRET>
  ```
- Requests without a valid matching secret are rejected with `401 Unauthorized`.

---

## 2. Rate Limiting & Denial-of-Service Defense

### 2.1 Express API Rate Limiting
- Configured via `RATE_LIMIT_WINDOW_MS` (default 15 mins) and `RATE_LIMIT_MAX` (default 1,000 requests per IP).
- Guards public endpoints against DDoS attempts and automated brute-force attacks.

### 2.2 Telemetry & Database Throttling
- Real-time video frame telemetry emits over WebSockets to connected browsers without hitting the database.
- Database `Camera` updates are throttled using a 30-second heartbeat window unless headcount changes, preventing database I/O exhaustion.

---

## 3. Data Privacy & Video Security

- **Edge Processing**: Video frames are processed in memory and immediately discarded after detection and optical quality assessment.
- **Image Snapshots**: Temporary threat snapshots captured during Critical incidents are stored securely and purged according to retention policy.
- **RTSP Proxy Security**: RTSP camera stream URLs are proxied through the backend and never exposed directly to external browsers.

---

## 4. Audit Trail & Incident Logging

SentinelAI maintains an immutable audit log (`TimelineEvent`) for every security event:

- **Detection**: Timestamp, confidence score, camera ID, bounding box.
- **Dispatch**: Assigned officer badge number, dispatch time.
- **Resolution**: Resolution status, officer notes, resolution duration.
- **Operator Actions**: Audit trail of manual overrides and status updates.
