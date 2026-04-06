# 🔥 Project Aegis: AI-IoT System for Real-Time Health Monitoring

Project Aegis is a predictive healthcare platform built for modern hospitals and remote patient care. By blending IoT wearable telemetry with edge/cloud AI models, we predict patient deterioration before human staff register the danger signs.

## 🏆 Hackathon Project Architecture
This repository contains the full end-to-end stack required to demonstrate our platform.

### 1. The Real-Time Dashboard (`/dashboard`)
A React + Vite command center built with a premium glassmorphic UI. Connecting seamlessly over WebSockets.
- **Tech Setup:** `cd dashboard` -> `npm install` -> `npm run dev`

### 2. The Cloud Telemetry Server (`/server`)
A Node.js / Express / Socket.io hub acting as the core orchestrator. 
- **Tech Setup:** `cd server` -> `npm run start`

### 3. The Artificial Intelligence Core (`/ai_core`)
*(Python / TensorFlow / Scikit-Learn)*
Contains `predictive_model.py`. This script demonstrates the use of a multivariate LSTM combined with Isolation Forest anomaly detection to identify synergistic risk vectors (like a slow SpO2 drop combined with heart rate elevation) that standard static threshold alarms miss.

### 4. The Edge IoT Firmware (`/iot_device`)
*(C++ / Arduino IDE)*
Contains the structural C++ code (`esp32_sensor_mock.ino`) mapped out for the ESP32 micro-controller. Showcases the interfacing with the MAX30102 pulse oximetry sensor and broadcasting the payload directly to the Node proxy.

## 🚀 Why This Matters
Traditional ICU and ward monitoring is dangerously reactive. We wait for a patient to threshold crash before sending a code. Project Aegis turns reactive medicine into predictive medicine, granting physicians the "golden hour" to act.
