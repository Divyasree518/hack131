@echo off
echo ============================================================
echo   🚀 Starting Aegis AI-IoT Full Stack Platform
echo ============================================================

:: Start Backend Server
start "Aegis AI Backend" cmd /c "cd server && node index.js"

:: Start AI Simulation Core
start "Aegis AI Engine" cmd /c "python ai_core/predictive_model.py"

:: Start Frontend Dashboard
start "Aegis Command Center" cmd /c "cd dashboard && npm run dev -- --open"

echo.
echo [System] All components are launching in separate windows...
echo [System] Dashboard will open in your browser shortly.
echo ============================================================
pause
