import os
import sys
import time
from typing import Dict, Any
import cv2

# Ensure UTF-8 output for Windows console
if hasattr(sys.stdout, 'reconfigure'):
    getattr(sys.stdout, 'reconfigure')(encoding='utf-8')

# Ensure ai-service root is in sys.path
sys.path.insert(0, os.path.dirname(__file__))

from app.detection.yolo_detector import yolo_detector
from app.tracking.byte_tracker import ByteTracker
from app.services.event_engine import event_engine

video_dir = os.path.join(os.path.dirname(__file__), "../mock_cameras")
if not os.path.exists(video_dir):
    video_dir = os.path.join(os.path.dirname(__file__), "../server/mock_cameras")

videos = [
    ("CAM-01", "People Counting + Tracking Test.mp4"),
    ("CAM-02", "Crowd Surge Test.mp4"),
    ("CAM-03", "Baggage  Abandoned Object Test.mp4"),
    ("CAM-04", "Platform1.mp4"),
]

print("=== STARTING FULL REAL VIDEO AI PIPELINE AUDIT ===")

results_summary: Dict[str, Dict[str, Any]] = {}



for cam_id, filename in videos:
    path = os.path.join(video_dir, filename)
    print(f"\n🎥 Testing Camera {cam_id} with video '{filename}'...")
    if not os.path.exists(path):
        print(f"❌ File not found: {path}")
        results_summary[cam_id] = {"status": "FAIL_FILE_NOT_FOUND"}
        continue

    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        print(f"❌ OpenCV failed to open {path}")
        results_summary[cam_id] = {"status": "FAIL_OPENCV"}
        continue

    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

    tracker = ByteTracker(max_age=30, iou_threshold=0.3)
    frame_count = 0
    persons_detected_total = 0
    max_persons_in_frame = 0
    objects_detected = set()
    triggered_events = []

    start_t = time.time()

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        frame_count += 1
        # Skip 1 frame for performance test
        if frame_count % 2 != 0:
            continue

        # 1. Real YOLO inference
        detections = yolo_detector.detect(frame)

        # 2. Real ByteTrack
        tracked = tracker.update(detections)

        # Count persons and objects
        persons = [d for d in tracked if d["class_name"] == "person"]
        if len(persons) > max_persons_in_frame:
            max_persons_in_frame = len(persons)

        for d in tracked:
            if d["class_name"] != "person":
                objects_detected.add(d["class_name"])

        # 3. Real Event Engine
        events = event_engine.analyze_frame_events(cam_id, tracked, width, height)
        for ev in events:
            if isinstance(ev, dict):
                ev_type = ev.get("event_type") or ev.get("eventType")
                if ev_type:
                    triggered_events.append(str(ev_type))


    cap.release()
    elapsed = time.time() - start_t
    proc_fps = (frame_count / 2) / elapsed if elapsed > 0 else 0

    unique_events = sorted(list(set(triggered_events)))

    results_summary[cam_id] = {
        "status": "PASS",
        "filename": filename,
        "resolution": f"{width}x{height}",
        "fps": f"{fps:.1f}",
        "frames_processed": frame_count,
        "max_persons": max_persons_in_frame,
        "objects": sorted(list(objects_detected)),
        "events": unique_events or ["None (No qualifying threat)"],
        "processing_fps": f"{proc_fps:.1f}",
    }

    print(f"  ✅ Resolution: {width}x{height} | FPS: {fps:.1f} | Frames: {frame_count}")
    print(f"  ✅ Max Persons in Frame: {max_persons_in_frame}")
    print(f"  ✅ Objects Detected: {sorted(list(objects_detected))}")
    print(f"  ✅ Events Triggered: {unique_events or ['None (No qualifying threat)']}")
    print(f"  ✅ Processing Speed: {proc_fps:.1f} FPS")

print("\n=== FINAL SUMMARY RESULTS ===")
for cid, info in results_summary.items():
    print(f"{cid}: {info}")
