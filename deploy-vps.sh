
#!/bin/bash

# =======================================
# Deployment Script for VPS
# =======================================

echo "🚀 Starting deployment..."

# Stop existing PM2 processes
echo "⏹️  Stopping existing processes..."
pm2 stop telegram-mini-app 2>/dev/null || true
pm2 delete telegram-mini-app 2>/dev/null || true

# Install dependencies
echo "📦 Installing dependencies..."
npm install --production=false

# Build the application
echo "🔨 Building application..."
npm run build

# Push database schema
echo "🗄️  Pushing database schema..."
npm run db:push

# Create logs directory if it doesn't exist
mkdir -p logs

# Start the application with PM2
echo "▶️  Starting application..."
pm2 start ecosystem.config.cjs --env production

# Save PM2 configuration
echo "💾 Saving PM2 configuration..."
pm2 save

# Setup PM2 startup script
echo "⚙️  Setting up PM2 startup..."
pm2 startup

echo "✅ Deployment completed!"
echo ""
echo "📊 Useful commands:"
echo "  pm2 logs telegram-mini-app    - View logs"
echo "  pm2 restart telegram-mini-app - Restart app"
echo "  pm2 stop telegram-mini-app    - Stop app"
echo "  pm2 monit                      - Monitor app"
