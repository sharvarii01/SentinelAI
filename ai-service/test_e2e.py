import urllib.request
import json
import sys

# Ensure UTF-8 output
if hasattr(sys.stdout, 'reconfigure'):
    getattr(sys.stdout, 'reconfigure')(encoding='utf-8')


def test_pipeline():
    print("[E2E Test] Triggering AI Simulation Threat...")
    url = "http://127.0.0.1:8000/api/v1/simulate-threat"
    payload = {
        "camera_id": "CAM-01",
        "event_type": "Track Intrusion",
        "severity": "Critical",
        "confidence": 98.4,
        "description": "Live unauthorized individual detected crossing track gauge near Sector 4."
    }
    
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    
    try:
        with urllib.request.urlopen(req) as response:
            res_data = json.loads(response.read().decode('utf-8'))
            print("[E2E Test] AI Service response:", json.dumps(res_data, indent=2))
    except Exception as e:
        print("[E2E Test] Error calling AI service:", e)
        return

    print("\n[E2E Test] Fetching latest alerts from Node.js Backend...")
    try:
        backend_url = "http://localhost:5000/api/alerts"
        with urllib.request.urlopen(backend_url) as response:
            alerts = json.loads(response.read().decode('utf-8'))
            print(f"[E2E Test] Backend returned {len(alerts)} alerts. Latest alert:")
            if alerts:
                print(json.dumps(alerts[0], indent=2))
    except Exception as e:
        print("[E2E Test] Error calling Backend alerts:", e)

    print("\n[E2E Test] Testing Groq / AI Incident Summarizer...")
    summary_url = "http://127.0.0.1:8000/api/v1/ai/generate-summary"
    sum_payload = {
        "eventTitle": "Track Intrusion Alert",
        "cameraId": "CAM-01",
        "cameraLocation": "Platform 1 - North End",
        "category": "Intrusion",
        "confidence": 98.4,
        "description": "Individual detected inside restricted track zone."
    }
    sum_req = urllib.request.Request(
        summary_url,
        data=json.dumps(sum_payload).encode('utf-8'),
        headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(sum_req) as response:
            sum_data = json.loads(response.read().decode('utf-8'))
            print("[E2E Test] AI Intelligence Summary Generated:")
            print(json.dumps(sum_data, indent=2))
    except Exception as e:
        print("[E2E Test] Error generating summary:", e)

if __name__ == "__main__":
    test_pipeline()
