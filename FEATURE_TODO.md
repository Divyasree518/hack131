# Real-Time Patient Risk Prediction TODO

## [ ] 1. Server: Add per-patient simulation
- Edit hackathon1/server/index.js: Mock patients, per-ID vitals/risk, emit 'patient_vitals_update'

## [ ] 2. Frontend: Patients table live risk
- Edit hackathon1/dashboard/src/App.jsx: PatientsView live risk state/display

## [ ] 3. Dashboard: Patient selector + per-patient charts
- App.jsx: Selector dropdown, use selected patient data/charts

## [ ] 4. Improve notifications
- Meaningful toasts on add/edit/delete with risk/status

## [ ] 5. Restart services & test
- npm run dev dashboard, node server
- Verify: Live per-patient risks, select → dashboard updates, toasts on CRUD

Updated on complete.
