# 📋 Guía de Deployment - Sales System API

## 🏠 Servidor Casero - Configuración para Producción

Esta guía te ayudará a deployar tu API de sistema de ventas en tu servidor casero sin Docker.

### 📋 Prerrequisitos

1. **Node.js 18+** instalado
2. **MySQL 8.0+** instalado y corriendo
3. **Nginx** instalado
4. **PM2** instalado globalmente: `npm install -g pm2`
5. **Git** instalado

### 🚀 Pasos de Deployment

#### 1. Clonar el repositorio
```bash
git clone https://github.com/Scott-Ramirez/sales_system_api.git
cd sales_system_api
```

#### 2. Instalar dependencias
```bash
npm install
```

#### 3. Configurar variables de entorno
```bash
cp .env.production .env
# Editar .env con tus configuraciones específicas
nano .env
```

**Variables importantes a cambiar:**
- `JWT_SECRET`: Generar un secret seguro de 256 bits
- `DB_PASSWORD`: Contraseña de tu base de datos
- `API_URL`: URL de tu servidor
- `CORS_ORIGIN`: Dominios permitidos

#### 4. Configurar base de datos
```bash
# Ejecutar script de inicialización
mysql -u root -p < scripts/init.sql
```

#### 5. Build y deployment

**Para Windows:**
```bash
npm run deploy:windows
```

**Para Linux:**
```bash
chmod +x scripts/deploy.sh
npm run deploy:linux
```

**Manual:**
```bash
npm run build
npm run start:pm2
```

#### 6. Configurar Nginx

Copiar configuración:
```bash
sudo cp nginx/nginx.conf /etc/nginx/sites-available/sales-api
sudo ln -s /etc/nginx/sites-available/sales-api /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default  # opcional
```

Editar configuración:
```bash
sudo nano /etc/nginx/sites-available/sales-api
```

Cambiar:
- `tu-dominio.com` por tu dominio real
- Rutas de uploads si es necesario

Verificar y recargar Nginx:
```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 🔧 Comandos útiles PM2

```bash
# Ver estado
pm2 status

# Ver logs en tiempo real
pm2 logs sales-system-api

# Reiniciar aplicación
pm2 restart sales-system-api

# Detener aplicación
pm2 stop sales-system-api

# Panel de monitoreo
pm2 monit
```

### 🗄️ Configuración de Base de Datos

#### Variables de conexión por defecto:
- **Host:** localhost
- **Puerto:** 3306
- **Usuario:** inventory_user
- **Contraseña:** SecurePassword123! (⚠️ CAMBIAR EN PRODUCCIÓN)
- **Base de datos:** inventory_system

#### Comandos útiles MySQL:
```sql
-- Verificar conexión
SHOW DATABASES;
USE inventory_system;
SHOW TABLES;

-- Ver usuarios
SELECT User, Host FROM mysql.user WHERE User='inventory_user';

-- Cambiar contraseña
ALTER USER 'inventory_user'@'localhost' IDENTIFIED BY 'NuevaContraseñaSegura';
FLUSH PRIVILEGES;
```

### 🔒 Configuraciones de Seguridad

#### 1. Firewall (UFW - Ubuntu/Debian)
```bash
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

#### 2. Configurar SSL con Let's Encrypt (opcional)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d tu-dominio.com
```

#### 3. Configurar auto-renovación SSL
```bash
sudo crontab -e
# Agregar línea:
0 12 * * * /usr/bin/certbot renew --quiet
```

### 📊 Monitoreo y Mantenimiento

#### Logs importantes:
- **API:** `pm2 logs sales-system-api`
- **Nginx:** `/var/log/nginx/sales_api_access.log`
- **MySQL:** `/var/log/mysql/error.log`

#### Backup de base de datos:
```bash
# Crear backup
mysqldump -u inventory_user -p inventory_system > backup_$(date +%Y%m%d_%H%M%S).sql

# Automatizar backup diario
echo "0 2 * * * mysqldump -u inventory_user -p'password' inventory_system > /backups/db_backup_\$(date +\%Y\%m\%d_\%H\%M\%S).sql" | crontab -
```

### 🐛 Troubleshooting

#### API no inicia:
1. Verificar logs: `pm2 logs`
2. Verificar puerto disponible: `netstat -tulpn | grep :3000`
3. Verificar variables de entorno: `pm2 env 0`

#### Error de conexión a BD:
1. Verificar MySQL corriendo: `sudo systemctl status mysql`
2. Probar conexión: `mysql -u inventory_user -p`
3. Verificar permisos de usuario

#### Nginx 502 Bad Gateway:
1. Verificar API corriendo: `pm2 status`
2. Verificar logs de Nginx: `sudo tail -f /var/log/nginx/error.log`
3. Verificar configuración: `sudo nginx -t`

### 📱 URLs de la API

Una vez deployada, tu API estará disponible en:

- **API Base:** `http://tu-servidor/api`
- **Documentación:** `http://tu-servidor/api/docs`
- **Health Check:** `http://tu-servidor/health`
- **Uploads:** `http://tu-servidor/uploads/products/`

### 🔄 Actualizaciones

Para actualizar la aplicación:

```bash
cd /path/to/sales_system_api
git pull origin main
npm install
npm run build
pm2 restart sales-system-api
```

O usar el script de deployment:
```bash
npm run deploy:linux  # o deploy:windows
```

---

## 📞 Soporte

Si encuentras algún problema durante el deployment, verifica:

1. Logs de PM2: `pm2 logs`
2. Logs de Nginx: `/var/log/nginx/`
3. Logs de MySQL: `/var/log/mysql/`
4. Estado de servicios: `sudo systemctl status nginx mysql`

¡Tu API está lista para producción! 🚀