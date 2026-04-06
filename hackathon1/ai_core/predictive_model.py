import json
import time
import random

class AegisPredictiveEngine:
    def __init__(self):
        print("Initializing Aegis AI Cloud Node (Zero-Dependency Demo Mode)...")
        print("[MOCK] TensorFlow LSTM Forecasting Model Loaded.")
        print("[MOCK] Scikit-Learn IsolationForest Anomaly Detector Loaded.")

    def analyze_vitals(self, heart_rate, spo2, temp, sys_bp, dia_bp):
        """
        Takes raw real-time patient vitals, runs simulated anomaly detection,
        and forecasts likelihood of sudden deterioration in the next 30 minutes.
        """
        
        # -- Step 1: Simulated Multivariate Anomaly Detection --
        # In the full version, this would use IsolationForest (Scikit-Learn)
        is_anomalous = False
        if (heart_rate > 110 and spo2 < 93) or (spo2 < 90) or (temp > 39.5):
            is_anomalous = True
            
        # -- Step 2: Simulated Time-Series Risk Forecasting --
        # In the full version, this would use an LSTM (TensorFlow)
        # We simulate the scoring logic to mirror the dashboard's intelligence
        risk_probability = 0.10 # Base risk
        
        if is_anomalous:
            risk_probability += 0.50
        
        # Expert heuristic weighting (used in demo logic)
        if heart_rate > 100:
             risk_probability += (heart_rate - 100) * 0.015
        if spo2 < 95:
             risk_probability += (95 - spo2) * 0.06

        risk_score = min(99, int(risk_probability * 100))
        
        return {
            "timestamp": time.time(),
            "detected_anomaly": is_anomalous,
            "lstm_predicted_risk_score": risk_score,
            "status": "CRITICAL" if risk_score > 75 else ("WARNING" if risk_score > 40 else "STABLE")
        }

if __name__ == "__main__":
    # Simulate a stream of data coming from the Node.js WebSocket Server
    engine = AegisPredictiveEngine()
    
    print("\n[Start] Listening for incoming patient telemetry...\n")
    
    # Mock data stream loop for demo
    for tick in range(1, 10):
        print(f"--- Pipeline Cycle {tick} ---")
        
        # Simulate patient deteriorating over time for demo effect
        mock_hr = 80 + (tick * 4)    # Heart rate rises
        mock_spo2 = 98 - (tick * 1.2)  # Oxygen drops
        mock_temp = 37.2 + (tick * 0.05)
        
        print(f"Ingested WebSockets Payload: HR={int(mock_hr)}, SpO2={int(mock_spo2)}%")
        
        # Feed to AI engine
        prediction_result = engine.analyze_vitals(int(mock_hr), int(mock_spo2), mock_temp, 120, 80)
        
        print("Aegis AI Core Prediction:")
        print(json.dumps(prediction_result, indent=2))
        print("Broadcasting risk metrics to Command Center Dashboard...\n")
        
        time.sleep(1.5)
