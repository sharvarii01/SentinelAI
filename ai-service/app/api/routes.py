import os
import cv2
import numpy as np
import torch
from fastapi import APIRouter, File, UploadFile, HTTPException
from typing import Dict, Any, Optional
from pydantic import BaseModel

from app.config.settings import settings
from app.detection.yolo_detector import yolo_detector
from app.services.event_engine import event_engine
from app.services.groq_service import groq_service
from app.services.backend_client import backend_client
from app.pipeline.stream_processor import stream_processor

router = APIRouter()


class IncidentSummaryRequest(BaseModel):
    eventTitle: str
    cameraId: str
    cameraLocation: Optional[str] = "Platform Sector"
    category: str
    confidence: float = 95.0
    description: Optional[str] = ""


class ProcessVideoRequest(BaseModel):
    video_filename: str = "Platform1.mp4"
    camera_id: str = "CAM-01"
    max_frames: int = 0  # 0 = loop indefinitely


class StopVideoRequest(BaseModel):
    camera_id: str


@router.get("/health")
def health_check():
    """Detailed health check reporting real component status."""
    model_loaded = yolo_detector.is_loaded
    model_path = settings.YOLO_MODEL_PATH
    model_exists = os.path.exists(model_path)

    device_str = yolo_detector.device
    classes_loaded = list(yolo_detector.class_names.values())[:10]

    return {
        "status": "healthy" if model_loaded else "degraded",
        "service": settings.APP_NAME,
        "version": settings.VERSION,
        "yolo": {
            "loaded": model_loaded,
            "model_path": model_path,
            "model_exists": model_exists,
            "device": device_str,
            "classes_sample": classes_loaded,
        },
        "groq": {
            "configured": bool(settings.GROQ_API_KEY),
            "model": settings.GROQ_MODEL,
        },
        "backend_url": settings.BACKEND_URL,
        "active_streams": list(stream_processor.active_streams.keys()),
    }


@router.get("/models/status")
def models_status():
    """Report detailed AI model and runtime status."""
    model_loaded = yolo_detector.is_loaded
    model_path = settings.YOLO_MODEL_PATH
    model_exists = os.path.exists(model_path)

    device_str = yolo_detector.device
    classes = yolo_detector.class_names

    gpu_available = torch.cuda.is_available()

    return {
        "yolo": {
            "status": "loaded" if model_loaded else "unavailable",
            "model_path": model_path,
            "model_exists_on_disk": model_exists,
            "device": device_str,
            "gpu_available": gpu_available,
            "confidence_threshold": settings.CONFIDENCE_THRESHOLD,
            "iou_threshold": settings.IOU_THRESHOLD,
            "total_classes": len(classes),
            "classes": classes,
        },
        "groq": {
            "status": "configured" if bool(settings.GROQ_API_KEY) else "unconfigured",
            "model": settings.GROQ_MODEL,
        },
        "active_camera_streams": list(stream_processor.active_streams.keys()),
        "active_camera_trackers": list(stream_processor.trackers.keys()),
    }


@router.post("/detect/image")
async def detect_image(file: UploadFile = File(...)):
    """Run YOLO + ByteTrack on a single uploaded image."""
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if frame is None:
        raise HTTPException(status_code=400, detail="Invalid image file format")

    if not yolo_detector.is_loaded:
        raise HTTPException(status_code=503, detail="YOLO model unavailable")

    detections = yolo_detector.detect(frame)

    return {
        "detections_count": len(detections),
        "detections": detections,
        "frame_width": frame.shape[1],
        "frame_height": frame.shape[0],
    }


@router.post("/ai/generate-summary")
def generate_summary(req: IncidentSummaryRequest):
    """Generate Groq AI threat assessment for an incident."""
    summary = groq_service.generate_incident_summary(req.model_dump())
    return summary


@router.post("/pipeline/process-video")
def process_video(req: ProcessVideoRequest):
    """Start processing a video file through the real AI pipeline."""
    search_paths = [
        os.path.join(os.path.dirname(__file__), "../../../server/mock_cameras", req.video_filename),
        os.path.join(os.path.dirname(__file__), "../../../../mock_cameras", req.video_filename),
        os.path.join(os.getcwd(), "mock_cameras", req.video_filename),
        os.path.join(os.getcwd(), "../mock_cameras", req.video_filename),
        os.path.join(os.getcwd(), "server/mock_cameras", req.video_filename),
        f"d:/Website/SentinalAI/server/mock_cameras/{req.video_filename}",
        f"d:/Website/SentinalAI/mock_cameras/{req.video_filename}",
    ]

    found_path = None
    for p in search_paths:
        norm = os.path.normpath(p)
        if os.path.exists(norm):
            found_path = norm
            break

    if not found_path:
        raise HTTPException(
            status_code=404,
            detail=f"Video '{req.video_filename}' not found. Searched: {search_paths}"
        )

    result = stream_processor.process_video_file(
        video_path=found_path,
        camera_id=req.camera_id,
        max_frames=req.max_frames,
        notify_backend=True,
    )

    return result


@router.post("/pipeline/stop-video")
def stop_video(req: StopVideoRequest):
    """Stop AI processing for a camera."""
    if req.camera_id in stream_processor.active_streams:
        stream_processor.stop_signals[req.camera_id] = True
        return {"status": "stop_signal_sent", "camera_id": req.camera_id}
    return {"status": "not_running", "camera_id": req.camera_id}
