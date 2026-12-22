// PM2 Process Manager Configuration for Fragpedia 2 Backend
module.exports = {
  apps: [
    {
      name: 'fragpedia-backend',
      script: 'src/index.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
        PORT: 3001,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      out_file: './logs/pm2-out.log',
      error_file: './logs/pm2-error.log',
      merge_logs: true,
      max_memory_restart: '1G',
      pmx: true,
      wait_ready: true,
      listen_timeout: 10000,
      kill_timeout: 5000,
      autorestart: true,
      max_restarts: 10,
      min_uptime: '30s',
      source_map_support: true,
    },
  ],
  deploy: {
    production: {
      user: 'nodejs',
      host: 'your-production-host',
      ref: 'origin/main',
      repo: 'git@github.com:your-org/fragpedia-backend.git',
      path: '/var/www/fragpedia-backend',
      'pre-deploy-local': '',
      'post-deploy': 'npm ci --only=production && npm run migrate && pm2 reload ecosystem.config.js --env production',
      'pre-setup': '',
    },
  },
};