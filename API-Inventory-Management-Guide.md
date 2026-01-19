# 📋 API Inventory Management - Guía Completa para Postman

**Base URL:** `http://localhost:3000/api`

## 🔄 Estado de Implementación

✅ **Completamente Implementado:**
- 🔐 Autenticación (Login/Register/Profile/Logout)
- 👥 Gestión de Usuarios (CRUD completo)

🚧 **En Desarrollo:**
- 🏷️ Categorías
- 📦 Productos
- 🏪 Proveedores
- 🛒 Compras
- 💰 Ventas
- 💵 Caja Registradora
- 📊 Inventario

## 🔄 Orden Recomendado para Pruebas

---

## 1. 🔐 AUTENTICACIÓN (Empezar aquí) ✅

### POST `/api/auth/register` - Registrar usuario (solo WORKER)
**Body (JSON):**
```json
{
  "username": "worker_test",
  "email": "worker@test.com",
  "password": "123456",
  "full_name": "Worker Test",
  "phone_number": "+51 987-456-123"
}
```
> ⚠️ **Nota:** Este endpoint solo crea usuarios con rol WORKER automáticamente. Para crear usuarios ADMIN usa `/api/users`

**Respuesta esperada:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 86400,
  "token_type": "Bearer"
}
```

### POST `/api/auth/login` - Iniciar sesión (obtener token)
**Body (JSON):**
```json
{
  "username": "admin",
  "password": "admin123"
}
```
> 📝 **Nota:** El login se hace con `username`, no con `email`

**Respuesta esperada:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 86400,
  "token_type": "Bearer"
}
```

### POST `/api/auth/refresh-token` - Renovar token
**Body (JSON):**
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### GET `/api/auth/profile` - Ver perfil (requiere token)
**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### PUT `/api/auth/change-password` - Cambiar contraseña
**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
**Body (JSON):**
```json
{
  "current_password": "123456",
  "new_password": "newPassword123"
}
```

### POST `/api/auth/logout` - Cerrar sesión
**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 2. 👥 GESTIÓN DE USUARIOS ✅

> **Nota:** Usar token de autenticación en Headers para todos los endpoints

### GET `/api/users` - Listar todos los usuarios (Admin)
**Query Parameters (opcionales):**
- `page`: Número de página (default: 1)
- `limit`: Elementos por página (default: 10)
- `search`: Búsqueda por username, email o full_name
- `role`: Filtrar por rol (admin/worker)
- `active`: Filtrar por estado activo (true/false)

**Ejemplo:** `GET /api/users?page=1&limit=5&search=admin&role=admin&active=true`

### GET `/api/users/profile` - Ver mi perfil

### GET `/api/users/my-created-users` - Ver usuarios creados por mí (Admin)

### GET `/api/users/:id` - Ver usuario específico (Admin)
**Ejemplo:** `GET /api/users/1`

### POST `/api/users` - Crear nuevo usuario (Admin)
**Body (JSON):**
```json
{
  "username": "empleado_test",
  "email": "empleado@test.com",
  "password": "123456",
  "full_name": "Empleado Test",
  "role": "worker",
  "phone_number": "+51 987-654-321"
}
```

### POST `/api/users` - Crear usuario ADMIN (Admin)
**Body (JSON):**
```json
{
  "username": "admin_test",
  "email": "admin@test.com",
  "password": "123456",
  "full_name": "Admin Test",
  "role": "admin",
  "phone_number": "+51 987-456-123"
}
```

### PUT `/api/users/:id` - Actualizar usuario (Admin)
**Ejemplo:** `PUT /api/users/2`
**Body (JSON):**
```json
{
  "username": "empleado_actualizado",
  "email": "empleado.updated@test.com",
  "full_name": "Empleado Actualizado",
  "phone_number": "+51 987-654-999"
}
```
> 📝 **Nota:** No se puede cambiar la contraseña desde este endpoint

### PUT `/api/users/:id/toggle-status` - Activar/desactivar usuario (Admin)
**Ejemplo:** `PUT /api/users/2/toggle-status`

### PUT `/api/users/:id/change-password` - Cambiar contraseña de usuario (Admin)
**Ejemplo:** `PUT /api/users/2/change-password`
**Body (JSON):**
```json
{
  "new_password": "nuevaPassword123"
}
```

### PUT `/api/users/change-password` - Cambiar mi contraseña
**Body (JSON):**
```json
{
  "current_password": "123456",
  "new_password": "miNuevaPassword123"
}
```

### DELETE `/api/users/:id` - Eliminar usuario (Admin)
**Ejemplo:** `DELETE /api/users/2`

---

## 3. 🏷️ CATEGORÍAS 🚧

> **Estado:** En desarrollo - Implementación parcial

### GET `/api/categories` - Listar categorías

### GET `/api/categories/:id` - Ver categoría específica
**Ejemplo:** `GET /api/categories/1`

### POST `/api/categories` - Crear categoría (Admin)
**Body (JSON):**
```json
{
  "name": "Electrónicos",
  "description": "Productos electrónicos y tecnológicos",
  "parent_id": null,
  "icon": "electronics"
}
```

### PUT `/api/categories/:id` - Actualizar categoría (Admin)
**Ejemplo:** `PUT /api/categories/1`

### DELETE `/api/categories/:id` - Eliminar categoría (Admin)
**Ejemplo:** `DELETE /api/categories/2`

---

## 4. 🏪 PROVEEDORES 🚧

> **Estado:** En desarrollo - Estructura base implementada

### GET `/api/suppliers` - Listar proveedores

### GET `/api/suppliers/:id` - Ver proveedor específico
**Ejemplo:** `GET /api/suppliers/1`

### POST `/api/suppliers` - Crear proveedor (Admin)
**Body (JSON):**
```json
{
  "name": "Samsung Electronics",
  "ruc": "20123456789",
  "address": "123 Samsung Street, Tech City",
  "phone": "+51 987-456-123",
  "email": "contacto@samsung.com",
  "contact_person": "Juan Pérez",
  "contact_phone": "+51 987-456-124"
}
```

### PUT `/api/suppliers/:id` - Actualizar proveedor (Admin)
**Ejemplo:** `PUT /api/suppliers/1`

### DELETE `/api/suppliers/:id` - Eliminar proveedor (Admin)
**Ejemplo:** `DELETE /api/suppliers/2`

---

## 5. 📦 PRODUCTOS 🚧

> **Estado:** En desarrollo - Estructura base implementada

### GET `/api/products` - Listar productos
**Query params opcionales:** `?page=1&limit=10&category=1&search=iphone`

### GET `/api/products/:id` - Ver producto específico
**Ejemplo:** `GET /api/products/1`

### POST `/api/products` - Crear producto (Admin)
**Body (JSON):**
```json
{
  "name": "iPhone 15 Pro",
  "description": "iPhone 15 Pro 128GB - Titanio Natural",
  "barcode": "1234567890123",
  "sku": "IPH15PRO128TN",
  "category_id": 2,
  "cost_price": 800.00,
  "sale_price": 1200.00,
  "stock": 50,
  "min_stock": 5,
  "max_stock": 100,
  "unit": "UNIT",
  "brand": "Apple",
  "model": "iPhone 15 Pro"
}
```

### PUT `/api/products/:id` - Actualizar producto (Admin)
**Ejemplo:** `PUT /api/products/1`

### DELETE `/api/products/:id` - Eliminar producto (Admin)
**Ejemplo:** `DELETE /api/products/2`

---

## 6. 🛒 COMPRAS 🚧

> **Estado:** En desarrollo - Estructura base implementada

### GET `/api/purchases` - Listar compras

### GET `/api/purchases/:id` - Ver compra específica
**Ejemplo:** `GET /api/purchases/1`

### POST `/api/purchases` - Crear compra (Admin)

### PUT `/api/purchases/:id` - Actualizar compra (Admin)

### DELETE `/api/purchases/:id` - Eliminar compra (Admin)

---

## 7. 💰 VENTAS 🚧

> **Estado:** En desarrollo - Estructura base implementada

### GET `/api/sales` - Listar ventas

### GET `/api/sales/:id` - Ver venta específica
**Ejemplo:** `GET /api/sales/1`

### POST `/api/sales` - Crear venta

### PUT `/api/sales/:id` - Actualizar venta

### DELETE `/api/sales/:id` - Eliminar venta (Admin)

---

## 8. 💵 CAJA REGISTRADORA 🚧

> **Estado:** En desarrollo - Estructura base implementada

### GET `/api/cash-registers` - Listar cajas registradoras

### POST `/api/cash-registers` - Crear caja registradora

### PUT `/api/cash-registers/:id` - Actualizar caja registradora

---

## 9. 📊 INVENTARIO 🚧

> **Estado:** En desarrollo - Estructura base implementada

### GET `/api/inventory` - Ver inventario

### PUT `/api/inventory/:id` - Actualizar inventario

---

## 🔧 CONFIGURACIÓN GENERAL

### Headers requeridos para endpoints autenticados:
```
Authorization: Bearer <tu_token_jwt_aquí>
Content-Type: application/json
```

### Códigos de respuesta comunes:
- **200**: OK - Operación exitosa
- **201**: Created - Recurso creado
- **400**: Bad Request - Datos inválidos
- **401**: Unauthorized - Token inválido o faltante
- **403**: Forbidden - Sin permisos suficientes
- **404**: Not Found - Recurso no encontrado
- **409**: Conflict - Conflicto (ej: usuario ya existe)
- **500**: Internal Server Error - Error del servidor

### Notas importantes:
1. **Todos los endpoints requieren autenticación** excepto `/auth/login` y `/auth/register`
2. **Solo los usuarios ADMIN** pueden crear, actualizar y eliminar otros usuarios
3. **Los workers** solo pueden ver su perfil y cambiar su contraseña
4. **Los timestamps** están en formato ISO 8601 UTC
5. **Las búsquedas** son case-insensitive y buscan coincidencias parciales
6. **La paginación** usa `page` (1-based) y `limit` (default: 10)

### Usuario por defecto para pruebas:
```
Username: admin
Password: admin123
Role: admin
```

### Estructura de respuesta estándar:
```json
{
  "data": { ... },
  "message": "Operation successful",
  "status": "success"
}
```

---

📝 **Última actualización:** 18 de Enero, 2026
🔄 **Estado del proyecto:** En desarrollo activo - Autenticación y Usuarios completados
  "full_name": "Empleado Test",
  "role": "WORKER",
  "phone": "+1234567890"
}
```

### POST `/api/users` - Crear usuario ADMIN (Admin)
**Body (JSON):**
```json
{
  "username": "admintest",
  "email": "admin@test.com",
  "password": "123456",
  "full_name": "Admin Test",
  "role": "ADMIN",
  "phone": "+1234567890"
}
```

### PUT `/api/users/:id` - Actualizar usuario (Admin)
**Ejemplo:** `PUT /api/users/2`
**Body (JSON):**
```json
{
  "name": "Empleado Actualizado",
  "email": "empleado.updated@test.com",
  "phone": "+0987654321",
  "address": "456 Oak Ave"
}
```

### PUT `/api/users/:id/toggle-status` - Activar/desactivar usuario (Admin)
**Ejemplo:** `PUT /api/users/2/toggle-status`

### PUT `/api/users/:id/change-password` - Cambiar contraseña de usuario (Admin)
**Ejemplo:** `PUT /api/users/2/change-password`
**Body (JSON):**
```json
{
  "newPassword": "nuevaPassword123"
}
```

### PUT `/api/users/change-password` - Cambiar mi contraseña
**Body (JSON):**
```json
{
  "currentPassword": "123456",
  "newPassword": "miNuevaPassword123"
}
```

### DELETE `/api/users/:id` - Eliminar usuario (Admin)
**Ejemplo:** `DELETE /api/users/2`

---

## 3. 🏷️ CATEGORÍAS (Base para productos)

### GET `/api/categories` - Listar categorías

### GET `/api/categories/:id` - Ver categoría específica
**Ejemplo:** `GET /api/categories/1`

### GET `/api/categories/:id/with-children` - Ver categoría con subcategorías
**Ejemplo:** `GET /api/categories/1/with-children`

### POST `/api/categories` - Crear categoría (Admin)
**Body (JSON):**
```json
{
  "name": "Electrónicos",
  "description": "Productos electrónicos y tecnológicos",
  "parent_id": 1,
  "icon": "electronics"
}
```
> 📝 **Nota:** Los campos `parent_id` e `icon` son opcionales

### POST `/api/categories` - Crear subcategoría (Admin)
**Body (JSON):**
```json
{
  "name": "Smartphones",
  "description": "Teléfonos inteligentes",
  "parentCategoryId": 1,
  "isActive": true
}
```

### PUT `/api/categories/:id` - Actualizar categoría (Admin)
**Ejemplo:** `PUT /api/categories/1`
**Body (JSON):**
```json
{
  "name": "Electrónicos y Tecnología",
  "description": "Productos electrónicos, tecnológicos e informáticos",
  "isActive": true
}
```

### DELETE `/api/categories/:id` - Eliminar categoría (Admin)
**Ejemplo:** `DELETE /api/categories/2`

---

## 4. 🏪 PROVEEDORES

### GET `/api/suppliers` - Listar proveedores

### GET `/api/suppliers/active` - Ver proveedores activos

### GET `/api/suppliers/stats` - Estadísticas de proveedores (Admin)

### GET `/api/suppliers/search/:name` - Buscar por nombre
**Ejemplo:** `GET /api/suppliers/search/Samsung`

### GET `/api/suppliers/:id` - Ver proveedor específico
**Ejemplo:** `GET /api/suppliers/1`

### POST `/api/suppliers` - Crear proveedor (Admin)
**Body (JSON):**
```json
{
  "name": "Samsung Electronics",
  "ruc": "20123456789",
  "address": "123 Samsung Street, Tech City",
  "phone": "+1234567890",
  "email": "contacto@samsung.com",
  "contact_person": "Juan Pérez",
  "contact_phone": "+1234567891",
  "notes": "Proveedor principal de productos electrónicos",
  "created_by": 1
}
```
> 📝 **Nota:** Solo `name` es obligatorio, el resto son opcionales. RUC debe tener exactamente 11 dígitos

### POST `/api/suppliers` - Crear otro proveedor
**Body (JSON):**
```json
{
  "name": "Apple Inc.",
  "ruc": "20987654321",
  "address": "456 Apple Park, Cupertino",
  "phone": "+0987654321",
  "email": "business@apple.com",
  "contact_person": "María García",
  "contact_phone": "+0987654322",
  "notes": "Proveedor premium de productos Apple"
}
```

### PUT `/api/suppliers/:id` - Actualizar proveedor (Admin)
**Ejemplo:** `PUT /api/suppliers/1`
**Body (JSON):**
```json
{
  "name": "Samsung Electronics Corp",
  "contactName": "Juan Pérez Silva",
  "email": "contacto.latam@samsung.com",
  "phone": "+1234567891",
  "creditLimit": 75000.00
}
```

### PUT `/api/suppliers/:id/toggle-status` - Activar/desactivar proveedor (Admin)
**Ejemplo:** `PUT /api/suppliers/1/toggle-status`

### DELETE `/api/suppliers/:id` - Eliminar proveedor (Admin)
**Ejemplo:** `DELETE /api/suppliers/2`

---

## 5. 📦 PRODUCTOS

### GET `/api/products` - Listar productos
**Query params opcionales:** `?page=1&limit=10&category=1&search=iphone`

### GET `/api/products/low-stock` - Ver productos con poco stock

### GET `/api/products/featured` - Ver productos destacados

### GET `/api/products/barcode/:barcode` - Buscar por código de barras
**Ejemplo:** `GET /api/products/barcode/1234567890123`

### GET `/api/products/:id` - Ver producto específico
**Ejemplo:** `GET /api/products/1`

### POST `/api/products` - Crear producto (Admin)
**Body (JSON):**
```json
{
  "name": "iPhone 15 Pro",
  "description": "iPhone 15 Pro 128GB - Titanio Natural",
  "barcode": "1234567890123",
  "sku": "IPH15PRO128TN",
  "category_id": 2,
  "cost_price": 800.00,
  "sale_price": 1200.00,
  "stock": 50,
  "min_stock": 5,
  "max_stock": 100,
  "unit": "UNIT",
  "brand": "Apple",
  "model": "iPhone 15 Pro",
  "color": "Titanio Natural",
  "size": "6.1 pulgadas",
  "weight": 0.187,
  "tags": ["premium", "smartphone", "apple"]
}
```
> 📝 **Nota:** Solo `name`, `category_id`, `cost_price` y `sale_price` son obligatorios

### POST `/api/products` - Crear otro producto
**Body (JSON):**
```json
{
  "name": "Samsung Galaxy S24",
  "description": "Samsung Galaxy S24 256GB - Phantom Black",
  "barcode": "9876543210987",
  "sku": "SGS24256PB",
  "category_id": 2,
  "cost_price": 600.00,
  "sale_price": 900.00,
  "stock": 30,
  "min_stock": 3,
  "max_stock": 80,
  "unit": "UNIT",
  "brand": "Samsung",
  "model": "Galaxy S24",
  "color": "Phantom Black",
  "size": "6.2 pulgadas",
  "weight": 0.168,
  "tags": ["android", "smartphone", "samsung"]
}
```

### PUT `/api/products/:id` - Actualizar producto (Admin)
**Ejemplo:** `PUT /api/products/1`
**Body (JSON):**
```json
{
  "name": "iPhone 15 Pro Max",
  "description": "iPhone 15 Pro Max 128GB - Titanio Natural",
  "salePrice": 1400.00,
  "stock": 45,
  "isFeatured": true
}
```

### PUT `/api/products/:id/stock` - Actualizar stock
**Ejemplo:** `PUT /api/products/1/stock`
**Body (JSON):**
```json
{
  "quantity": 60,
  "reason": "Restock from supplier",
  "type": "adjustment"
}
```

### DELETE `/api/products/:id` - Eliminar producto (Admin)
**Ejemplo:** `DELETE /api/products/2`

---

## 6. 🛒 COMPRAS

### GET `/api/purchases` - Listar compras

### GET `/api/purchases/pending` - Ver compras pendientes

### GET `/api/purchases/overdue` - Ver compras vencidas

### GET `/api/purchases/stats` - Estadísticas de compras (Admin)

### GET `/api/purchases/by-status/:status` - Filtrar por estado
**Ejemplo:** `GET /api/purchases/by-status/pending`

### GET `/api/purchases/by-supplier/:supplierId` - Ver compras de proveedor
**Ejemplo:** `GET /api/purchases/by-supplier/1`

### GET `/api/purchases/search/:purchaseNumber` - Buscar por número
**Ejemplo:** `GET /api/purchases/search/PO-2024-001`

### GET `/api/purchases/:id` - Ver compra específica
**Ejemplo:** `GET /api/purchases/1`

### POST `/api/purchases` - Crear compra (Admin)
**Body (JSON):**
```json
{
  "supplier_id": 1,
  "order_date": "2026-01-15T10:00:00Z",
  "expected_date": "2026-01-20T10:00:00Z",
  "notes": "Compra de stock inicial",
  "items": [
    {
      "product_id": 1,
      "product_name": "iPhone 15 Pro",
      "product_sku": "IPH15PRO128TN",
      "quantity": 10,
      "unit_price": 800.00,
      "supplier_price": 780.00,
      "notes": "Promoción especial"
    }
  ],
  "created_by": 1
}
```
> 📝 **Nota:** `supplier_id` e `items` son obligatorios. Cada item debe incluir `product_id`, `product_name`, `quantity` y `unit_price`

### PUT `/api/purchases/:id` - Actualizar compra (Admin)
**Ejemplo:** `PUT /api/purchases/1`
**Body (JSON):**
```json
{
  "expectedDeliveryDate": "2026-01-25",
  "notes": "Actualizado: Pedido de smartphones Samsung - Entrega extendida"
}
```

### PUT `/api/purchases/items/:itemId` - Actualizar item (Admin)
**Ejemplo:** `PUT /api/purchases/items/1`
**Body (JSON):**
```json
{
  "quantity": 25,
  "unitCost": 580.00
}
```

### PUT `/api/purchases/:id/approve` - Aprobar compra (Admin)
**Ejemplo:** `PUT /api/purchases/1/approve`

### PUT `/api/purchases/:id/send-order` - Enviar orden de compra (Admin)
**Ejemplo:** `PUT /api/purchases/1/send-order`

### PUT `/api/purchases/:id/receive` - Recibir compra
**Ejemplo:** `PUT /api/purchases/1/receive`
**Body (JSON):**
```json
{
  "receivedItems": [
    {
      "itemId": 1,
      "receivedQuantity": 20
    }
  ],
  "notes": "Productos recibidos en perfectas condiciones"
}
```

### PUT `/api/purchases/:id/cancel` - Cancelar compra (Admin)
**Ejemplo:** `PUT /api/purchases/1/cancel`
**Body (JSON):**
```json
{
  "reason": "Proveedor no puede cumplir con la entrega"
}
```

### DELETE `/api/purchases/items/:itemId` - Eliminar item (Admin)
**Ejemplo:** `DELETE /api/purchases/items/1`

### DELETE `/api/purchases/:id` - Eliminar compra (Admin)
**Ejemplo:** `DELETE /api/purchases/1`

---

## 7. 💵 CAJA REGISTRADORA

### GET `/api/cash-registers` - Listar cajas registradoras

### GET `/api/cash-registers/:id` - Ver caja específica
**Ejemplo:** `GET /api/cash-registers/1`

### GET `/api/cash-registers/:id/audit` - Auditoría de caja
**Ejemplo:** `GET /api/cash-registers/1/audit`

### GET `/api/cash-registers/movements/all` - Ver movimientos de efectivo (Admin)
**Query params:** `?cashRegisterId=1&page=1&limit=10`

### GET `/api/cash-registers/:id/movements` - Movimientos de caja específica
**Ejemplo:** `GET /api/cash-registers/1/movements`

### GET `/api/cash-registers/my/active` - Ver mi caja activa

### GET `/api/cash-registers/user/:userId` - Ver cajas de usuario (Admin)
**Ejemplo:** `GET /api/cash-registers/user/1`

### GET `/api/cash-registers/reports/daily` - Reporte diario (Admin)
**Query params:** `?date=2026-01-10`

### GET `/api/cash-registers/reports/monthly` - Reporte mensual (Admin)
**Query params:** `?year=2026&month=1`

### GET `/api/cash-registers/reports/cash-flow` - Reporte flujo de efectivo (Admin)
**Query params:** `?startDate=2026-01-01&endDate=2026-01-31`

### POST `/api/cash-registers/open` - Abrir caja
**Body (JSON):**
```json
{
  "name": "Caja Principal",
  "location": "Mostrador 1",
  "openingAmount": 500.00
}
```

### POST `/api/cash-registers/:id/movements` - Registrar movimiento de efectivo
**Ejemplo:** `POST /api/cash-registers/1/movements`
**Body (JSON):**
```json
{
  "type": "INCOME",
  "amount": 100.00,
  "description": "Ingreso por venta de contado",
  "reference": "VENTA-001",
  "notes": "Movimiento registrado"
}
```

### POST `/api/cash-registers/:id/movements` - Registrar gasto
**Ejemplo:** `POST /api/cash-registers/1/movements`
**Body (JSON):**
```json
{
  "type": "EXPENSE",
  "amount": 50.00,
  "description": "Compra de suministros de oficina",
  "reference": "EXP-001"
}
```

### PUT `/api/cash-registers/:id/close` - Cerrar caja
**Ejemplo:** `PUT /api/cash-registers/1/close`
**Body (JSON):**
```json
{
  "closingAmount": 650.00,
  "actualAmount": 650.00,
  "notes": "Cierre de caja al final del día"
}
```

### PUT `/api/cash-registers/:id/suspend` - Suspender caja
**Ejemplo:** `PUT /api/cash-registers/1/suspend`

### PUT `/api/cash-registers/:id/resume` - Reactivar caja
**Ejemplo:** `PUT /api/cash-registers/1/resume`

---

## 8. 💰 VENTAS

### GET `/api/sales` - Listar ventas

### GET `/api/sales/:id` - Ver venta específica
**Ejemplo:** `GET /api/sales/1`

### GET `/api/sales/number/:saleNumber` - Buscar por número de venta
**Ejemplo:** `GET /api/sales/number/SALE-001`

### POST `/api/sales` - Crear nueva venta
**Body (JSON):**
```json
{
  "customerId": 1,
  "customerName": "Cliente Test",
  "customerEmail": "cliente@test.com",
  "notes": "Venta de productos premium"
}
```

### POST `/api/sales/:id/items` - Agregar item a venta
**Ejemplo:** `POST /api/sales/1/items`
**Body (JSON):**
```json
{
  "productId": 1,
  "quantity": 2,
  "unitPrice": 1200.00
}
```

### POST `/api/sales/:id/items` - Agregar otro item
**Ejemplo:** `POST /api/sales/1/items`
**Body (JSON):**
```json
{
  "productId": 2,
  "quantity": 1,
  "unitPrice": 900.00
}
```

### PUT `/api/sales/:saleId/items/:productId` - Actualizar cantidad de item
**Ejemplo:** `PUT /api/sales/1/items/1`
**Body (JSON):**
```json
{
  "quantity": 3
}
```

### DELETE `/api/sales/:saleId/items/:productId` - Eliminar item de venta
**Ejemplo:** `DELETE /api/sales/1/items/2`

### POST `/api/sales/:id/discount` - Aplicar descuento
**Ejemplo:** `POST /api/sales/1/discount`
**Body (JSON):**
```json
{
  "amount": 100.00,
  "percentage": 10
}
```
> 📝 **Nota:** Puedes usar `amount` (descuento fijo) o `percentage` (porcentaje), no ambos

### POST `/api/sales/:id/payment` - Procesar pago
**Ejemplo:** `POST /api/sales/1/payment`
**Body (JSON):**
```json
{
  "paymentMethod": "CASH",
  "amountPaid": 3000.00
}
```

### DELETE `/api/sales/:id/discount` - Quitar descuento
**Ejemplo:** `DELETE /api/sales/1/discount`

### POST `/api/sales/:id/payment` - Procesar pago
**Ejemplo:** `POST /api/sales/1/payment`
**Body (JSON):**
```json
{
  "paymentMethod": "CASH",
  "amountPaid": 3600.00,
  "cashRegisterId": 1
}
```

### PUT `/api/sales/:id/cancel` - Cancelar venta (Admin)
**Ejemplo:** `PUT /api/sales/1/cancel`
**Body (JSON):**
```json
{
  "reason": "Cliente cambió de opinión"
}
```

### PUT `/api/sales/:id/refund` - Reembolsar venta (Admin)
**Ejemplo:** `PUT /api/sales/1/refund`
**Body (JSON):**
```json
{
  "reason": "Producto defectuoso",
  "refundAmount": 1200.00
}
```

### Reportes de Ventas

#### GET `/api/sales/reports/summary` - Resumen de ventas (Admin)
**Query params:** `?startDate=2026-01-01&endDate=2026-01-31`

#### GET `/api/sales/reports/top-products` - Productos más vendidos (Admin)
**Query params:** `?limit=10&startDate=2026-01-01&endDate=2026-01-31`

#### GET `/api/sales/reports/daily/:date` - Reporte diario (Admin)
**Ejemplo:** `GET /api/sales/reports/daily/2026-01-10`

#### GET `/api/sales/reports/monthly/:year/:month` - Reporte mensual (Admin)
**Ejemplo:** `GET /api/sales/reports/monthly/2026/1`

#### GET `/api/sales/reports/sales` - Reporte detallado de ventas (Admin)
**Query params:** `?startDate=2026-01-01&endDate=2026-01-31&page=1&limit=50`

---

## 9. 📊 INVENTARIO

### GET `/api/inventory/movements` - Ver movimientos de inventario

### GET `/api/inventory/products/:productId/movements` - Historial de producto
**Ejemplo:** `GET /api/inventory/products/1/movements`

### GET `/api/inventory/products/:productId/stock` - Stock actual de producto
**Ejemplo:** `GET /api/inventory/products/1/stock`

### GET `/api/inventory/products/:productId/trend` - Tendencia de stock
**Ejemplo:** `GET /api/inventory/products/1/trend`

### GET `/api/inventory/stats` - Estadísticas de inventario (Admin)

### GET `/api/inventory/alerts/low-stock` - Alertas de stock bajo

### GET `/api/inventory/alerts/expired` - Productos vencidos

### GET `/api/inventory/reports/stock` - Reporte de stock (Admin)

### GET `/api/inventory/reports/movements` - Reporte de movimientos (Admin)
**Query params:** `?startDate=2026-01-01&endDate=2026-01-31`

### GET `/api/inventory/dashboard` - Dashboard de inventario

### POST `/api/inventory/movements` - Crear movimiento de inventario
**Body (JSON):**
```json
{
  "productId": 1,
  "type": "IN",
  "quantity": 20,
  "reason": "PURCHASE",
  "reference": "PO-001",
  "notes": "Stock increase from supplier",
  "expirationDate": "2025-12-31T23:59:59Z"
}
```

### POST `/api/inventory/movements` - Crear salida de inventario
**Body (JSON):**
```json
{
  "productId": 1,
  "type": "OUT",
  "quantity": 5,
  "reason": "SALE",
  "reference": "SALE-001",
  "notes": "Product sold to customer"
}
```

### PUT `/api/inventory/products/:productId/adjust` - Ajustar inventario
**Ejemplo:** `PUT /api/inventory/products/1/adjust`
**Body (JSON):**
```json
{
  "productId": 1,
  "newQuantity": 75,
  "reason": "PHYSICAL_COUNT",
  "notes": "Ajuste después de inventario físico"
}
```

---

## 🎯 FLUJO DE PRUEBA RECOMENDADO

### Paso 1: Configuración inicial
1. **POST** `/api/auth/register` - Registrar usuario administrador
2. **POST** `/api/auth/login` - Obtener token de acceso

### Paso 2: Datos base
3. **POST** `/api/categories` - Crear categoría "Electrónicos"
4. **POST** `/api/categories` - Crear subcategoría "Smartphones"
5. **POST** `/api/suppliers` - Crear proveedor Samsung
6. **POST** `/api/suppliers` - Crear proveedor Apple

### Paso 3: Productos
7. **POST** `/api/products` - Crear iPhone 15 Pro
8. **POST** `/api/products` - Crear Samsung Galaxy S24

### Paso 4: Operaciones
9. **POST** `/api/cash-registers/open` - Abrir caja registradora
10. **POST** `/api/sales` - Crear nueva venta
11. **POST** `/api/sales/:id/items` - Agregar productos a la venta
12. **POST** `/api/sales/:id/payment` - Procesar pago

### Paso 5: Gestión de inventario
13. **POST** `/api/inventory/movements` - Registrar movimientos
14. **PUT** `/api/inventory/products/:id/adjust` - Ajustar inventario

### Paso 6: Reportes y análisis
15. **GET** `/api/sales/reports/summary` - Ver reportes de ventas
16. **GET** `/api/inventory/dashboard` - Ver dashboard de inventario
17. **GET** `/api/cash-registers/reports/daily` - Ver reporte de caja

---

## 📝 Notas Importantes

- **Autenticación:** Todos los endpoints requieren token de autenticación en el header:
  ```
  Authorization: Bearer TOKEN
  ```

- **Permisos:** Los endpoints marcados con **(Admin)** requieren rol de administrador

- **IDs:** Reemplazar `:id`, `:productId`, etc. con valores reales de los objetos creados

- **Fechas:** Deben estar en formato ISO 8601: `YYYY-MM-DD`

- **Montos:** Deben ser números decimales: `1200.00`

### Para probar en Postman:
1. Crear una nueva colección
2. Configurar variables de entorno para la Base URL y Token
3. Seguir el flujo recomendado paso a paso
4. Guardar los IDs de respuesta para usar en siguientes requests

---

## 🚀 ¡Listo para Probar!

Este archivo contiene toda la información necesaria para probar completamente la API de Inventory Management. Sigue el flujo recomendado para obtener los mejores resultados.

**Información del archivo:**
- 📅 **Fecha de creación:** 10 de Enero de 2026
- 📝 **Versión:** 1.0
- ✅ **Estado:** Producción Ready