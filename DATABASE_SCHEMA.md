# Telegram Mini App - Database Schema Documentation

## Overview

This application uses PostgreSQL with Drizzle ORM. All tables are automatically created/synced using `npm run db:push`.

## Core Tables

### 1. **users**
- Primary user data with balances for multiple currencies
- Stores Telegram authentication info and referral tracking

```sql
-- Key columns:
-- points: earned points (integer)
-- usdBalance, egpBalance: in cents/piastres (integer)
-- investmentUsdBalance, investmentEgpBalance: separate investment balances
-- referralCode: unique 6-digit code per user
-- referredByCode, referredById: referral tracking
```

### 2. **app_tasks**
- App-based tasks users can complete
- Fields: name, description, url, reward, logoUrl, isActive

### 3. **link_tasks**
- Link-based tasks with external URLs
- Fields: title, description, url, reward, isActive

### 4. **ad_tasks**
- Ad watching configuration (global)
- pointsPerView, dailyLimit, cooldownSeconds, isActive
- Only one record in this table (global settings)

### 5. **task_completions**
- Tracks which tasks each user completed
- userId, taskType ("app" | "link"), taskId, completedAt

### 6. **quests**
- Quest definitions with progress tracking
- type: "invite_friends" | "watch_ads" | "complete_tasks"
- target: numeric goal, reward: points/currency

### 7. **quest_progress**
- User progress on each quest
- userId, questId, currentProgress, isCompleted

### 8. **referrals**
- Referral relationship tracking
- referrerId, referredId, referralCode, reward, createdAt

---

## Financial Tables

### 9. **withdrawal_requests**
- User withdrawal requests
- userId, amount (cents/piastres), currency ("usd" | "egp"), method, accountDetails, status

### 10. **deposit_requests**
- User deposit requests
- userId, amount, currency, method, status

### 11. **withdrawal_methods**
- Configurable withdrawal methods (admin managed)
- **NEW**: currency field for per-method currency types (USD, EGP, USDT, etc.)
- **NEW**: minAmount, maxAmount as TEXT to support decimals (0.10, 0.5, etc.)
- Fields: name, description, currency, minAmount, maxAmount, isActive

### 12. **deposit_methods**
- Configurable deposit methods (admin managed)
- Supports custom extra fields (text, email, file)
- minAmount, maxAmount as TEXT for decimal support

### 13. **exchange_rates**
- Conversion rates from points to currencies
- fromCurrency: "points", toCurrency: "usd" | "egp"
- rate: decimal as string for precision

---

## Investment Tables

### 14. **investment_packages**
- Investment package templates
- type: "own" (USD/EGP funded) | "points" (point funded)
- price, numberOfDays, rewardPerTask, rewardCurrency, adRewardPercentage

### 15. **user_investments**
- Active user investment subscriptions
- userId, packageId, startDate, endDate, isActive, tasksCompletedToday

---

## Settings Tables (Admin Configurable)

### 16. **support_settings**
- Floating support icon configuration
- telegramUsername: support contact Telegram handle

### 17. **withdrawal_channel_settings**
- Telegram bot notification settings
- botToken, channelId for withdrawal approval notifications

### 18. **points_exchange_settings** (NEW)
- Global points exchange minimum
- minimumPoints: global minimum for points exchange
- infoMessage: custom message to display to users

### 19. **withdrawal_info_settings** (NEW)
- Editable withdrawal information text
- infoText: "Minimum withdrawal: $1 USD | £50 EGP | Processing time: 1–3 business days"
- Updated in frontend dynamically

### 20. **exchange_rate_info_settings** (NEW)
- Editable exchange rate display text
- infoText: "20000 AD points = $2 USD | 200 points = £100 EGP"
- Updated in frontend dynamically

---

## Key Features

### Decimal Support
- `withdrawal_methods.minAmount` and `maxAmount` are TEXT type
- Allows: 0.10, 0.5, 1.5, etc.
- Stored as string to preserve precision

### Editable Frontend Text
- Two new settings tables for admin-customizable text
- Fetched by frontend every 60 seconds
- No redeployment needed to update texts

### Referral System
- Automatic 6-digit code generation per user
- Backend strips "r_" prefix from Telegram deep links
- Rewards: 500 points to referred user, 1000 points to referrer

### Multi-Currency
- Points (internal currency)
- USD (stored in cents: 100 = $1.00)
- EGP (stored in piastres: 100 = £1.00)
- Extensible to other currencies via withdrawal_methods

---

## Deployment Steps

### 1. Initialize Database
```bash
# Sync schema with database
npm run db:push
```

### 2. Set Environment Variables
```bash
# Required
DATABASE_URL=postgresql://user:password@host/dbname
BOT_TOKEN=your_telegram_bot_token
SESSION_SECRET=your_random_secret

# Optional (for Replit deployment)
WEBHOOK_URL=https://your-domain.replit.dev/api/telegram/webhook
REPLIT_DEV_DOMAIN=your-domain.replit.dev
```

### 3. Deploy
```bash
# Production build
npm run build

# Start with PM2
pm2 start ecosystem.config.cjs --env production

# Or with Node directly
npm start
```

---

## API Endpoints - Settings Management

### Withdrawal Info (NEW)
- GET `/api/withdrawal-info-settings` - Public (frontend)
- GET `/api/admin/withdrawal-info-settings` - Admin
- POST `/api/admin/withdrawal-info-settings` - Update {infoText}

### Exchange Rate Info (NEW)
- GET `/api/exchange-rate-info-settings` - Public (frontend)
- GET `/api/admin/exchange-rate-info-settings` - Admin
- POST `/api/admin/exchange-rate-info-settings` - Update {infoText}

### Withdrawal Methods
- GET `/api/admin/withdrawal-methods` - List all
- POST `/api/admin/withdrawal-methods` - Create {name, description, currency, minAmount, maxAmount, isActive}
- DELETE `/api/admin/withdrawal-methods/:id` - Delete

### Points Exchange
- GET `/api/points-exchange-settings` - Public
- GET `/api/admin/points-exchange-settings` - Admin
- POST `/api/admin/points-exchange-settings` - Update {minimumPoints, infoMessage}

---

## Database URL Format

### Neon PostgreSQL
```
postgresql://[user]:[password]@[host]/[database]?sslmode=require
```

### Local Development
```
postgresql://postgres:password@localhost/heliumdb?sslmode=disable
```

### Environment Variable Setup
Store in `.env.local` or server environment:
```
DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
BOT_TOKEN="123456789:ABCDEFGhijklmnopqrstuvwxyz"
SESSION_SECRET="your-secure-random-string"
```

---

## Migration Strategy

All migrations are managed by Drizzle. To apply changes:

```bash
# Safe sync (recommended)
npm run db:push

# Force push if schema is out of sync
npm run db:push --force
```

**Never manually create migrations** - Drizzle handles all schema synchronization.

---

## Troubleshooting

### "DATABASE_URL not found"
- Ensure environment variable is set before running
- For Replit: Set in Secrets tab
- For PM2: Add to ecosystem.config.cjs env

### "Table already exists"
- Safe to ignore, means schema is already synced
- Run `npm run db:push` to verify all tables

### Withdrawal notifications not sending
- Check BOT_TOKEN is valid
- Verify bot is admin in the Telegram channel
- Channel ID format: -1002xxxxxx (with minus sign)

---

## Summary of All 20+ Tables

| # | Table | Purpose |
|---|-------|---------|
| 1 | users | Core user data |
| 2 | app_tasks | App-based tasks |
| 3 | link_tasks | Link-based tasks |
| 4 | ad_tasks | Ad watching settings |
| 5 | task_completions | Task completion tracking |
| 6 | quests | Quest definitions |
| 7 | quest_progress | User quest progress |
| 8 | referrals | Referral tracking |
| 9 | withdrawal_requests | Withdrawal requests |
| 10 | deposit_requests | Deposit requests |
| 11 | withdrawal_methods | Withdrawal channels (admin) |
| 12 | deposit_methods | Deposit channels (admin) |
| 13 | exchange_rates | Points conversion rates |
| 14 | investment_packages | Investment templates |
| 15 | user_investments | Active investments |
| 16 | support_settings | Support contact info |
| 17 | withdrawal_channel_settings | Telegram bot settings |
| 18 | points_exchange_settings | Points exchange limits |
| 19 | withdrawal_info_settings | Withdrawal display text |
| 20 | exchange_rate_info_settings | Exchange rate display text |

