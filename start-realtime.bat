@echo off
echo Starting Real-Time Warehouse System...
echo.

echo Starting backend server...
start "Warehouse Server" cmd /c "cd server && npm start"

timeout /t 3 /nobreak >nul

echo Starting Electron app...
npm start

echo.
echo Both services are now running!
