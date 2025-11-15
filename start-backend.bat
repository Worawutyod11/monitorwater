@echo off
echo 🚀 Starting Backend Server...
echo.

REM ปิด process ที่ใช้ port 3000 ถ้ามี
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do (
    taskkill /F /PID %%a >nul 2>&1
)

cd backend
node dist\main.js
