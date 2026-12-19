import os

def load_env_file(filepath: str = ".env"):
    if not os.path.exists(filepath):
        return
    with open(filepath, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip("'\"")
            if key not in os.environ:
                os.environ[key] = val

load_env_file(".env")
load_env_file(os.path.join(os.path.dirname(__file__), "../../.env"))

class Settings:
    APP_NAME: str = "SentinelAI Neural Engine"
    VERSION: str = "4.8.2"
    DEBUG: bool = True
    PORT: int = int(os.getenv("PORT", "8000"))
    
    # Backend Integration
    BACKEND_URL: str = os.getenv("BACKEND_URL", "http://localhost:5000")
    AI_INTERNAL_SECRET: str = os.getenv("AI_INTERNAL_SECRET", "")
    
    # AI & Vision
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    GROQ_MODEL: str = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    YOLO_MODEL_PATH: str = os.getenv("YOLO_MODEL_PATH", "yolov8n.pt")
    CONFIDENCE_THRESHOLD: float = float(os.getenv("CONFIDENCE_THRESHOLD", "0.25"))
    IOU_THRESHOLD: float = float(os.getenv("IOU_THRESHOLD", "0.50"))
    
    # Station context
    STATION_CODE: str = os.getenv("STATION_CODE", "NDLS")
    STATION_NAME: str = os.getenv("STATION_NAME", "New Delhi Central")

settings = Settings()
