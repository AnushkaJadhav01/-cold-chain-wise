try:
    # When imported as a package (import backend.gemini_service)
    from backend.config import GOOGLE_API_KEY
except Exception:
    # When run from the backend folder directly (python app.py)
    from config import GOOGLE_API_KEY

import google.generativeai as genai
import json


class GeminiServiceError(Exception):
    """Raised when the Gemini service fails to produce a valid response."""


# Configure the SDK once at module import (fail-fast if key invalid)
genai.configure(api_key=GOOGLE_API_KEY)

# Create a model instance once to reuse across calls
MODEL = genai.GenerativeModel("gemini-1.5-flash")


def generate_explanation(delay, temperature, distance, risk):
    """Generate a structured JSON explanation from Gemini.

    Returns a dict with keys: risk_level, risk_score, reasoning, recommendation, confidence.
    On any failure (API error or parse error) returns a safe fallback dict.
    """
    prompt = f"""
You are a cold-chain logistics risk analysis engine.

Return ONLY valid JSON in the following format:

{{
  "risk_level": "LOW | MEDIUM | HIGH",
  "risk_score": number between 0 and 100,
  "reasoning": "brief explanation of risk factors",
  "recommendation": "what action should be taken",
  "confidence": number between 0 and 1
}}

Input:
Delay: {delay}
Temperature: {temperature}
Distance: {distance}
Risk: {risk}

Rules:
- Output MUST be valid JSON only
- No markdown
- No explanations outside JSON
"""

    fallback = {
        "risk_level": "UNKNOWN",
        "risk_score": 0,
        "reasoning": "Failed to parse AI response",
        "recommendation": "Manual review required",
        "confidence": 0,
    }

    try:
        response = MODEL.generate_content(prompt)
        text = getattr(response, "text", None)
        if not text:
            return fallback

        # Try to parse JSON strictly
        try:
            data = json.loads(text)
        except Exception:
            # Sometimes the model may wrap JSON in extra text; try to extract JSON substring
            try:
                start = text.index("{")
                end = text.rindex("}") + 1
                data = json.loads(text[start:end])
            except Exception:
                return fallback

        # Validate minimal fields and types
        if not isinstance(data, dict):
            return fallback

        required = ["risk_level", "risk_score", "reasoning", "recommendation", "confidence"]
        if not all(k in data for k in required):
            return fallback

        return {
            "risk_level": data.get("risk_level"),
            "risk_score": data.get("risk_score"),
            "reasoning": data.get("reasoning"),
            "recommendation": data.get("recommendation"),
            "confidence": data.get("confidence"),
        }
    except Exception:
        return fallback