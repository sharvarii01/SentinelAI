import os
import cv2
import numpy as np
from app.detection.yolo_detector import yolo_detector

video_dir = os.path.join(os.path.dirname(__file__), "../mock_cameras")
if not os.path.exists(video_dir):
    video_dir = os.path.join(os.path.dirname(__file__), "../server/mock_cameras")

files = [f for f in os.listdir(video_dir) if f.endswith(('.mp4', '.avi', '.mkv', '.mov'))]
print(f"Found {len(files)} video files in {video_dir}:")

for f in sorted(files):
    path = os.path.join(video_dir, f)
    cap = cv2.VideoCapture(path)
    is_opened = cap.isOpened()
    if not is_opened:
        print(f"\n--- VIDEO: {f} ---")
        print("  OpenCV can open: FALSE")
        continue

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS)
    frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    duration_sec = frame_count / fps if fps > 0 else 0

    # Sample middle frames for YOLO detection summary
    persons_seen = []
    objects_seen = []
    
    sample_indices = [int(frame_count * ratio) for ratio in [0.1, 0.3, 0.5, 0.7, 0.9]]
    for idx in sample_indices:
        cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
        ret, frame = cap.read()
        if ret:
            detections = yolo_detector.detect(frame)
            persons = sum(1 for d in detections if d["class_name"] == "person")
            persons_seen.append(persons)
            other_objs = [d["class_name"] for d in detections if d["class_name"] != "person"]
            if other_objs:
                objects_seen.extend(other_objs)

    cap.release()

    print(f"\n--- VIDEO: {f} ---")
    print(f"  Exact Filename: {f}")
    print(f"  Format: {os.path.splitext(f)[1]}")
    print(f"  Resolution: {width}x{height}")
    print(f"  FPS: {fps:.2f}")
    print(f"  Frame Count: {frame_count}")
    print(f"  Duration: {duration_sec:.2f}s")
    print(f"  OpenCV can open: {is_opened}")
    print(f"  Approx Person Count (Sampled): {persons_seen} (Max: {max(persons_seen) if persons_seen else 0})")
    print(f"  Detected Objects (Sampled): {set(objects_seen)}")
