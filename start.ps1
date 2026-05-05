# VisionQuery — Start both backend and frontend
# Run: .\start.ps1 from the VisionQuery directory

$root = $PSScriptRoot

Write-Host "Starting VisionQuery..." -ForegroundColor Cyan

# Start backend
$backendPython = "c:\users\ranvir\miniconda3\envs\ai-gpu\python.exe"
Write-Host "Starting backend at http://localhost:8000 ..." -ForegroundColor Yellow
Start-Process -FilePath $backendPython `
    -ArgumentList "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000" `
    -WorkingDirectory "$root\backend" `
    -WindowStyle Normal

Start-Sleep -Seconds 3

# Start frontend (production build must exist — run: cd frontend && npm run build first)
Write-Host "Starting frontend at http://localhost:3000 ..." -ForegroundColor Yellow
Start-Process -FilePath "node.exe" `
    -ArgumentList "C:\Program Files\nodejs\node_modules\npm\bin\npm-cli.js", "start" `
    -WorkingDirectory "$root\frontend" `
    -WindowStyle Normal

Write-Host ""
Write-Host "Both services are starting." -ForegroundColor Green
Write-Host "Backend:  http://localhost:8000/docs" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "Note: The model loads on first request (~30s on GPU, ~2min on CPU)." -ForegroundColor Gray
