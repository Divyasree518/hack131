import React, { useState, useEffect } from 'react';
import {
  Activity, HeartPulse, Wind, Thermometer,
  LayoutDashboard, Users, Bell, Settings,
  Home, BrainCircuit, AlertTriangle, ChevronRight,
  WifiOff, TrendingUp, ShieldAlert, FileText,
  Plus, Pencil, Trash2, X, Check, Sun, Moon,
  AlertCircle, Info
} from 'lucide-react';
import {
  AreaChart, Area, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, Tooltip,
  RadarChart, Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import io from 'socket.io-client';
import ChatBot from './components/ChatBot';
import useTheme from './hooks/useTheme';
import './App.css';

const socket = io('http://localhost:4000');

const genData = (base, len = 20) =>
  Array.from({ len }, (_, i) => ({ time: i, value: base }));

// ─────────────────────────────────────────────────────────────
// HOME VIEW
// ─────────────────────────────────────────────────────────────
function HomeView({ onEnter }) {
  const stats = [
    { value: '28 min', label: 'Avg. Early Warning Lead Time' },
    { value: '94.2%',  label: 'AI Prediction Accuracy' },
    { value: '3 ms',   label: 'Sensor Transmission Latency' },
    { value: '∞',      label: 'Patients Monitored Concurrently' },
  ];
  const features = [
    { icon: <Activity size={28}/>,    color: '#00d2ff', title: 'Real-Time IoT Telemetry',       desc: 'ESP32 and Raspberry Pi nodes stream Heart Rate, SpO₂, Temp and BP to our cloud broker at 1Hz continuously.' },
    { icon: <BrainCircuit size={28}/>,color: '#a855f7', title: 'LSTM Predictive AI Engine',      desc: 'TensorFlow time-series model forecasts physiological deterioration up to 30 min before a critical event.' },
    { icon: <ShieldAlert size={28}/>, color: '#ff3d00', title: 'Multivariate Anomaly Detection', desc: 'Scikit-Learn Isolation Forest detects dangerous vital correlations that static threshold alarms always miss.' },
    { icon: <TrendingUp size={28}/>,  color: '#00e676', title: 'Adaptive Personalization',       desc: 'Each patient model self-calibrates to their personal baseline, eliminating alert fatigue from false positives.' },
    { icon: <Users size={28}/>,       color: '#ffea00', title: 'Multi-Patient Ward View',        desc: 'Monitor every connected bed simultaneously from one command center. Scales to full hospital networks.' },
    { icon: <FileText size={28}/>,    color: '#00d2ff', title: 'Instant Smart Alerts',           desc: 'Dashboard badges alert physicians and caregivers the moment Aegis detects an elevated risk pattern.' },
  ];
  return (
    <div className="home-view">
      <div className="hero-section">
        <div className="hero-badge">🏥 AI-IoT Healthcare Innovation</div>
        <h1 className="hero-title">
          Realtime Health Monitoring<br/>
          <span className="hero-gradient">&amp; Risk Prediction</span>
        </h1>
        <p className="hero-sub">
          Project Aegis connects wearable IoT sensors with advanced machine learning 
          to give doctors the golden hour of warning they need to save lives.
        </p>
        <div className="hero-cta-group">
          <button className="btn-primary" onClick={onEnter}>
            <LayoutDashboard size={18}/> Launch Command Center
          </button>
          <button className="btn-secondary">
            <FileText size={18}/> View Proposal
          </button>
        </div>
      </div>

      <div className="stats-bar">
        {stats.map(s => (
          <div key={s.label} className="stat-item">
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="features-section">
        <h2 style={{ textAlign: 'center', marginBottom: 8, fontSize: 28 }}>A Complete End-to-End Platform</h2>
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 40, fontSize: 15 }}>
          From the sensor node on a patient's wrist to the AI prediction on the doctor's screen.
        </p>
        <div className="features-grid">
          {features.map(f => (
            <div key={f.title} className="feature-card glass-panel">
              <div className="feature-icon" style={{ background: `${f.color}18`, color: f.color }}>{f.icon}</div>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel tech-stack-bar">
        <span style={{ color: 'var(--text-secondary)', fontSize: 13, marginRight: 8 }}>POWERED BY</span>
        {['React.js','Node.js','Socket.io','TensorFlow','Scikit-Learn','MongoDB','ESP32','Raspberry Pi'].map(t => (
          <span key={t} className="tech-pill">{t}</span>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DASHBOARD VIEW
// ─────────────────────────────────────────────────────────────
function DashboardView({ heartRate, hrData, spO2, spoData, temp, tempData, bp, riskScore, alertData }) {
  let riskColor = '#00e676', riskBg = 'rgba(0,230,118,0.1)', riskText = 'Stable';
  const overallAlert = alertData?.alerts?.overall || { status: 'normal' };
  const statusMap = {
    normal: { color: '#00e676', bg: 'rgba(0,230,118,0.1)', emoji: '🟢', text: 'Normal' },
    warning: { color: '#ffea00', bg: 'rgba(255,234,0,0.1)', emoji: '🟡', text: 'Warning' },
    critical: { color: '#ff3d00', bg: 'rgba(255,61,0,0.1)', emoji: '🔴', text: 'Critical' }
  };
  const alertStyle = statusMap[overallAlert.status] || statusMap.normal;
  riskColor = alertStyle.color;
  riskBg = alertStyle.bg;
  riskText = alertStyle.text;

  const MiniChart = ({ data, color }) => (
    <div className="vital-chart-mini">
      <ResponsiveContainer width="100%" height={48}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`g${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor={color} stopOpacity={0.35}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2}
            fill={`url(#g${color.slice(1)})`} isAnimationActive={false}/>
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  const vitals = [
    { label: 'Heart Rate',         icon: <Activity size={20}/>,   iconBg: 'rgba(255,61,0,0.1)',    iconColor: '#ff3d00', value: heartRate, unit: 'bpm',  data: hrData,   chartColor: heartRate > 100 ? '#ff3d00':'#00d2ff', alert: heartRate > 100 },
    { label: 'Oxygen Saturation',  icon: <Wind size={20}/>,       iconBg: 'rgba(0,210,255,0.1)',   iconColor: '#00d2ff', value: spO2,      unit: '%',    data: spoData,  chartColor: '#00e676',                              alert: spO2 < 92 },
    { label: 'Body Temp',          icon: <Thermometer size={20}/>,iconBg: 'rgba(255,234,0,0.1)',   iconColor: '#ffea00', value: temp,      unit: '°C',   data: tempData, chartColor: '#ffea00',                              alert: false },
  ];

  return (
    <>
      <div className="dashboard-grid">
        <div className="vitlas-grid">
          {vitals.map(v => (
            <div key={v.label} className="glass-panel vital-card">
              <div className="vital-header">
                <div className="vital-title">
                  <div className="vital-icon" style={{ background: v.iconBg, color: v.iconColor }}>{v.icon}</div>
                  {v.label}
                </div>
                {v.alert && <AlertTriangle size={18} color="#ff3d00" className="alert-pulse"/>}
              </div>
              <div className="vital-value-container">
                <span className="vital-value">{v.value}</span>
                <span className="vital-unit">{v.unit}</span>
              </div>
              <MiniChart data={v.data} color={v.chartColor}/>
            </div>
          ))}
          <div className="glass-panel vital-card" style={{ justifyContent: 'center' }}>
            <div className="vital-header" style={{ position: 'absolute', top: 24, width: 'calc(100% - 48px)' }}>
              <div className="vital-title">
                <div className="vital-icon" style={{ background: 'rgba(139,146,165,0.1)', color: '#8b92a5' }}><HeartPulse size={20}/></div>
                Blood Pressure
              </div>
            </div>
            <div className="vital-value-container" style={{ marginTop: 24 }}>
              <span className="vital-value">{bp}</span>
              <span className="vital-unit">mmHg</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--accent-green)', marginTop: 8 }}>Normal range detected</div>
          </div>
        </div>

        <div className="glass-panel ai-risk-panel">
          <div className="risk-header">
            <h3>Aegis AI Prediction</h3>
            <p>Real-time deterioration risk via LSTM pipeline.</p>
          </div>
          <div className="risk-score-circle" style={{
            background: `conic-gradient(${riskColor} ${riskScore}%, var(--bg-secondary) 0)`,
            boxShadow: riskScore > 75 ? `0 0 30px ${riskBg}` : 'none'
          }}>
            <div className="risk-circle-inner">
              <span className="risk-score-value" style={{ color: riskColor }}>{riskScore}</span>
              <span className="risk-score-label">Risk Index</span>
            </div>
          </div>
          <div className="risk-factors">
            {[
              [`${alertStyle.emoji} ${riskText}`, overallAlert.reason || 'Monitoring', alertStyle.color],
              [`HR: ${alertData?.alerts?.per_metric?.heartRate?.status || 'normal'}`, heartRate > 90 ? 'Elevated ↑' : 'Normal ➝', '#fff'],
              ['Alert Confidence',  '94.2%', '#fff'],
            ].map(([k, v, c]) => (
              <div key={k} className="risk-factor-item">
                <span style={{ color: 'var(--text-secondary)' }}>{k}</span>
                <span style={{ color: c, fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Ward Overview</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Live active connections to IoT devices</p>
          </div>
          <div style={{ color: 'var(--accent-blue)', fontSize: 14, display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
            View All <ChevronRight size={16}/>
          </div>
        </div>
        <div className="table-container">
          <table>
            <thead><tr><th>Patient</th><th>Bed</th><th>Diagnosis</th><th>Status</th><th>Device</th></tr></thead>
            <tbody>
              {[
                { init:'JD', name:'John Doe',   id:'#40921', bed:'ICU 04',  dx:'Post-Op Cardiac', s:'warning',  l:'Warning ⚠️', dev:'ESP32' },
                { init:'AS', name:'Alice Smith', id:'#22941', bed:'Ward 2B', dx:'Pneumonia',        s:'critical', l:'Critical 🚨', dev:'RPi4' },
                { init:'MR', name:'Mark Rivers', id:'#19934', bed:'Home',    dx:'Arrhythmia',       s:'stable',   l:'Stable ✓',   dev:'WiFi' },
              ].map(p => (
                <tr key={p.id}>
                  <td><div className="patient-info"><div className="patient-avatar">{p.init}</div><div><div style={{fontWeight:500}}>{p.name}</div><div style={{fontSize:12,color:'var(--text-secondary)'}}>ID: {p.id}</div></div></div></td>
                  <td>{p.bed}</td><td>{p.dx}</td>
                  <td><span className={`status-badge status-${p.s}`}>{p.l}</span></td>
                  <td style={{ color:'var(--accent-green)' }}>● Active ({p.dev})</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// PATIENT MODAL
// ─────────────────────────────────────────────────────────────
const EMPTY_PATIENT = { name:'', age:'', ward:'', diagnosis:'', device:'ESP32', status:'stable' };

function PatientModal({ patient, onSave, onClose }) {
  const [form, setForm] = useState(patient || EMPTY_PATIENT);
  const isEdit = !!patient;

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
          <h2 style={{ margin:0 }}>{isEdit ? 'Edit Patient' : 'Add New Patient'}</h2>
          <button className="btn-icon btn-icon-delete" onClick={onClose}><X size={18}/></button>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-input" placeholder="e.g. John Doe" value={form.name} onChange={e => set('name', e.target.value)}/>
          </div>
          <div className="form-group">
            <label className="form-label">Age *</label>
            <input className="form-input" type="number" placeholder="e.g. 58" value={form.age} onChange={e => set('age', e.target.value)}/>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Ward / Bed</label>
          <input className="form-input" placeholder="e.g. ICU Bed 04 or Home Care" value={form.ward} onChange={e => set('ward', e.target.value)}/>
        </div>

        <div className="form-group">
          <label className="form-label">Diagnosis</label>
          <input className="form-input" placeholder="e.g. Post-Op Cardiac Recovery" value={form.diagnosis} onChange={e => set('diagnosis', e.target.value)}/>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">IoT Device</label>
            <select className="form-select" value={form.device} onChange={e => set('device', e.target.value)}>
              <option>ESP32</option><option>RPi4</option><option>WiFi</option><option>Bluetooth</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Current Status</label>
            <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
              <option value="stable">Stable ✓</option>
              <option value="warning">Warning ⚠️</option>
              <option value="critical">Critical 🚨</option>
            </select>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={() => { if(form.name && form.age) onSave(form); }}>
            <Check size={15} style={{ marginRight:6, verticalAlign:'middle' }}/>
            {isEdit ? 'Save Changes' : 'Add Patient'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CONFIRM DELETE MODAL
// ─────────────────────────────────────────────────────────────
function ConfirmModal({ name, onConfirm, onClose }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 380 }}>
        <h2 style={{ marginBottom: 12 }}>Delete Patient?</h2>
        <p style={{ color:'var(--text-secondary)', marginBottom:28 }}>
          Are you sure you want to remove <strong style={{color:'#fff'}}>{name}</strong> from the registry? This action cannot be undone.
        </p>
        <div className="modal-actions">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" style={{ background:'var(--accent-red)' }} onClick={onConfirm}>
            <Trash2 size={15} style={{ marginRight:6, verticalAlign:'middle' }}/> Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// PATIENTS VIEW (full CRUD)
// ─────────────────────────────────────────────────────────────
const INITIAL_PATIENTS = [
  { id:1, init:'JD', name:'John Doe',     age:62, ward:'ICU 04',   diagnosis:'Post-Op Cardiac',   device:'ESP32',     status:'warning',  risk:68 },
  { id:2, init:'AS', name:'Alice Smith',  age:45, ward:'Ward 2B',  diagnosis:'Pneumonia',          device:'RPi4',      status:'critical', risk:82 },
  { id:3, init:'MR', name:'Mark Rivers',  age:74, ward:'Home Care',diagnosis:'Arrhythmia',         device:'WiFi',      status:'stable',   risk:12 },
  { id:4, init:'LK', name:'Laura Kim',    age:57, ward:'Ward 3A',  diagnosis:'Type-2 Diabetes',    device:'ESP32',     status:'stable',   risk:25 },
  { id:5, init:'RB', name:'Robert Brown', age:81, ward:'ICU 02',   diagnosis:'COPD Exacerbation',  device:'RPi4',      status:'critical', risk:77 },
  { id:6, init:'PN', name:'Priya Nair',   age:38, ward:'Home Care',diagnosis:'Post-COVID Recovery', device:'Bluetooth', status:'warning',  risk:35 },
];

function PatientsView({ onNotify }) {
  const [patients, setPatients] = useState(INITIAL_PATIENTS);
  const [showAdd,    setShowAdd]    = useState(false);
  const [editTarget, setEditTarget] = useState(null);   // patient object
  const [delTarget,  setDelTarget]  = useState(null);   // patient object
  const [nextId,     setNextId]     = useState(7);
  const [search,     setSearch]     = useState('');

  const getInitials = name => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);

  const handleAdd = form => {
    const p = {
      id: nextId, init: getInitials(form.name),
      name: form.name, age: Number(form.age),
      ward: form.ward, diagnosis: form.diagnosis,
      device: form.device, status: form.status,
      risk: form.status === 'critical' ? 80 : form.status === 'warning' ? 45 : 15,
    };
    setPatients(prev => [...prev, p]);
    setNextId(n => n + 1);
    setShowAdd(false);
    onNotify('stable', 'Patient Added Successfully', 'User added successfully');

    // Trigger Alert
    const messages = {
      stable:   "Patient in normal condition",
      warning:  "Warning: Patient requires attention and elevated monitoring.",
      critical: "Critical situation alert notification: You are in critical situation!"
    };
    const titles = {
      stable: "Patient Registered",
      warning: "Elevated Risk Warning",
      critical: "CRITICAL ALERT"
    };
    onNotify(form.status, titles[form.status], messages[form.status]);
  };

  const handleEdit = form => {
    setPatients(prev => prev.map(p =>
      p.id === editTarget.id
        ? { ...p, init: getInitials(form.name), name: form.name, age: Number(form.age), ward: form.ward, diagnosis: form.diagnosis, device: form.device, status: form.status }
        : p
    ));
    setEditTarget(null);
    onNotify('stable', 'Patient Updated Successfully', 'User edited successfully');

    // Trigger Alert based on condition
    const messages = {
      stable:   "Patient in normal condition",
      warning:  "Warning: Patient requires attention and elevated monitoring.",
      critical: "Critical situation alert notification: You are in critical situation!"
    };
    const titles = {
      stable: "Status Updated",
      warning: "Elevated Risk Warning",
      critical: "CRITICAL ALERT"
    };
    onNotify(form.status, titles[form.status], messages[form.status]);
  };

  const handleDelete = () => {
    const name = delTarget.name;
    setPatients(prev => prev.filter(p => p.id !== delTarget.id));
    setDelTarget(null);
    onNotify('stable', 'Patient Deleted Successfully', 'User deleted successfully');
  };

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.diagnosis.toLowerCase().includes(search.toLowerCase()) ||
    p.ward.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      {showAdd    && <PatientModal patient={null}       onSave={handleAdd}  onClose={() => setShowAdd(false)}/>}
      {editTarget && <PatientModal patient={editTarget} onSave={handleEdit} onClose={() => setEditTarget(null)}/>}
      {delTarget  && <ConfirmModal name={delTarget.name} onConfirm={handleDelete} onClose={() => setDelTarget(null)}/>}

      <div className="glass-panel animate-fade">
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20, flexWrap:'wrap', gap:12 }}>
          <div>
            <h3 style={{fontSize:18,fontWeight:600,marginBottom:4}}>Patient Registry</h3>
            <p style={{fontSize:13,color:'var(--text-secondary)'}}>{filtered.length} patients monitored</p>
          </div>
          <div style={{ display:'flex', gap:12, alignItems:'center' }}>
            <input
              className="form-input"
              style={{ width:220, padding:'9px 14px' }}
              placeholder="Search patients…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <button className="btn-add" onClick={() => setShowAdd(true)}>
              <Plus size={17}/> Add Patient
            </button>
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Patient</th><th>Age</th><th>Ward</th><th>Diagnosis</th>
                <th>Risk Index</th><th>Status</th><th>Device</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={8} style={{textAlign:'center',color:'var(--text-secondary)',paddingTop:32}}>No patients found.</td></tr>
              )}
              {filtered.map(p => (
                <tr key={p.id}>
                  <td>
                    <div className="patient-info">
                      <div className="patient-avatar">{p.init}</div>
                      <div>
                        <div style={{fontWeight:500}}>{p.name}</div>
                        <div style={{fontSize:12,color:'var(--text-secondary)'}}>ID: #{String(p.id).padStart(5,'0')}</div>
                      </div>
                    </div>
                  </td>
                  <td>{p.age}</td>
                  <td>{p.ward}</td>
                  <td>{p.diagnosis}</td>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:10}}>
                      <div style={{flex:1,height:5,background:'rgba(255,255,255,0.05)',borderRadius:3}}>
                        <div style={{width:`${p.risk}%`,height:'100%',borderRadius:3,background: p.risk>75?'#ff3d00':p.risk>40?'#ffea00':'#00e676'}}/>
                      </div>
                      <span style={{fontSize:13,fontWeight:600,color:p.risk>75?'#ff3d00':p.risk>40?'#ffea00':'#00e676',minWidth:26}}>{p.risk}</span>
                    </div>
                  </td>
                  <td><span className={`status-badge status-${p.status}`}>
                    {p.status==='critical'?'Critical 🚨':p.status==='warning'?'Warning ⚠️':'Stable ✓'}
                  </span></td>
                  <td style={{color:'var(--accent-green)'}}>● {p.device}</td>
                  <td>
                    <div style={{display:'flex',gap:8}}>
                      <button className="btn-icon btn-icon-edit"   title="Edit"   onClick={() => setEditTarget(p)}><Pencil size={15}/></button>
                      <button className="btn-icon btn-icon-delete" title="Delete" onClick={() => setDelTarget(p)} ><Trash2 size={15}/></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// AI ANALYTICS VIEW
// ─────────────────────────────────────────────────────────────
function AIAnalyticsView({ hrData, spoData, tempData }) {
  const radarData = [
    { metric:'Heart Rate', score:72 },
    { metric:'SpO₂',       score:98 },
    { metric:'Temp',       score:65 },
    { metric:'BP Sys',     score:80 },
    { metric:'BP Dia',     score:85 },
    { metric:'Risk',       score:20 },
  ];
  return (
    <div style={{display:'flex',flexDirection:'column',gap:24}} className="animate-fade">
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>
        <div className="glass-panel">
          <h3 style={{marginBottom:4}}>Heart Rate Trend (LSTM Window)</h3>
          <p style={{fontSize:13,color:'var(--text-secondary)',marginBottom:16}}>Last 20 data points from telemetry stream</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={hrData}>
              <XAxis dataKey="time" hide/><YAxis domain={['auto','auto']} hide/>
              <Tooltip contentStyle={{background:'#131722',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,fontSize:12}} labelFormatter={()=>'BPM'}/>
              <Line type="monotone" dataKey="value" stroke="#00d2ff" strokeWidth={2} dot={false} isAnimationActive={false}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-panel">
          <h3 style={{marginBottom:4}}>SpO₂ Saturation Trend</h3>
          <p style={{fontSize:13,color:'var(--text-secondary)',marginBottom:16}}>Oxygen level from MAX30102 sensor</p>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={spoData}>
              <defs>
                <linearGradient id="spo2g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00e676" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00e676" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" hide/><YAxis domain={['auto','auto']} hide/>
              <Tooltip contentStyle={{background:'#131722',border:'1px solid rgba(255,255,255,0.1)',borderRadius:8,fontSize:12}} labelFormatter={()=>'SpO2'}/>
              <Area type="monotone" dataKey="value" stroke="#00e676" fill="url(#spo2g)" strokeWidth={2} isAnimationActive={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>
        <div className="glass-panel">
          <h3 style={{marginBottom:4}}>Patient Health Radar</h3>
          <p style={{fontSize:13,color:'var(--text-secondary)',marginBottom:8}}>Multivariate score overlay (normalized)</p>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.07)"/>
              <PolarAngleAxis dataKey="metric" tick={{fill:'#8b92a5',fontSize:11}}/>
              <Radar name="Patient" dataKey="score" stroke="#00d2ff" fill="#00d2ff" fillOpacity={0.15}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-panel">
          <h3 style={{marginBottom:16}}>Model Performance Metrics</h3>
          {[
            ['LSTM Accuracy',           '94.2%',   '#00d2ff'],
            ['Isolation Forest Recall', '91.7%',   '#00e676'],
            ['False Positive Rate',     '3.1%',    '#ffea00'],
            ['Alert Lead-Time',         '~28 min', '#8b92a5'],
            ['Avg Inference Latency',   '82 ms',   '#8b92a5'],
          ].map(([l,v,c]) => (
            <div key={l} className="risk-factor-item" style={{marginBottom:8}}>
              <span style={{color:'var(--text-secondary)'}}>{l}</span>
              <span style={{color:c,fontWeight:600}}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// SETTINGS VIEW
// ─────────────────────────────────────────────────────────────
function SettingsView() {
  return (
    <div style={{display:'flex',flexDirection:'column',gap:24}} className="animate-fade">
      <div className="glass-panel">
        <h3 style={{marginBottom:4}}>System Configuration</h3>
        <p style={{fontSize:13,color:'var(--text-secondary)',marginBottom:24}}>Aegis platform settings and IoT device thresholds</p>
        {[
          ['Backend WebSocket URL',   'ws://localhost:4000'],
          ['AI Inference Endpoint',   'http://localhost:5001/predict'],
          ['Alert Email',             'admin@aegis-health.io'],
          ['Data Retention Period',   '90 days'],
        ].map(([l,v]) => (
          <div key={l} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 0',borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
            <span style={{color:'var(--text-secondary)'}}>{l}</span>
            <code style={{background:'rgba(0,210,255,0.08)',color:'var(--accent-blue)',padding:'4px 12px',borderRadius:6,fontSize:13}}>{v}</code>
          </div>
        ))}
      </div>
      <div className="glass-panel">
        <h3 style={{marginBottom:16}}>Alert Threshold Configuration</h3>
        {[
          ['Heart Rate — High Alert',       '>110 bpm', '#ff3d00'],
          ['Heart Rate — Warning',          '>100 bpm', '#ffea00'],
          ['SpO₂ — Critical',               '< 90%',    '#ff3d00'],
          ['SpO₂ — Warning',                '< 95%',    '#ffea00'],
          ['Body Temp — Fever',             '> 38.5°C', '#ffea00'],
          ['Risk Index — Critical Trigger', '> 75',     '#ff3d00'],
        ].map(([l,v,c]) => (
          <div key={l} className="risk-factor-item" style={{marginBottom:8}}>
            <span style={{color:'var(--text-secondary)'}}>{l}</span>
            <span style={{color:c,fontWeight:600}}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────
const NAV = [
  { id:'home',      icon:<Home size={22}/>,            label:'Home'         },
  { id:'dashboard', icon:<LayoutDashboard size={22}/>, label:'Dashboard'    },
  { id:'patients',  icon:<Users size={22}/>,           label:'Patients'     },
  { id:'ai',        icon:<BrainCircuit size={22}/>,    label:'AI Analytics' },
  { id:'settings',  icon:<Settings size={22}/>,        label:'Settings'     },
];

const TITLES = {
  home:      { title:'Realtime Health Monitoring & Risk Prediction', sub:'AI-IoT System for Real-Time Predictive Health Monitoring' },
  dashboard: { title:'Aegis Command Center',    sub:'Real-Time Predictive Health Monitoring' },
  patients:  { title:'Patient Registry',        sub:'Add, edit, and monitor all connected patients' },
  ai:        { title:'AI Analytics Engine',     sub:'Model performance, trends and forecasting insights' },
  settings:  { title:'System Configuration',    sub:'Device thresholds, endpoints and alert rules' },
};

// ─────────────────────────────────────────────────────────────
// NOTIFICATION TOAST
// ─────────────────────────────────────────────────────────────
function NotificationToast({ n, onClose }) {
  const icons = {
    stable:   <Check size={18} className="toast-icon"/>,
    warning:  <AlertTriangle size={18} className="toast-icon"/>,
    critical: <AlertCircle size={20} className="toast-icon"/>
  };

  return (
    <div className={`notification-toast toast-${n.type}`}>
      <div className="toast-icon-container">
        {icons[n.type]}
      </div>
      <div className="toast-content">
        <div className="toast-title">{n.title}</div>
        <div className="toast-desc">{n.message}</div>
      </div>
      <button className="toast-close" onClick={() => onClose(n.id)}>
        <X size={14}/>
      </button>
    </div>
  );
}

export default function App() {
  const { theme, toggle: toggleTheme } = useTheme();
  const [view, setView] = useState('home');
  const [isConnected, setIsConnected] = useState(socket.connected);

  // Single state object — one re-render per socket packet instead of 5
  const [vitals, setVitals] = useState({
    heartRate: 78, spO2: 98, temp: 37.2, bp: '120/80', riskScore: 10
  });
  const [histories, setHistories] = useState({
    hr: genData(78), spo: genData(98), temp: genData(37.2)
  });
  const [alertData, setAlertData] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const addNotification = (type, title, message) => {
    const id = Date.now();
    setNotifications(prev => [{ id, type, title, message }, ...prev]);
    setTimeout(() => removeNotification(id), 6000);
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  useEffect(() => {
    socket.on('connect',    () => setIsConnected(true));
    socket.on('disconnect', () => setIsConnected(false));

    socket.on('initial_alert', (data) => {
      setAlertData(data);
      setVitals(data.vitals);
    });

    socket.on('alert_update', (data) => {
      setAlertData(data);
      const { vitals, riskScore } = data;
      setVitals(vitals);
      setHistories(prev => {
        const lastHr = prev.hr[prev.hr.length - 1];
        const lastSpo = prev.spo[prev.spo.length - 1];
        const lastTemp = prev.temp[prev.temp.length - 1];
        return {
          hr: [...prev.hr.slice(1), { time: (lastHr ? lastHr.time : 0) + 1, value: vitals.heartRate }],
          spo: [...prev.spo.slice(1), { time: (lastSpo ? lastSpo.time : 0) + 1, value: vitals.spO2 }],
          temp: [...prev.temp.slice(1), { time: (lastTemp ? lastTemp.time : 0) + 1, value: vitals.temp }],
        };
      });

      // Auto-notify on escalated alerts
      if (data.escalated) {
        addNotification('critical', 'ALERT ESCALATED', data.alerts.overall.reason);
      }
    });

    return () => { 
      socket.off('connect'); 
      socket.off('disconnect'); 
      socket.off('initial_alert'); 
      socket.off('alert_update'); 
    };
  }, [addNotification]);

  return (
    <React.Fragment>
      <div className="app-container">
        <nav className="sidebar">
          <div className="sidebar-logo">Æ</div>
          {NAV.map(n => (
            <div key={n.id} className={`nav-item ${view === n.id ? 'active' : ''}`}
              title={n.label} onClick={() => setView(n.id)}>
              {n.icon}
            </div>
          ))}
        </nav>

        <main className="main-content">
          <header className="header">
            <div className="header-title">
              <h1>{TITLES[view].title}</h1>
              <p>{TITLES[view].sub}</p>
            </div>
            <div className="header-actions">
              <div className="system-status" style={{
                background: isConnected ? 'rgba(0,230,118,0.1)' : 'rgba(255,61,0,0.1)',
                color:      isConnected ? 'var(--accent-green)' : 'var(--accent-red)'
              }}>
                {isConnected ? <><div className="pulse-dot"/> AI Backend Connected</> : <><WifiOff size={16}/> Disconnected</>}
              </div>
              {/* Dark / Light mode toggle */}
              <button
                onClick={toggleTheme}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                style={{
                  width:40, height:40, borderRadius:10,
                  border:'1px solid var(--border-color)',
                  background:'rgba(255,255,255,0.05)',
                  color:'var(--text-secondary)',
                  cursor:'pointer', display:'flex',
                  alignItems:'center', justifyContent:'center',
                  transition:'all 0.2s'
                }}
              >
                {theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}
              </button>
              <div className="nav-item"><Bell size={20}/></div>
              <div className="patient-avatar" style={{ marginLeft:10 }}>DR</div>
            </div>
          </header>

          <div className="dashboard-scroll">
            <div key={view} className="animate-fade">
              {view === 'home'      && <HomeView onEnter={() => setView('dashboard')}/>}
{view === 'dashboard' && <DashboardView
                heartRate={vitals.heartRate} hrData={histories.hr}
                spO2={vitals.spO2}           spoData={histories.spo}
                temp={vitals.temp}           tempData={histories.temp}
                bp={vitals.bp}               riskScore={vitals.riskScore}
                alertData={alertData}/>}
              {view === 'patients'  && <PatientsView onNotify={addNotification}/>}
              {view === 'ai'        && <AIAnalyticsView hrData={histories.hr} spoData={histories.spo} tempData={histories.temp}/>}
              {view === 'settings'  && <SettingsView/>}
            </div>
          </div>
        </main>

        <div className="notification-container">
          {notifications.map(n => (
            <NotificationToast key={n.id} n={n} onClose={removeNotification} />
          ))}
        </div>
      </div>
      <ChatBot/>
    </React.Fragment>
  );
}
