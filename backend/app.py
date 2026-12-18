import os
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


# In-memory telemetry registry for device/gateway ingestion.
# This is a lightweight prototype store; use a persistent database for production.
telemetry_store = {}

@app.route('/telemetry', methods=['GET', 'POST'])
def telemetry():
    from datetime import datetime, timezone

    if request.method == 'POST':
        expected_key = os.environ.get('TELEMETRY_API_KEY')
        if expected_key and request.headers.get('X-API-Key') != expected_key:
            return jsonify({'error': 'Unauthorized telemetry ingestion'}), 401
        payload = request.get_json(silent=True) or {}
        required = ('id', 'from', 'to', 'temp', 'product')
        missing = [key for key in required if key not in payload]
        if missing:
            return jsonify({'error': 'Missing required fields', 'fields': missing}), 400

        try:
            temp = float(payload['temp'])
            risk = float(payload.get('risk', 0))
            progress = float(payload.get('progress', 0))
            humidity = float(payload['humidity']) if payload.get('humidity') is not None else None
            latitude = float(payload['latitude']) if payload.get('latitude') is not None else None
            longitude = float(payload['longitude']) if payload.get('longitude') is not None else None
        except (TypeError, ValueError):
            return jsonify({'error': 'Telemetry numeric fields must be valid numbers'}), 400

        if not 0 <= progress <= 1 or not 0 <= risk <= 100:
            return jsonify({'error': 'progress must be 0..1 and risk must be 0..100'}), 400
        if (latitude is None) != (longitude is None):
            return jsonify({'error': 'latitude and longitude must be supplied together'}), 400
        if latitude is not None and not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
            return jsonify({'error': 'Invalid GPS coordinates'}), 400

        record = {
            'id': str(payload['id']), 'from': str(payload['from']), 'to': str(payload['to']),
            'temp': temp, 'eta': str(payload.get('eta', 'Not provided')),
            'risk': risk, 'progress': progress, 'product': str(payload['product']),
            'humidity': humidity, 'latitude': latitude, 'longitude': longitude,
            'priority': str(payload.get('priority', 'Standard')),
            'source': str(payload.get('source', 'device-gateway')),
            'updated_at': datetime.now(timezone.utc).isoformat()
        }
        telemetry_store[record['id']] = record
        return jsonify({'status': 'accepted', 'shipment': record}), 201

    records = sorted(telemetry_store.values(), key=lambda item: item['updated_at'], reverse=True)
    return jsonify({
        'status': 'ok',
        'source': 'backend-telemetry-registry',
        'count': len(records),
        'shipments': records,
        'updated_at': datetime.now(timezone.utc).isoformat()
    })

@app.route('/telemetry/<shipment_id>', methods=['DELETE'])
def delete_telemetry(shipment_id):
    if shipment_id not in telemetry_store:
        return jsonify({'error': 'Shipment not found'}), 404
    del telemetry_store[shipment_id]
    return jsonify({'status': 'deleted', 'id': shipment_id})


# Optional GAT-PPO inference service. The API remains available when the checkpoint
# is absent; /gat-ppo/next-hop then returns HTTP 503 with setup instructions.
try:
    from backend.gat_ppo_service import GATPPOService
except Exception:
    try:
        from gat_ppo_service import GATPPOService
    except Exception:
        GATPPOService = None

gat_ppo_service = GATPPOService() if GATPPOService else None

@app.route('/gat-ppo/status', methods=['GET'])
def gat_ppo_status():
    available = bool(gat_ppo_service and gat_ppo_service.available)
    return jsonify({
        "available": available,
        "algorithm": "GAT + PPO",
        "scope": "10-node synthetic graph prototype",
        "message": "Checkpoint loaded" if available else (
            gat_ppo_service.load_error if gat_ppo_service else "PyTorch inference service could not be imported"
        )
    }), (200 if available else 503)


@app.route('/gat-ppo/next-hop', methods=['POST'])
def gat_ppo_next_hop():
    if not gat_ppo_service or not gat_ppo_service.available:
        return jsonify({
            "error": "GAT-PPO checkpoint is not installed on this backend.",
            "status_endpoint": "/gat-ppo/status",
            "expected_checkpoint": "backend/models/gat_ppo_coldchain.pt"
        }), 503
    payload = request.get_json(silent=True) or {}
    required = ("node_features", "edges", "current_node", "goal_node")
    missing = [key for key in required if key not in payload]
    if missing:
        return jsonify({"error": "Missing required fields", "fields": missing}), 400
    try:
        result = gat_ppo_service.predict_next_hop(
            node_features=payload["node_features"],
            edges=payload["edges"],
            current_node=payload["current_node"],
            goal_node=payload["goal_node"],
            visited_nodes=payload.get("visited_nodes", [])
        )
        return jsonify(result)
    except (TypeError, ValueError) as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        return jsonify({"error": "GAT-PPO inference failed", "details": str(exc)}), 500


@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({"status": "ok", "service": "GAT-RL Backend"})

@app.route('/', methods=['GET'])
def index():
    return jsonify({
        "message": "Cold-Chain-Wise Backend is running!",
        "status": "online",
        "endpoints": ["/gemini-explain", "/telemetry", "/gat-ppo/status", "/gat-ppo/next-hop", "/health"]
    })

if __name__ == "__main__":
    # Run the development server on 0.0.0.0:5000 by default
    app.run(host="0.0.0.0", port=5000)