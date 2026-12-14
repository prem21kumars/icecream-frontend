@echo off
title Launch Mountain Enterprises BMS
echo ====================================================================
echo   Starting Mountain Enterprises BMS (icecream)
echo ====================================================================
echo.
echo [1/2] Starting PHP Backend on port 8000...
start "Mountain BMS - Backend" cmd /c "php -S 127.0.0.1:8000 backend/router.php"

timeout /t 2 /nobreak >nul

echo [2/2] Starting Frontend Vite Dev Server...
start "Mountain BMS - Frontend" cmd /c "npm run dev"

echo.
echo All services started! Opening application...
timeout /t 3 /nobreak >nul
start http://localhost:5173/icecream/
