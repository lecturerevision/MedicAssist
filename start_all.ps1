# start_all.ps1
# This script starts the frontend, backend, and ai-service locally in parallel.

Write-Host "Starting MedicAssist Local Services..." -ForegroundColor Cyan

# Start Backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm install; npm start" -WindowStyle Normal

# Start AI Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd ai-service; ..\.venv\Scripts\activate; pip install -r requirements.txt; python app.py" -WindowStyle Normal

# Start Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm install; npm run dev" -WindowStyle Normal

Write-Host "All services are starting up in new windows." -ForegroundColor Green
Write-Host "- Frontend: http://localhost:5173"
Write-Host "- Backend: http://localhost:5000"
Write-Host "- AI Service: http://localhost:8000"
