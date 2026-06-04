@echo off
echo ==============================================
echo Building TOMS Desktop Application
echo ==============================================

echo 1. Cleaning old builds...
if exist "dist" rmdir /s /q "dist"
if exist "dist_electron" rmdir /s /q "dist_electron"
if exist "D:\toms app 2.0" rmdir /s /q "D:\toms app 2.0"

echo 2. Running Electron build process...
call npm run build-app

echo 3. Exporting Standalone App to D:\toms app 2.0...
mkdir "D:\toms app 2.0"
xcopy /E /I /Y "dist_electron\win-unpacked\*" "D:\toms app 2.0\"

echo ==============================================
echo Done!
echo ==============================================
