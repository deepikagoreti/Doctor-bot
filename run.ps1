Write-Host "Starting Doctor Bot Backend..."
Start-Process powershell.exe -ArgumentList "-NoExit -Command `"cd doctorbot_backend; & '.\venv2\Scripts\python.exe' -m uvicorn app.main:app --reload`""

Write-Host "Starting Doctor Bot Frontend..."
Start-Process powershell.exe -ArgumentList "-NoExit -Command `"cd frontend; & '..\doctorbot_backend\venv2\Scripts\python.exe' -m http.server 8080`""

Write-Host "Doctor Bot is starting!"
Write-Host "Backend: http://127.0.0.1:8000"
Write-Host "Frontend: http://127.0.0.1:8080"
