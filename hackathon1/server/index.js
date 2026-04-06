const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const alertSystem = require('./alertSystem.js');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", // allow all for hackathon local dev
    methods: ["GET", "POST"]
  }
});

let clientsCount = 0;

// Init alert system async (non-blocking)
alertSystem.init().catch(console.error);

// Multi-patient ready, demo single 'default' patient
const DEFAULT_PATIENT_ID = 'default';

setInterval(async () => {
  // Simulate sensor slight drifts
  const state = alertSystem.patientStates[DEFAULT_PATIENT_ID] || { vitals: alertSystem.generateInitialVitals() };
  const newHr = Math.max(60, Math.min(130, Math.round(state.vitals.heartRate + (Math.random() * 6 - 3))));
  const newSp = Math.max(88, Math.min(100, state.vitals.spO2 + (Math.random() > 0.8 ? -1 : (state.vitals.spO2 < 98 ? 1 : 0))));
  const newTemp = Math.max(36, Math.min(40, (state.vitals.temp || 37.2) + (Math.random() * 0.4 - 0.2)));
  
  // "AI Pattern Analysis" mock algorithm
  let risk = 10;
  if (newHr > 100) risk += (newHr - 100) * 0.8;
  if (newSp < 95) risk += (95 - newSp) * 3;
  if (newHr > 110 && newSp < 92) risk += 30; // Synergistic risk indicator

  const vitals = {
    heartRate: newHr,
    spO2: newSp,
    temp: newTemp,
    bp: "120/80",
    riskScore: Math.min(99, Math.round(risk))
  };

  const updateData = alertSystem.updatePatientState(DEFAULT_PATIENT_ID, vitals, vitals.riskScore);

  // Broadcast enhanced data via WebSockets
  io.emit('alert_update', {
    timestamp: Date.now(),
    patientId: DEFAULT_PATIENT_ID,
    ...updateData
  });
}, 1500);

io.on('connection', (socket) => {
  clientsCount++;
  console.log(`[AI Cloud Node] New Aegis Dashboard Connected (ID: ${socket.id}). Active: ${clientsCount}`);

  // Send initial data for default patient
  const defaultPatient = alertSystem.patientStates['default'];
  if (defaultPatient) {
    socket.emit('initial_alert', {
      timestamp: Date.now(),
      patientId: 'default',
      vitals: defaultPatient.vitals,
      riskScore: defaultPatient.riskScore,
      alerts: {
        overall: defaultPatient.overallAlert,
        per_metric: defaultPatient.perAlerts
      }
    });
  }

  socket.on('disconnect', () => {
    clientsCount--;
    console.log(`[AI Cloud Node] Dashboard Disconnected. Active: ${clientsCount}`);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`🚀 Aegis AI Telemetry Engine w/ Multi-Level Alerts Online`);
  console.log(`📡 Streaming vitals + 🟢🟡🔴 alerts on port ${PORT}`);
  console.log(`📊 Config: hackathon1/server/alertConfig.json`);
  console.log(`========================================\n`);
});

