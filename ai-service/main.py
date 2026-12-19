import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.api.routes import router as api_router

app = FastAPI(
    title="SentinelAI Neural Vision Engine",
    description="Edge AI threat detection, multi-object tracking, and Groq LLM security intelligence",
    version=settings.VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "service": "SentinelAI AI Vision & Neural Intelligence Core",
        "version": settings.VERSION,
        "status": "online",
        "endpoints": {
            "health": "/health",
            "api_health": "/api/v1/health",
            "models_status": "/api/v1/models/status",
            "detect_image": "/api/v1/detect/image",
            "generate_summary": "/api/v1/ai/generate-summary",
            "process_video": "/api/v1/pipeline/process-video",
            "stop_video": "/api/v1/pipeline/stop-video",
        },
    }


@app.get("/health")
def health():
    """Root-level health check."""
    from app.detection.yolo_detector import yolo_detector
    from app.pipeline.stream_processor import stream_processor
    model_loaded = yolo_detector.is_loaded
    return {
        "status": "healthy" if model_loaded else "degraded",
        "engine": "SentinelAI YOLOv8 + ByteTrack + Groq",
        "version": settings.VERSION,
        "yolo_loaded": model_loaded,
        "active_streams": list(stream_processor.active_streams.keys()),
    }


app.include_router(api_router, prefix="/api/v1")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=False)
