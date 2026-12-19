import numpy as np
from typing import List, Dict, Any, Optional

class TrackedObject:
    def __init__(self, track_id: int, bbox: List[float], class_name: str, confidence: float):
        self.track_id = track_id
        self.bbox = bbox
        self.class_name = class_name
        self.confidence = confidence
        self.history: List[List[float]] = [[(bbox[0] + bbox[2]) / 2.0, (bbox[1] + bbox[3]) / 2.0]]
        self.frames_since_update = 0
        self.age = 1

    def update(self, bbox: List[float], confidence: float):
        self.bbox = bbox
        self.confidence = confidence
        cx = (bbox[0] + bbox[2]) / 2.0
        cy = (bbox[1] + bbox[3]) / 2.0
        self.history.append([cx, cy])
        if len(self.history) > 30:
            self.history.pop(0)
        self.frames_since_update = 0
        self.age += 1

def compute_iou(boxA: List[float], boxB: List[float]) -> float:
    xA = max(boxA[0], boxB[0])
    yA = max(boxA[1], boxB[1])
    xB = min(boxA[2], boxB[2])
    yB = min(boxA[3], boxB[3])

    interArea = max(0, xB - xA) * max(0, yB - yA)
    boxAArea = max(1e-5, (boxA[2] - boxA[0]) * (boxA[3] - boxA[1]))
    boxBArea = max(1e-5, (boxB[2] - boxB[0]) * (boxB[3] - boxB[1]))

    iou = interArea / float(boxAArea + boxBArea - interArea)
    return iou

class ByteTracker:
    def __init__(self, max_age: int = 30, iou_threshold: float = 0.3):
        self.max_age = max_age
        self.iou_threshold = iou_threshold
        self.tracks: Dict[int, TrackedObject] = {}
        self.next_id = 1

    def update(self, detections: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Match incoming detections to existing tracks using IoU matching.
        """
        for t in self.tracks.values():
            t.frames_since_update += 1

        matched_tracks = set()
        matched_dets = set()

        # Match by IoU
        if self.tracks and detections:
            track_ids = list(self.tracks.keys())
            iou_matrix = np.zeros((len(track_ids), len(detections)), dtype=float)

            for i, tid in enumerate(track_ids):
                for j, det in enumerate(detections):
                    iou_matrix[i, j] = compute_iou(self.tracks[tid].bbox, det["bbox"])

            while True:
                if iou_matrix.size == 0:
                    break
                max_val = np.max(iou_matrix)
                if max_val < self.iou_threshold:
                    break

                i, j = np.unravel_index(np.argmax(iou_matrix), iou_matrix.shape)
                tid = track_ids[i]
                self.tracks[tid].update(detections[j]["bbox"], detections[j]["confidence"])
                detections[j]["track_id"] = tid

                matched_tracks.add(tid)
                matched_dets.add(j)

                iou_matrix[i, :] = -1.0
                iou_matrix[:, j] = -1.0

        # Create new tracks for unmatched detections
        for j, det in enumerate(detections):
            if j not in matched_dets:
                tid = self.next_id
                self.next_id += 1
                self.tracks[tid] = TrackedObject(tid, det["bbox"], det["class_name"], det["confidence"])
                det["track_id"] = tid

        # Remove dead tracks
        dead_ids = [tid for tid, t in self.tracks.items() if t.frames_since_update > self.max_age]
        for tid in dead_ids:
            del self.tracks[tid]

        return detections

# No global singleton — stream_processor creates per-camera instances
# byte_tracker = ByteTracker()  # removed: was causing cross-camera track ID contamination
