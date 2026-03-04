module.exports = {
  apps: [
    {
      name: "telegram-mini-app",
      script: "dist/index.js",
      instances: 1,
      exec_mode: "cluster",
      watch: false,
      ignore_watch: ["node_modules", "dist", ".git", "logs"],

      // Environment variables - will use .env file
      env_production: {
        NODE_ENV: "production",
        PORT: 5000
      },

      // Logging
      error_file: "logs/err.log",
      out_file: "logs/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,

      // Auto-restart configuration
      autorestart: true,
      max_memory_restart: "500M",
      min_uptime: "10s",
      max_restarts: 10,
      restart_delay: 4000,

      // Process management
      listen_timeout: 10000,
      kill_timeout: 5000,

      // Load .env file
      env_file: ".env"
    }
  ]
};