import os
import cv2
import numpy as np
import threading
from typing import List, Dict, Any, Optional
from ultralytics import YOLO
from app.config.settings import settings

class YOLODetector:
    def __init__(self, model_path: Optional[str] = None):
        self.model_path = model_path or settings.YOLO_MODEL_PATH
        self.conf_threshold = settings.CONFIDENCE_THRESHOLD
        self.iou_threshold = settings.IOU_THRESHOLD
        self._model = None
        self._lock = threading.Lock()
        self._load_model()

    def _load_model(self):
        try:
            print(f"🤖 [YOLO] Loading model from {self.model_path}...")
            self._model = YOLO(self.model_path)
            # Warm up model to fuse layers safely on main thread
            dummy = np.zeros((640, 640, 3), dtype=np.uint8)
            self._model.predict(source=dummy, verbose=False)
            print("✅ [YOLO] Model loaded and warmed up successfully.")
        except Exception as e:
            print(f"⚠️ [YOLO] Warning loading local weights ({e}). Falling back to yolov8n.pt...")
            try:
                self._model = YOLO("yolov8n.pt")
                dummy = np.zeros((640, 640, 3), dtype=np.uint8)
                self._model.predict(source=dummy, verbose=False)
                print("✅ [YOLO] Fallback model loaded and warmed up successfully.")
            except Exception as fallback_err:
                print(f"❌ [YOLO] Failed to load fallback model: {fallback_err}")
                self._model = None

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    @property
    def device(self) -> str:
        if self._model is None:
            return "CPU"
        try:
            if hasattr(self._model, "device"):
                return str(self._model.device)
            elif hasattr(self._model, "model") and self._model.model is not None:
                return str(next(self._model.model.parameters()).device)
        except Exception:
            pass
        return "CPU"

    @property
    def class_names(self) -> Dict[int, str]:
        if self._model is None:
            return {}
        try:
            if hasattr(self._model, "names") and self._model.names:
                return dict(self._model.names)
        except Exception:
            pass
        return {}

    def detect(
        self,
        frame: np.ndarray,
        conf_threshold: Optional[float] = None,
        classes: Optional[List[int]] = None,
    ) -> List[Dict[str, Any]]:
        """
        Run inference on a single frame in a thread-safe manner.
        Returns list of detections with bbox [x1, y1, x2, y2], confidence, class_id, class_name, center [cx, cy].
        """
        if self._model is None:
            return []

        conf = conf_threshold or self.conf_threshold

        with self._lock:
            results = self._model.predict(
                source=frame,
                conf=conf,
                iou=self.iou_threshold,
                classes=classes,
                verbose=False,
            )

        detections = []
        for res in results:
            boxes = res.boxes
            if boxes is None:
                continue

            for box in boxes:
                xyxy = box.xyxy[0].cpu().numpy().tolist()
                confidence = float(box.conf[0].cpu().numpy())
                cls_id = int(box.cls[0].cpu().numpy())
                cls_name = self._model.names.get(cls_id, f"class_{cls_id}")

                x1, y1, x2, y2 = xyxy
                cx = (x1 + x2) / 2.0
                cy = (y1 + y2) / 2.0

                detections.append({
                    "bbox": [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)],
                    "confidence": round(confidence * 100.0, 1),
                    "class_id": cls_id,
                    "class_name": cls_name,
                    "center": [round(cx, 1), round(cy, 1)],
                    "width": round(x2 - x1, 1),
                    "height": round(y2 - y1, 1),
                })

        return detections

    def draw_detections(self, frame: np.ndarray, detections: List[Dict[str, Any]]) -> np.ndarray:
        """Annotate frame with bounding boxes and labels."""
        annotated = frame.copy()
        for det in detections:
            x1, y1, x2, y2 = [int(v) for v in det["bbox"]]
            cls_name = det["class_name"]
            conf = det["confidence"]
            track_id = det.get("track_id")

            color = (0, 255, 128) if cls_name == "person" else (0, 165, 255)
            cv2.rectangle(annotated, (x1, y1), (x2, y2), color, 2)

            label = f"{cls_name.upper()}"
            if track_id is not None:
                label += f" #{track_id}"
            label += f" {conf:.0f}%"

            (w, h), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
            cv2.rectangle(annotated, (x1, y1 - 20), (x1 + w + 6, y1), color, -1)
            cv2.putText(
                annotated,
                label,
                (x1 + 3, y1 - 5),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                (0, 0, 0),
                1,
                cv2.LINE_AA,
            )

        return annotated

yolo_detector = YOLODetector()
