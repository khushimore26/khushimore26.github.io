@echo off
cd /d "%~dp0"
echo.
echo   Publishing your portfolio...
echo.
set /p msg="Describe the change (or press Enter): "
if "%msg%"=="" set msg=update
echo.
git add -A
git commit -m "%msg%"
git push
echo.
echo   Done. The live site updates in about a minute:
echo   https://khushimore26-sudo.github.io
echo.
pause
