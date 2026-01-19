#!/bin/bash
# ============================================
# SCRIPT DE DEPLOYMENT PARA SERVIDOR DE SCOTT
# ============================================

set -e

echo "🚀 Iniciando deployment del Sales System API en ScottServer..."

# Variables específicas para el servidor de Scott
APP_NAME="sales-system-api"
APP_DIR="/home/scott/apps/$APP_NAME"
GIT_REPO="https://github.com/Scott-Ramirez/sales_system_api.git"
NODE_ENV="production"
UPLOADS_DIR="/home/scott/data/uploads"
LOGS_DIR="/home/scott/logs"
BACKUP_DIR="/home/scott/backups"

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE} $1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

# ========================================
# VERIFICAR DEPENDENCIAS
# ========================================
print_header "VERIFICANDO DEPENDENCIAS"

command -v node >/dev/null 2>&1 || { print_error "Node.js no está instalado"; exit 1; }
command -v npm >/dev/null 2>&1 || { print_error "NPM no está instalado"; exit 1; }
command -v pm2 >/dev/null 2>&1 || { print_error "PM2 no está instalado. Instalar con: npm install -g pm2"; exit 1; }
command -v git >/dev/null 2>&1 || { print_error "Git no está instalado"; exit 1; }
command -v mysql >/dev/null 2>&1 || print_warning "MySQL no está instalado o no está en PATH"

print_status "✅ Dependencias verificadas"
print_status "Node.js: $(node --version)"
print_status "NPM: $(npm --version)"
print_status "PM2: $(pm2 --version)"

# ========================================
# CREAR DIRECTORIOS DE SCOTT
# ========================================
print_header "CONFIGURANDO ESTRUCTURA DE DIRECTORIOS"

print_status "Creando directorios en la estructura de Scott..."
mkdir -p "$APP_DIR"
mkdir -p "$UPLOADS_DIR/products"
mkdir -p "$LOGS_DIR"
mkdir -p "$BACKUP_DIR"

# Establecer permisos correctos
chmod 755 "$UPLOADS_DIR"
chmod 755 "$UPLOADS_DIR/products"
chmod 755 "$LOGS_DIR"

print_status "📁 Estructura de directorios creada:"
print_status "   Apps: $APP_DIR"
print_status "   Uploads: $UPLOADS_DIR"
print_status "   Logs: $LOGS_DIR"
print_status "   Backups: $BACKUP_DIR"

# ========================================
# CLONAR/ACTUALIZAR APLICACIÓN
# ========================================
print_header "CONFIGURANDO APLICACIÓN"

if [ ! -d "$APP_DIR/.git" ]; then
    print_status "Clonando repositorio en $APP_DIR..."
    rm -rf "$APP_DIR"/*  # Limpiar directorio si existe
    git clone "$GIT_REPO" "$APP_DIR"
else
    print_status "Actualizando código..."
    cd "$APP_DIR"
    git fetch origin
    git reset --hard origin/main
fi

cd "$APP_DIR"

# ========================================
# INSTALAR Y CONSTRUIR
# ========================================
print_header "BUILD DE LA APLICACIÓN"

print_status "📦 Instalando dependencias..."
npm install --production=false

print_status "🔨 Construyendo aplicación..."
npm run build

# ========================================
# CONFIGURAR VARIABLES DE ENTORNO
# ========================================
print_header "CONFIGURACIÓN DE ENTORNO"

if [ ! -f ".env" ]; then
    print_status "Creando archivo .env personalizado para ScottServer"
    cat > .env << EOF
# ============================================
# CONFIGURACIÓN PARA SCOTTSERVER
# ============================================

NODE_ENV=production
PORT=3000
API_PREFIX=api

# Base de Datos
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=inventory_user
DB_PASSWORD=ScottServer123!
DB_DATABASE=inventory_system

# JWT
JWT_SECRET=scott-sales-system-jwt-secret-256-bits-production-key
JWT_EXPIRATION=24h

# Rutas específicas de Scott
UPLOAD_PATH=$UPLOADS_DIR
UPLOAD_PRODUCTS_PATH=$UPLOADS_DIR/products

# URLs
API_URL=http://scottserver.local
CORS_ORIGIN=http://scottserver.local,http://scott-server,http://localhost:3000
EOF
    
    print_warning "🔧 Archivo .env creado con configuraciones por defecto"
    print_warning "   📝 Revisa y actualiza las credenciales si es necesario"
else
    print_status "✅ Archivo .env ya existe"
fi

# ========================================
# CONFIGURAR PM2
# ========================================
print_header "CONFIGURANDO PM2"

# Detener aplicación si está corriendo
print_status "Deteniendo aplicación anterior..."
pm2 stop $APP_NAME 2>/dev/null || true
pm2 delete $APP_NAME 2>/dev/null || true

# Iniciar aplicación con PM2
print_status "🚀 Iniciando aplicación con PM2..."
pm2 start ecosystem.config.js --env production

# Guardar configuración PM2
pm2 save

# Configurar PM2 para arranque automático (solo si no está configurado)
if ! pm2 startup 2>/dev/null | grep -q "already"; then
    print_status "⚡ Configurando PM2 para arranque automático..."
    sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u scott --hp /home/scott
fi

print_status "✅ Aplicación iniciada con PM2"

# ========================================
# CONFIGURAR NGINX
# ========================================
print_header "CONFIGURACIÓN DE NGINX"

NGINX_CONFIG="/etc/nginx/sites-available/sales-api"
if [ ! -f "$NGINX_CONFIG" ]; then
    print_status "📋 Copiando configuración de Nginx..."
    sudo cp nginx/nginx.conf "$NGINX_CONFIG"
    sudo ln -sf "$NGINX_CONFIG" /etc/nginx/sites-enabled/
    
    # Verificar configuración de Nginx
    if sudo nginx -t; then
        print_status "🔄 Recargando Nginx..."
        sudo systemctl reload nginx
        print_status "✅ Nginx configurado correctamente"
    else
        print_error "❌ Error en la configuración de Nginx"
    fi
else
    print_status "✅ Configuración de Nginx ya existe"
fi

# ========================================
# CREAR BACKUP DE BASE DE DATOS
# ========================================
print_header "BACKUP DE BASE DE DATOS"

if command -v mysql >/dev/null 2>&1; then
    BACKUP_FILE="$BACKUP_DIR/sales_system_backup_$(date +%Y%m%d_%H%M%S).sql"
    print_status "💾 Creando backup en: $BACKUP_FILE"
    mysqldump --defaults-extra-file=<(printf "[client]\nuser=inventory_user\npassword=ScottServer123!") \
              inventory_system > "$BACKUP_FILE" 2>/dev/null || print_warning "⚠️ No se pudo crear backup automático"
else
    print_warning "⚠️ MySQL no disponible para backup automático"
fi

# ========================================
# VERIFICAR ESTADO FINAL
# ========================================
print_header "VERIFICACIÓN FINAL"

print_status "📊 Estado de la aplicación:"
pm2 status

print_status "🌐 Probando conectividad..."
sleep 3
if curl -s http://localhost:3000/health > /dev/null; then
    print_status "✅ API responde correctamente"
else
    print_warning "⚠️ API no responde, verificar logs"
fi

# ========================================
# RESUMEN FINAL
# ========================================
print_header "DEPLOYMENT COMPLETADO"

echo -e "${GREEN}🎉 Sales System API deployado exitosamente en ScottServer!${NC}"
echo ""
echo -e "${BLUE}📋 URLs disponibles:${NC}"
echo "   🌐 API: http://scottserver.local/api"
echo "   📚 Docs: http://scottserver.local/api/docs"
echo "   ❤️ Health: http://scottserver.local/health"
echo "   📁 Uploads: http://scottserver.local/uploads/"
echo ""
echo -e "${BLUE}🛠️ Comandos útiles:${NC}"
echo "   📊 Estado: pm2 status"
echo "   📋 Logs: pm2 logs sales-system-api"
echo "   🔄 Reiniciar: pm2 restart sales-system-api"
echo "   ⏹️ Detener: pm2 stop sales-system-api"
echo "   📈 Monitoreo: pm2 monit"
echo ""
echo -e "${BLUE}📁 Estructura configurada:${NC}"
echo "   📱 App: $APP_DIR"
echo "   📁 Uploads: $UPLOADS_DIR"
echo "   📋 Logs: $LOGS_DIR"
echo "   💾 Backups: $BACKUP_DIR"
echo ""
print_status "🚀 ¡Tu servidor casero está listo para funcionar!"
