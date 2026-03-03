"""
Heart Disease Prediction - Flask Application
Serves the frontend and provides a /predict REST API endpoint.
"""

from flask import Flask, request, jsonify, render_template
import joblib
import numpy as np
import os

app = Flask(__name__)

# Load model and scaler (trained by train_model.py)
MODEL_PATH  = os.path.join(os.path.dirname(__file__), 'model.pkl')
SCALER_PATH = os.path.join(os.path.dirname(__file__), 'scaler.pkl')

model  = None
scaler = None

def load_artifacts():
    global model, scaler
    if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
        raise FileNotFoundError(
            "model.pkl or scaler.pkl not found. "
            "Please run:  python train_model.py  first."
        )
    model  = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    print("✅ Model and scaler loaded successfully.")

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json(force=True)

        # Expected feature order (must match training)
        feature_order = [
            'age', 'sex', 'cp', 'trestbps', 'chol',
            'fbs', 'restecg', 'thalach', 'exang',
            'oldpeak', 'slope', 'ca', 'thal'
        ]

        # Validate all features are present
        missing = [f for f in feature_order if f not in data]
        if missing:
            return jsonify({'error': f'Missing fields: {missing}'}), 400

        # Build feature array
        features = np.array([[float(data[f]) for f in feature_order]])

        # Scale and predict
        features_scaled = scaler.transform(features)
        prediction  = int(model.predict(features_scaled)[0])
        probability = float(model.predict_proba(features_scaled)[0][1])  # P(disease)

        # Risk level classification
        if probability < 0.30:
            risk_level = 'Low'
        elif probability < 0.60:
            risk_level = 'Moderate'
        else:
            risk_level = 'High'

        return jsonify({
            'prediction':  prediction,
            'probability': round(probability * 100, 1),
            'risk_level':  risk_level
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    load_artifacts()
    print("\n🫀 Heart Prediction Server running at: http://127.0.0.1:5000\n")
    app.run(debug=True, port=5000)
