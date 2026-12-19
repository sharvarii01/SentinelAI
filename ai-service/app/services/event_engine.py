import time
from typing import List, Dict, Any, Optional


class EventEngine:
    def __init__(self):
        # Track state across frames per camera
        self.camera_states: Dict[str, Dict[str, Any]] = {}

    def analyze_frame_events(
        self,
        camera_id: str,
        detections: List[Dict[str, Any]],
        frame_width: int = 1920,
        frame_height: int = 1080,
    ) -> List[Dict[str, Any]]:
        """
        Analyze detections to generate actionable threat events.
        Rules: Overcrowding, Track Intrusion, Abandoned Object, Loitering.
        """
        events = []
        now = time.time()

        if camera_id not in self.camera_states:
            self.camera_states[camera_id] = {
                "unattended_bags": {},
                "last_alert_times": {},
                "person_dwell": {},   # track_id -> (first_seen_time, region_key)
            }

        state = self.camera_states[camera_id]
        persons = [d for d in detections if d["class_name"] == "person"]
        bags = [d for d in detections if d["class_name"] in ["backpack", "suitcase", "handbag"]]

        headcount = len(persons)

        # ── 1. OVERCROWDING / CROWD SURGE ────────────────────────────────────────
        CROWD_THRESHOLD = 12
        if headcount >= CROWD_THRESHOLD:
            if now - state["last_alert_times"].get("overcrowding", 0) > 30:
                events.append({
                    "camera_id": camera_id,
                    "event_type": "CROWD_SURGE",
                    "severity": "High" if headcount < 20 else "Critical",
                    "confidence": 92.4,
                    "description": f"Platform crowd density exceeded safety threshold ({CROWD_THRESHOLD}) with {headcount} persons detected.",
                    "headcount": headcount,
                })
                state["last_alert_times"]["overcrowding"] = now

        # ── 2. TRACK INTRUSION ───────────────────────────────────────────────────
        track_boundary_y = frame_height * 0.75
        for p in persons:
            _, y1, _, y2 = p["bbox"]
            if y2 > track_boundary_y and p.get("track_id"):
                key = f"intrusion_{p['track_id']}"
                if now - state["last_alert_times"].get(key, 0) > 20:
                    events.append({
                        "camera_id": camera_id,
                        "event_type": "INTRUSION",
                        "severity": "Critical",
                        "confidence": p["confidence"],
                        "description": f"Person #{p['track_id']} breached yellow line / track perimeter.",
                        "bbox": p["bbox"],
                        "track_id": p["track_id"],
                        "headcount": headcount,
                    })
                    state["last_alert_times"][key] = now

        # ── 3. ABANDONED OBJECT ──────────────────────────────────────────────────
        for b in bags:
            b_cx, b_cy = b["center"]
            is_near_person = any(
                ((b_cx - p["center"][0]) ** 2 + (b_cy - p["center"][1]) ** 2) ** 0.5 < 180
                for p in persons
            )

            bag_id = b.get("track_id", f"{int(b_cx)}_{int(b_cy)}")
            if not is_near_person:
                if bag_id not in state["unattended_bags"]:
                    state["unattended_bags"][bag_id] = now
                elif now - state["unattended_bags"][bag_id] > 15:
                    bag_key = f"bag_{bag_id}"
                    if now - state["last_alert_times"].get(bag_key, 0) > 45:
                        events.append({
                            "camera_id": camera_id,
                            "event_type": "ABANDONED_OBJECT",
                            "severity": "High",
                            "confidence": b["confidence"],
                            "description": f"Unattended {b['class_name']} detected stationary without an owner for >15s.",
                            "bbox": b["bbox"],
                            "headcount": headcount,
                        })
                        state["last_alert_times"][bag_key] = now
            else:
                state["unattended_bags"].pop(bag_id, None)

        # ── 4. LOITERING ────────────────────────────────────────────────────────
        LOITER_SECONDS = 30
        GRID_COLS, GRID_ROWS = 4, 3
        active_track_ids = set()

        for p in persons:
            tid = p.get("track_id")
            if not tid:
                continue
            active_track_ids.add(tid)

            x1, y1, x2, y2 = p["bbox"]
            cx = (x1 + x2) / 2
            cy = (y1 + y2) / 2
            col = min(int(cx / (frame_width / GRID_COLS)), GRID_COLS - 1)
            row = min(int(cy / (frame_height / GRID_ROWS)), GRID_ROWS - 1)
            region_key = f"{col}_{row}"

            dwell_info = state["person_dwell"].get(tid)
            if dwell_info is None:
                state["person_dwell"][tid] = (now, region_key)
            else:
                first_seen, prev_region = dwell_info
                if prev_region == region_key:
                    dwell_time = now - first_seen
                    if dwell_time > LOITER_SECONDS:
                        loiter_key = f"loiter_{tid}"
                        if now - state["last_alert_times"].get(loiter_key, 0) > 60:
                            events.append({
                                "camera_id": camera_id,
                                "event_type": "LOITERING",
                                "severity": "Medium",
                                "confidence": p["confidence"],
                                "description": f"Person #{tid} loitering in sector {region_key} for {int(dwell_time)}s.",
                                "bbox": p["bbox"],
                                "track_id": tid,
                                "headcount": headcount,
                            })
                            state["last_alert_times"][loiter_key] = now
                else:
                    # Moved to a new zone — reset dwell timer
                    state["person_dwell"][tid] = (now, region_key)

        # Cleanup dwell tracking for tracks that left the frame
        for tid in set(state["person_dwell"].keys()) - active_track_ids:
            state["person_dwell"].pop(tid, None)

        return events


event_engine = EventEngine()
