-- ============================================
-- SCRIPT DE INICIALIZACIÓN DE BASE DE DATOS
-- Sales System API - MySQL
-- ============================================

-- Crear base de datos
CREATE DATABASE IF NOT EXISTS inventory_system 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Usar la base de datos
USE inventory_system;

-- Crear usuario para la aplicación
CREATE USER IF NOT EXISTS 'inventory_user'@'localhost' IDENTIFIED BY 'SecurePassword123!';
CREATE USER IF NOT EXISTS 'inventory_user'@'%' IDENTIFIED BY 'SecurePassword123!';

-- Otorgar permisos
GRANT ALL PRIVILEGES ON inventory_system.* TO 'inventory_user'@'localhost';
GRANT ALL PRIVILEGES ON inventory_system.* TO 'inventory_user'@'%';

-- Aplicar cambios
FLUSH PRIVILEGES;

-- ============================================
-- CONFIGURACIONES DE MYSQL PARA PRODUCCIÓN
-- ============================================

-- Configurar variables de sesión
SET SESSION sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO';

-- ============================================
-- DATOS INICIALES (OPCIONAL)
-- ============================================

-- Crear usuario administrador por defecto (se puede eliminar después)
-- Nota: La aplicación creará las tablas automáticamente con TypeORM

-- Insertar categorías por defecto (ejecutar después de que TypeORM cree las tablas)
-- INSERT INTO categories (name, description, created_at, updated_at) VALUES 
-- ('Electrónicos', 'Dispositivos y equipos electrónicos', NOW(), NOW()),
-- ('Ropa', 'Prendas de vestir y accesorios', NOW(), NOW()),
-- ('Hogar', 'Artículos para el hogar y decoración', NOW(), NOW()),
-- ('Deportes', 'Equipos y accesorios deportivos', NOW(), NOW()),
-- ('Libros', 'Libros y material educativo', NOW(), NOW());

-- ============================================
-- MOSTRAR INFORMACIÓN
-- ============================================

SELECT 'Base de datos creada exitosamente' AS status;
SELECT 'Usuario inventory_user creado' AS user_status;
SHOW DATABASES LIKE 'inventory_system';

-- ============================================
-- NOTAS IMPORTANTES
-- ============================================
-- 1. Cambiar la contraseña 'SecurePassword123!' en producción
-- 2. Las tablas se crearán automáticamente cuando inicie la aplicación NestJS
-- 3. Asegurate de que MySQL esté configurado para aceptar conexiones
-- 4. Considera configurar backup automático de la base de datos