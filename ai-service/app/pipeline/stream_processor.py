import os
import cv2
import time
import threading
from typing import Dict, Any, Optional
from app.detection.yolo_detector import yolo_detector
from app.tracking.byte_tracker import ByteTracker
from app.services.event_engine import event_engine
from app.services.backend_client import backend_client


class StreamProcessor:
    def __init__(self):
        self.active_streams: Dict[str, threading.Thread] = {}
        self.stop_signals: Dict[str, bool] = {}
        # Per-camera ByteTracker instances to prevent cross-camera track ID contamination
        self.trackers: Dict[str, ByteTracker] = {}

    def process_video_file(
        self,
        video_path: str,
        camera_id: str = "CAM-01",
        max_frames: int = 1500,
        notify_backend: bool = True,
    ) -> Dict[str, Any]:
        """
        Start processing a video file in the background.
        Each camera gets its own ByteTracker instance.
        """
        is_stream = str(video_path).startswith(('rtsp://', 'http://', 'https://'))
        if not is_stream and not os.path.exists(video_path):
            raise FileNotFoundError(f"Video source not found at {video_path}")

        # Return existing active stream if already running for this camera
        if camera_id in self.active_streams and self.active_streams[camera_id].is_alive():
            return {
                "camera_id": camera_id,
                "status": "already_processing",
                "video_path": video_path
            }

        self.stop_signals[camera_id] = False

        # Create a fresh per-camera tracker
        self.trackers[camera_id] = ByteTracker(max_age=30, iou_threshold=0.3)

        thread = threading.Thread(
            target=self._run_processing_loop,
            args=(video_path, camera_id, max_frames, notify_backend),
            daemon=True
        )
        self.active_streams[camera_id] = thread
        thread.start()

        return {
            "camera_id": camera_id,
            "status": "processing_started",
            "video_path": video_path
        }

    def _run_processing_loop(
        self,
        video_path: str,
        camera_id: str,
        max_frames: int,
        notify_backend: bool
    ):
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            print(f"❌ [StreamProcessor] Cannot open video stream at {video_path}")
            if notify_backend:
                backend_client.notify_camera_error(camera_id, f"Cannot open video source: {video_path}")
            return

        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 1920)
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 1080)
        total_video_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)

        # Use this camera's dedicated tracker
        tracker = self.trackers.get(camera_id, ByteTracker())

        frame_count = 0
        all_events = []
        last_telemetry_time = 0

        print(f"🎥 [StreamProcessor] Started background processing {camera_id} from {video_path} ({width}x{height} @ {fps:.1f}fps, {total_video_frames} frames)")

        # Notify backend that processing has actually started (camera opened successfully)
        if notify_backend:
            backend_client.notify_camera_status(camera_id, "PROCESSING")

        while cap.isOpened() and not self.stop_signals.get(camera_id, False):
            ret, frame = cap.read()
            if not ret or (max_frames > 0 and frame_count >= max_frames):
                if max_frames > 0 and frame_count >= max_frames:
                    print(f"ℹ️ [StreamProcessor] Reached max_frames ({max_frames}) for {camera_id}")
                    break
                # Rewind video to frame 0 for continuous looping
                cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                frame_count = 0
                ret, frame = cap.read()
                if not ret:
                    # Re-open video capture if set pos failed
                    cap.release()
                    time.sleep(0.05)
                    cap = cv2.VideoCapture(video_path)
                    frame_count = 0
                    tracker = ByteTracker(max_age=30, iou_threshold=0.3)
                    self.trackers[camera_id] = tracker
                    ret, frame = cap.read()
                    if not ret:
                        print(f"❌ [StreamProcessor] Failed reading from video {video_path}")
                        break

            frame_count += 1

            # Process every Nth frame for speed (every 2nd frame)
            skip_frames = 2
            if frame_count % skip_frames != 0:
                continue

            start_time = time.time()

            # Run YOLO inference
            detections = yolo_detector.detect(frame)

            # Track with per-camera tracker
            tracked = tracker.update(detections)

            # Analyze domain events
            events = event_engine.analyze_frame_events(camera_id, tracked, width, height)
            for ev in events:
                all_events.append(ev)
                if notify_backend:
                    backend_client.send_event(ev)

            # Send telemetry approximately every 0.15 seconds for smooth bounding box tracking
            current_time = time.time()
            if current_time - last_telemetry_time >= 0.15:
                persons = [d for d in tracked if d["class_name"] == "person"]
                backpacks = [d for d in tracked if d["class_name"] == "backpack"]
                handbags = [d for d in tracked if d["class_name"] == "handbag"]
                suitcases = [d for d in tracked if d["class_name"] == "suitcase"]
                bags = backpacks + handbags + suitcases

                processing_time = current_time - start_time
                real_fps = round(skip_frames / processing_time if processing_time > 0 else fps, 1)
                processing_latency_ms = round(processing_time * 1000, 1)

                # Build full detection list for frontend bounding box overlay
                detection_payload = []
                for d in tracked:
                    detection_payload.append({
                        "trackId": d.get("track_id"),
                        "class": d["class_name"],
                        "confidence": round(d["confidence"], 1),
                        "bbox": d["bbox"],  # [x1, y1, x2, y2] in original frame coords
                        "center": d.get("center", [0, 0]),
                    })

                if notify_backend:
                    backend_client.send_telemetry({
                        "camera_id": camera_id,
                        "peopleCount": len(persons),
                        "objectCount": len(bags),
                        "backpackCount": len(backpacks),
                        "handbagCount": len(handbags),
                        "suitcaseCount": len(suitcases),
                        "fps": real_fps,
                        "processingLatency": processing_latency_ms,
                        "frameWidth": width,
                        "frameHeight": height,
                        "detections": detection_payload,
                    })
                last_telemetry_time = current_time

            # Yield to real-time playback speed
            elapsed = time.time() - start_time
            expected = skip_frames / fps
            if elapsed < expected:
                time.sleep(expected - elapsed)

        cap.release()
        print(f"✅ [StreamProcessor] Finished {camera_id}: {frame_count} frames processed, {len(all_events)} events triggered.")

        # Notify backend that processing stopped
        if notify_backend:
            backend_client.notify_camera_status(camera_id, "STOPPED")

        self.active_streams.pop(camera_id, None)
        self.trackers.pop(camera_id, None)


stream_processor = StreamProcessor()
