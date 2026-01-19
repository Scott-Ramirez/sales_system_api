module.exports = {
  apps: [
    {
      name: 'sales-system-api',
      script: 'dist/main.js',
      cwd: '/home/scott/apps/sales-system-api',
      instances: 'max', // Usa todos los cores disponibles
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
        DB_HOST: 'localhost',
        DB_PORT: 3306,
        DB_USERNAME: 'inventory_user',
        DB_PASSWORD: 'SecurePassword123!',
        DB_DATABASE: 'inventory_system',
        JWT_SECRET: 'super-secret-jwt-key-change-in-production-256-bits-long',
        JWT_EXPIRATION: '24h',
        API_PREFIX: 'api',
        UPLOAD_PATH: '/home/scott/data/uploads',
        UPLOAD_PRODUCTS_PATH: '/home/scott/data/uploads/products',
        API_URL: 'http://scottserver.local',
        CORS_ORIGIN: 'http://scottserver.local,http://localhost:3000',
      },
      // Configuración de logs usando estructura de Scott
      log_file: '/home/scott/logs/sales-api-combined.log',
      out_file: '/home/scott/logs/sales-api-out.log',
      error_file: '/home/scott/logs/sales-api-error.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      
      // Configuración de reinicio automático
      max_memory_restart: '1G',
      autorestart: true,
      watch: false,
      max_restarts: 10,
      min_uptime: '10s',
      
      // Variables de entorno adicionales
      source_map_support: true,
      instance_var: 'INSTANCE_ID'
    }
  ],
  
  // Configuración para deployment
  deploy: {
    production: {
      user: 'scott',
      host: 'scottserver',
      ref: 'origin/main',
      repo: 'https://github.com/Scott-Ramirez/sales_system_api.git',
      path: '/home/scott/apps/sales-system-api',
      'post-deploy': 'npm install && npm run build && pm2 reload ecosystem.config.js --env production'
    }
  }
};