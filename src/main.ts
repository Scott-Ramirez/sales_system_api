import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS para desarrollo
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Prefijo global de la API
  app.setGlobalPrefix(process.env.API_PREFIX || 'api');

  // Validación global de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Elimina propiedades no definidas en el DTO
      forbidNonWhitelisted: true, // Lanza error si hay propiedades extras
      transform: true, // Transforma los tipos automáticamente
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle('API de Gestión de Inventario')
    .setDescription('API REST para sistema de gestión de inventario, ventas y productos')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Ingrese el token JWT',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Auth', 'Autenticación y autorización')
    .addTag('Users', 'Gestión de usuarios')
    .addTag('Categories', 'Gestión de categorías')
    .addTag('Products', 'Gestión de productos')
    .addTag('Inventory', 'Gestión de inventario')
    .addTag('Sales', 'Gestión de ventas')
    .addTag('Purchases', 'Gestión de compras')
    .addTag('Suppliers', 'Gestión de proveedores')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document, {
    customSiteTitle: 'API Inventario - Documentación',
    customCss: '.swagger-ui .topbar { display: none }',
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0'); // Escuchar en todas las interfaces
  
  console.log(`
  ╔═══════════════════════════════════════════╗
  ║      🚀 API de Inventario Iniciada        ║
  ╠═══════════════════════════════════════════╣
  ║   Entorno: ${process.env.NODE_ENV?.toUpperCase() || 'DEVELOPMENT'}                    ║
  ║   Puerto:  ${port}                           ║
  ║   URL:     http://localhost:${port}          ║
  ║   API:     http://localhost:${port}/api      ║
  ║   Docs:    http://localhost:${port}/api-docs ║
  ╠═══════════════════════════════════════════╣
  `);
}

bootstrap();