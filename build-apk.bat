@echo off
setlocal
REM Build APK FaneGastos (requiere JDK 21)
set "JAVA_HOME=C:\Users\Mauricio\.jdks\jdk-21.0.11+10"
set "PATH=%JAVA_HOME%\bin;%PATH%"
set "ANDROID_HOME=%LOCALAPPDATA%\Android\Sdk"
set "ANDROID_SDK_ROOT=%ANDROID_HOME%"

cd /d "%~dp0"
call npm run build:android
if errorlevel 1 exit /b 1

pushd src-capacitor\android
call gradlew.bat assembleDebug
popd

if not exist "dist\apk" mkdir "dist\apk"
copy /Y "src-capacitor\android\app\build\outputs\apk\release\app-release-unsigned.apk" "dist\apk\FaneGastos-release-unsigned.apk" >nul 2>&1
copy /Y "src-capacitor\android\app\build\outputs\apk\debug\app-debug.apk" "dist\apk\FaneGastos-debug.apk" >nul

echo.
echo APKs en dist\apk\
dir /b "dist\apk\*.apk"
echo.
echo Para instalar en el telefono usa: FaneGastos-debug.apk
endlocal
