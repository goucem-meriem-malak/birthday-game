@echo off
cd /d "%~dp0"
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8080"
where python3 >nul 2>nul && (python3 -m http.server 8080 & goto :end)
where python >nul 2>nul && (python -m http.server 8080 & goto :end)
npx serve -l 8080 .
:end
pause
