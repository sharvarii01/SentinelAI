import requests
from typing import Dict, Any, Optional, List
from app.config.settings import settings


class BackendClient:
    def __init__(self):
        self.backend_url = settings.BACKEND_URL.rstrip("/")
        self.secret = settings.AI_INTERNAL_SECRET

    def _headers(self) -> Dict[str, str]:
        return {
            "Content-Type": "application/json",
            "x-ai-internal-secret": self.secret,
        }

    def send_event(self, event_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Send a detected AI event payload to Node.js backend.
        """
        url = f"{self.backend_url}/api/internal/ai/events"

        payload = {
            "cameraId": event_data.get("camera_id") or event_data.get("cameraId", "CAM-01"),
            "eventType": event_data.get("event_type") or event_data.get("eventType", "Threat"),
            "severity": event_data.get("severity", "Medium"),
            "confidence": float(event_data.get("confidence", 95.0)),
            "description": event_data.get("description", "AI detected event"),
            "bbox": event_data.get("bbox"),
            "trackId": event_data.get("track_id") or event_data.get("trackId"),
            "headcount": event_data.get("headcount"),
            "imageSnapshot": event_data.get("imageSnapshot"),
        }

        try:
            res = requests.post(url, json=payload, headers=self._headers(), timeout=10)
            if res.status_code in [200, 201]:
                print(f"✅ [BackendClient] Event sent: {payload['eventType']} on {payload['cameraId']}")
                return res.json()
            else:
                print(f"⚠️ [BackendClient] Backend response {res.status_code}: {res.text[:200]}")
                return None
        except Exception as e:
            print(f"❌ [BackendClient] Failed contacting backend at {url}: {e}")
            return None

    def send_telemetry(self, telemetry_data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """
        Send continuous camera telemetry (people count, detections, FPS) to Node.js backend.
        Includes full detection list with bounding boxes for Live Monitoring overlay.
        """
        url = f"{self.backend_url}/api/internal/ai/telemetry"

        payload = {
            "cameraId": telemetry_data.get("camera_id", "CAM-01"),
            "peopleCount": int(telemetry_data.get("peopleCount", 0)),
            "objectCount": int(telemetry_data.get("objectCount", 0)),
            "backpackCount": int(telemetry_data.get("backpackCount", 0)),
            "handbagCount": int(telemetry_data.get("handbagCount", 0)),
            "suitcaseCount": int(telemetry_data.get("suitcaseCount", 0)),
            "fps": float(telemetry_data.get("fps", 0)),
            "processingLatency": float(telemetry_data.get("processingLatency", 0)),
            "frameWidth": int(telemetry_data.get("frameWidth", 1920)),
            "frameHeight": int(telemetry_data.get("frameHeight", 1080)),
            "detections": telemetry_data.get("detections", []),
        }

        try:
            res = requests.post(url, json=payload, headers=self._headers(), timeout=5)
            if res.status_code in [200, 201]:
                return res.json()
            return None
        except Exception:
            # Suppress per-frame telemetry failure noise
            return None

    def notify_camera_status(self, camera_id: str, status: str) -> None:
        """
        Notify backend of a camera processing status change (PROCESSING, STOPPED, ERROR).
        """
        url = f"{self.backend_url}/api/internal/ai/camera-status"
        payload = {"cameraId": camera_id, "status": status}
        try:
            requests.post(url, json=payload, headers=self._headers(), timeout=5)
        except Exception:
            pass

    def notify_camera_error(self, camera_id: str, error: str) -> None:
        """
        Notify backend that a camera source could not be opened.
        """
        url = f"{self.backend_url}/api/internal/ai/camera-status"
        payload = {"cameraId": camera_id, "status": "ERROR", "error": error}
        try:
            requests.post(url, json=payload, headers=self._headers(), timeout=5)
        except Exception:
            pass


backend_client = BackendClient()
