@echo off
echo Starting Doctor Bot Backend...
start cmd /k "cd doctorbot_backend && venv2\Scripts\python.exe -m uvicorn app.main:app --reload"

echo Starting Doctor Bot Frontend...
start cmd /k "cd frontend && ..\doctorbot_backend\venv2\Scripts\python.exe -m http.server 8080"

echo Doctor Bot is starting!
echo Backend: http://127.0.0.1:8000
echo Frontend: http://127.0.0.1:8080
