#!/usr/bin/env powershell

# Product Discovery Application Startup Script

Write-Host ""
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host " 🛍️  Product Discovery with AI Assist" -ForegroundColor Cyan  
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Check if OPENAI_API_KEY is set
if ([string]::IsNullOrEmpty($env:OPENAI_API_KEY)) {
    Write-Host ""
    Write-Host "⚠️  WARNING: OPENAI_API_KEY environment variable is not set!" -ForegroundColor Yellow
    Write-Host "Please set it before running the backend:" -ForegroundColor Yellow
    Write-Host "  `$env:OPENAI_API_KEY = 'sk-proj-your-actual-key-here'" -ForegroundColor Yellow
    Write-Host ""
}

# Start Backend
Write-Host ""
Write-Host "🚀 Starting Backend Server on http://localhost:5000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm start"

# Wait for backend to start
Start-Sleep -Seconds 3

# Start Frontend
Write-Host "🚀 Starting Frontend on http://localhost:3000..." -ForegroundColor Green
Write-Host "(This may take a minute to compile React)" -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm start"

Write-Host ""
Write-Host "✅ Both servers are starting!" -ForegroundColor Green
Write-Host "   Backend:  http://localhost:5000" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "📚 For more information, see README.md" -ForegroundColor Yellow
Write-Host ""

Read-Host "Press Enter to continue"
