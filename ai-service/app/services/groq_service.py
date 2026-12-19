import os
import json
from typing import Dict, Any, Optional
from groq import Groq
from app.config.settings import settings

class GroqService:
    def __init__(self):
        self.api_key = settings.GROQ_API_KEY
        self.model = settings.GROQ_MODEL
        self._client = None
        if self.api_key and self.api_key.strip():
            try:
                self._client = Groq(api_key=self.api_key)
            except Exception as e:
                print(f"⚠️ [Groq] Init warning: {e}")

    def generate_incident_summary(self, incident_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate AI threat assessment and executive briefing for security controllers.
        """
        if self._client:
            try:
                prompt = f"""
You are SentinelAI Security Intelligence Assistant for Indian Railways Station SOC.
Analyze the following incident and provide a concise JSON response:
Incident Data:
- Title: {incident_data.get('eventTitle', 'Security Alert')}
- Camera: {incident_data.get('cameraId', 'CAM-01')} ({incident_data.get('cameraLocation', 'Platform Sector')})
- Category: {incident_data.get('category', 'Threat')}
- Confidence: {incident_data.get('confidence', 95)}%
- Description: {incident_data.get('description', '')}

Respond ONLY in valid JSON with these keys:
"threatAssessment": brief 1-2 sentence executive threat summary,
"recommendedActions": list of 3 concise actionable bullet points for RPF officers,
"priorityLevel": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
"tacticalNote": brief SOP recommendation
"""
                response = self._client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {"role": "system", "content": "You are a specialized railway security AI intelligence system. Output strictly valid JSON."},
                        {"role": "user", "content": prompt}
                    ],
                    temperature=0.2,
                    response_format={"type": "json_object"},
                    max_tokens=400,
                )

                content = response.choices[0].message.content
                return json.loads(content)
            except Exception as e:
                print(f"⚠️ [Groq] LLM API call failed ({e}). Using heuristic fallback.")

        # Heuristic fallback if Groq API is unavailable or offline
        category = incident_data.get("category", "Intrusion")
        cam = incident_data.get("cameraId", "CAM-01")
        loc = incident_data.get("cameraLocation", "Platform 1")

        if "Intrusion" in category:
            return {
                "threatAssessment": f"Restricted perimeter boundary breach detected on {cam} ({loc}). Subject is in immediate clearance proximity of active track zone.",
                "recommendedActions": [
                    "Dispatch nearest Platform RPF patrol unit immediately",
                    "Issue audio warning broadcast via PA system Zone 1",
                    "Notify Station Master to hold approaching train headway if required"
                ],
                "priorityLevel": "CRITICAL",
                "tacticalNote": "Railway Protection Force Rule 147: Enforce track perimeter quarantine."
            }
        elif "Abandoned" in category:
            return {
                "threatAssessment": f"Unattended baggage left stationary on {loc} exceeding allowable safe dwell time.",
                "recommendedActions": [
                    "Isolate 50-meter perimeter around baggage coordinates",
                    "Dispatch Bomb Detection and Disposal Squad (BDDS) for canine scan",
                    "Track last associated person trajectory backwards in video history"
                ],
                "priorityLevel": "HIGH",
                "tacticalNote": "Standard Operating Procedure BDDS-04: Non-invasive trace inspection."
            }
        else:
            return {
                "threatAssessment": f"Crowd density anomaly flagged on {cam} with rapid acceleration in pedestrian volume.",
                "recommendedActions": [
                    "Open auxiliary concourse exit gates A3 and A4",
                    "Station 2 RPF officers at foot-overbridge bottleneck",
                    "Regulate inbound passenger flow from main ticketing hall"
                ],
                "priorityLevel": "MEDIUM",
                "tacticalNote": "Crowd surge management protocol Alpha-3 active."
            }

groq_service = GroqService()
