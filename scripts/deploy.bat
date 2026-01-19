@echo off
REM ============================================
REM SCRIPT DE DEPLOYMENT PARA WINDOWS
REM ============================================

echo 🚀 Iniciando deployment del Sales System API...

REM Verificar dependencias
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no está instalado
    exit /b 1
)

where npm >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] NPM no está instalado
    exit /b 1
)

where pm2 >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] PM2 no está instalado. Instalar con: npm install -g pm2
    exit /b 1
)

echo ✅ Dependencias verificadas

REM Instalar dependencias
echo 📦 Instalando dependencias...
npm install

REM Build de la aplicación
echo 🔨 Construyendo aplicación...
npm run build

REM Crear directorios
echo 📁 Creando directorios necesarios...
if not exist "logs" mkdir logs
if not exist "uploads" mkdir uploads
if not exist "uploads\products" mkdir "uploads\products"

REM Crear .env si no existe
if not exist ".env" (
    echo ⚙️ Creando archivo .env...
    copy .env.production .env
    echo ⚠️ IMPORTANTE: Edita el archivo .env con tus configuraciones específicas
)

REM PM2 commands
echo 🔄 Configurando PM2...
pm2 stop sales-system-api 2>nul
pm2 delete sales-system-api 2>nul
pm2 start ecosystem.config.js --env production
pm2 save

echo 🎉 Deployment completado!
echo 📊 Panel de monitoreo: pm2 monit
echo 📋 Ver logs: pm2 logs sales-system-api
echo 🔄 Reiniciar: pm2 restart sales-system-api
echo ⏹️ Detener: pm2 stop sales-system-api

pause