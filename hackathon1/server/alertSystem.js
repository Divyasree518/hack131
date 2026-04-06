const fs = require('fs').promises;
const path = require('path');

const ALERT_CONFIG_PATH = path.join(__dirname, 'alertConfig.json');

let alertConfig = {};
let patientStates = {}; // {patientId: {vitals, consecutiveWarnings: 0, currentAlert: 'normal'}}

const generateInitialVitals = () => ({
  heartRate: 78,
  spO2: 98,
  temp: 37.2,
  bp: "120/80"
});

async function loadConfig() {
  try {
    const data = await fs.readFile(ALERT_CONFIG_PATH, 'utf8');
    alertConfig = JSON.parse(data);
    // console.log('[AlertSystem] Config loaded'); // silenced spam
  } catch (err) {
    console.error('[AlertSystem] Failed to load config:', err.message);
    // Fallback config
    alertConfig = {
      heartRate: { normal: [60,100], warning: [100,110], critical: [110,null], reasons: {}, actions: {} },
      spO2: { normal: [95,100], warning: [92,95], critical: [null,92], reasons: {}, actions: {} },
      temp: { normal: [36.1,37.8], warning: [37.8,38.5], critical: [38.5,null], reasons: {}, actions: {} },
      riskScore: { normal: [0,40], warning: [40,75], critical: [75,100], reasons: {}, actions: {} },
      escalation_threshold: 3
    };
  }
}

function getLevel(value, ranges) {
  // Handle null for unbounded
  const inRange = (v, r) => r[0] === null || r[1] === null ? 
    (r[0] === null ? v <= r[1] : v >= r[0]) :
    v >= r[0] && v <= r[1];

  if (inRange(value, ranges.normal)) return 'normal';
  if (inRange(value, ranges.warning)) return 'warning';
  return 'critical';
}

function classifyMetric(metric, value) {
  const cfg = alertConfig[metric];
  if (!cfg) return { status: 'normal', reason: 'Metric not configured', recommended_action: 'Monitor' };

  const level = getLevel(value, {
    normal: cfg.normal,
    warning: cfg.warning,
    critical: cfg.critical
  });

  return {
    status: level,
    value,
    reason: cfg.reasons[level] || `Metric ${metric} at ${level} level`,
    recommended_action: cfg.actions[level] || `Take ${level} action`
  };
}

function getOverallAlert(perMetrics, riskScore) {
  const riskAlert = classifyMetric('riskScore', riskScore);
  const maxLevel = ['normal', 'warning', 'critical'].reduce((max, level) => 
    perMetrics.some(m => m.status === level) || riskAlert.status === level ? level : max, 'normal'
  );
  return {
    status: maxLevel,
    reason: `${maxLevel === 'critical' ? 'Critical metrics detected' : maxLevel === 'warning' ? 'Warning thresholds breached' : 'All normal'}. Risk: ${riskAlert.reason}`,
    recommended_action: riskAlert.recommended_action
  };
}

function updatePatientState(patientId, vitals, riskScore) {
  if (!patientStates[patientId]) {
    patientStates[patientId] = { vitals: generateInitialVitals(), consecutiveWarnings: 0, currentAlert: 'normal' };
  }

  const state = patientStates[patientId];
  state.vitals = vitals;
  state.riskScore = riskScore;

  // Classify metrics
  const perAlerts = {
    heartRate: classifyMetric('heartRate', vitals.heartRate),
    spO2: classifyMetric('spO2', vitals.spO2),
    temp: classifyMetric('temp', vitals.temp)
  };

  const overall = getOverallAlert(Object.values(perAlerts), riskScore);

  const prevAlert = state.currentAlert;
  state.currentAlert = overall.status;
  state.perAlerts = perAlerts;
  state.overallAlert = overall;

  // Escalation logic
  if (overall.status === 'warning') {
    state.consecutiveWarnings++;
    if (state.consecutiveWarnings >= alertConfig.escalation_threshold) {
      state.overallAlert.status = 'critical';
      state.overallAlert.reason += ` (Escalated after ${state.consecutiveWarnings} consecutive warnings)`;
      state.consecutiveWarnings = 0; // Reset after escalation
    }
  } else {
    state.consecutiveWarnings = 0;
  }

  return {
    vitals,
    riskScore,
    alerts: {
      overall: state.overallAlert,
      per_metric: perAlerts
    },
    escalated: overall.status === 'critical' && prevAlert !== 'critical',
    consecutive_warnings: state.consecutiveWarnings
  };
}

async function init() {
  await loadConfig();
  // Reload config every 30s for dynamic updates
  setInterval(loadConfig, 30000);
}

module.exports = { init, updatePatientState, patientStates, generateInitialVitals };

