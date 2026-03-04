# Deployment Guide - Telegram Mini App

## Prerequisites

- Node.js 18+
- PostgreSQL database (Neon, AWS RDS, or self-hosted)
- Telegram Bot Token (from @BotFather)
- PM2 (for production)

## Quick Start

### 1. Clone & Install
```bash
git clone <repo>
cd telegram-mini-app
npm install
```

### 2. Setup Environment
```bash
# Copy template
cp .env.example .env.production

# Edit with your values
nano .env.production
```

Required variables:
- `DATABASE_URL` - PostgreSQL connection string
- `BOT_TOKEN` - Telegram bot token
- `SESSION_SECRET` - Random secure string (min 32 chars)

### 3. Initialize Database
```bash
# Set environment variable
export DATABASE_URL="your_database_url"

# Sync Drizzle schema
npm run db:push
```

### 4. Build
```bash
npm run build
```

### 5. Deploy with PM2

#### Single Instance
```bash
pm2 start ecosystem.config.cjs --env production
```

#### Multiple Instances (Cluster Mode)
```bash
# Edit ecosystem.config.cjs to set instances: "max"
pm2 start ecosystem.config.cjs -i max --env production
```

#### View Logs
```bash
pm2 logs telegram-mini-app
```

#### Restart
```bash
pm2 restart telegram-mini-app
```

---

## Environment Variables

### Database
```
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
```

### Telegram Bot
```
BOT_TOKEN=123456789:ABCDEFGhijklmnopqrstuvwxyz1234567890
```

### Security
```
SESSION_SECRET=your_random_secure_string_at_least_32_characters_long
```

### Deployment (Replit)
```
REPLIT_DEV_DOMAIN=your-project.replit.dev
REPLIT_DOMAINS=your-project.replit.dev
WEBHOOK_URL=https://your-project.replit.dev/api/telegram/webhook
```

---

## Database Setup

### Neon PostgreSQL (Recommended)
1. Create account at https://neon.tech
2. Create project and database
3. Copy connection string:
   ```
   postgresql://[user]:[password]@[host].c.neon.tech/[database]
   ```

### AWS RDS
1. Create RDS PostgreSQL instance
2. Connection string format:
   ```
   postgresql://admin:password@db.xxxxx.us-east-1.rds.amazonaws.com:5432/dbname
   ```

### Local Development
```
postgresql://postgres:password@localhost:5432/telegram_miniapp
```

---

## Deploy to Server (SSH)

### Using PM2 Deploy
1. Update `ecosystem.config.cjs` with server details:
   ```javascript
   deploy: {
     production: {
       user: "nodejs",
       host: "your-server.com",
       ref: "origin/main",
       repo: "git@github.com:your-org/repo.git",
       path: "/var/www/telegram-app"
     }
   }
   ```

2. Deploy:
   ```bash
   pm2 deploy ecosystem.config.cjs production setup
   pm2 deploy ecosystem.config.cjs production
   ```

### Manual SSH Deploy
```bash
# SSH into server
ssh user@server.com

# Clone repo
git clone <repo>
cd telegram-mini-app

# Install
npm install

# Setup env
nano .env.production

# Build
npm run build

# Start
pm2 start ecosystem.config.cjs --env production
```

---

## Admin Setup

### Access Admin Panel
- URL: `https://your-domain/admin`
- Requires one authenticated user to be admin

### Configure Settings
1. **Wallet Settings**
   - Withdrawal methods (name, currency, min/max amounts)
   - Deposit methods
   - Exchange rates
   - Global points exchange minimum

2. **Text Settings (NEW)**
   - Withdrawal info text
   - Exchange rate display text
   - Support Telegram username

3. **Withdrawal Notifications (NEW)**
   - Bot token
   - Channel ID
   - Auto-sends when approving withdrawals

---

## Telegram Bot Setup

### 1. Create Bot with @BotFather
```
/newbot
→ Enter bot name: "MoneyAd Bot"
→ Enter username: "money_ad_bot"
→ Get BOT_TOKEN
```

### 2. Set Webhook
```bash
curl -X POST https://api.telegram.org/bot[BOT_TOKEN]/setWebhook \
  -d url="https://your-domain.com/api/telegram/webhook"
```

### 3. Setup Commands
```bash
curl -X POST https://api.telegram.org/bot[BOT_TOKEN]/setMyCommands \
  -H "Content-Type: application/json" \
  -d '{
    "commands": [
      {"command": "start", "description": "Start the app"},
      {"command": "help", "description": "Get help"},
      {"command": "stats", "description": "View your stats"}
    ]
  }'
```

### 4. Create Mini App Button
In @BotFather:
```
/mybots
→ Select your bot
→ Bot Settings
→ Menu button
→ Web App
→ Enter: https://your-domain.com
```

---

## Monitoring & Maintenance

### Check Status
```bash
pm2 status
```

### View Real-time Logs
```bash
pm2 logs telegram-mini-app --lines 100 --follow
```

### Memory Usage
```bash
pm2 monit
```

### Restart on Crash
```bash
pm2 save
pm2 startup
```

### Update Code
```bash
cd /var/www/telegram-app
git pull origin main
npm install
npm run build
pm2 restart telegram-mini-app
```

---

## Troubleshooting

### Bot Not Responding
- Check BOT_TOKEN is correct
- Verify webhook URL is accessible
- Check server logs: `pm2 logs`

### Database Connection Error
- Test connection: `psql $DATABASE_URL`
- Verify DATABASE_URL format
- Check firewall rules

### Withdrawals Not Notifying
- Verify withdrawal_channel_settings in database
- Check bot is admin in channel
- Review logs: `pm2 logs`

### Users Can't Connect
- Check WEBHOOK_URL is correct
- Verify firewall allows 443
- Test: `curl https://your-domain.com/health`

---

## Scaling

### Horizontal Scaling
Use environment variables to deploy multiple instances:
```bash
instances: "max"  # Uses all CPU cores
```

### Database Optimization
- Enable connection pooling in DATABASE_URL
- For Neon: already included
- For RDS: use RDS Proxy

### Caching
- Implement Redis for session store (optional)
- Current: uses PostgreSQL session store

---

## Backup & Recovery

### Backup Database
```bash
# Neon automatic backups (7-day retention)

# Manual backup
pg_dump $DATABASE_URL > backup.sql
```

### Restore Database
```bash
psql $DATABASE_URL < backup.sql
```

---

## Final Checklist

- [ ] Database provisioned and connected
- [ ] Telegram bot created with token
- [ ] Webhook URL configured
- [ ] Environment variables set
- [ ] Build succeeds: `npm run build`
- [ ] Schema synced: `npm run db:push`
- [ ] PM2 started: `pm2 start ecosystem.config.cjs`
- [ ] Admin panel accessible
- [ ] Test withdrawal approval → notification sent
- [ ] Monitor logs for errors

