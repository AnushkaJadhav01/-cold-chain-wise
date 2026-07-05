from flask import Flask, request, jsonify
from flask_cors import CORS
try:
    # Optional: attempt to import and register other blueprints. If those
    # modules cannot be imported in the current environment, skip them so
    # the core API still works.
    try:
        from backend.routes.agent import agent_bp
    except Exception:
        from routes.agent import agent_bp
except Exception:
    agent_bp = None

try:
    from backend.gemini_service import generate_explanation, GeminiServiceError
except Exception:
    from gemini_service import generate_explanation, GeminiServiceError

app = Flask(__name__)
CORS(app)

# Register routes
if agent_bp is not None:
    try:
        app.register_blueprint(agent_bp)
    except Exception:
        # If blueprint registration fails, don't block the API startup
        pass
@app.route('/gemini-explain', methods=['POST'])
def gemini_explain():
    data = request.get_json()
    # Validate input
    required = ("delay", "temperature", "distance", "risk")
    if not data or not all(k in data for k in required):
        return jsonify({"error": "Invalid input"}), 400

    delay = data["delay"]
    temp = data["temperature"]
    distance = data["distance"]
    risk = data["risk"]

    # Ask the AI service for a structured JSON result
    result = generate_explanation(delay, temp, distance, risk)

    # Ensure result is a dict with required structure; if not, wrap fallback
    if not isinstance(result, dict):
        result = {
            "risk_level": "UNKNOWN",
            "risk_score": 0,
            "reasoning": "AI returned unexpected data",
            "recommendation": "Manual review required",
            "confidence": 0,
        }

    # Optional: compute a canonical risk_band for frontend convenience
    try:
        score = float(result.get("risk_score", 0))
        if score < 40:
            risk_band = "LOW"
        elif score <= 70:
            risk_band = "MEDIUM"
        else:
            risk_band = "HIGH"
    except Exception:
        risk_band = "UNKNOWN"

    result_out = dict(result)
    result_out["risk_band"] = risk_band

    return jsonify({"result": result_out})

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "service": "GAT-RL Backend"})

@app.route('/', methods=['GET'])
def index():
    return jsonify({
        "message": "Cold-Chain-Wise Backend is running!",
        "status": "online",
        "endpoints": ["/gemini-explain", "/health"]
    })

if __name__ == "__main__":
    # Run the development server on 0.0.0.0:5000 by default
    app.run(host="0.0.0.0", port=5000)