@echo off
title Mountain Enterprises BMS - PHP Backend
echo ====================================================================
echo   Mountain Enterprises - Chillmount BMS PHP REST API Server
echo ====================================================================
echo   Base URL:     http://localhost:8000/api
echo   Health Check: http://localhost:8000/api/
echo   Database:     MySQL (Database: icecream)
echo   Listening on: 127.0.0.1:8000
echo ====================================================================
echo.
php -S 127.0.0.1:8000 backend/router.php
pause
