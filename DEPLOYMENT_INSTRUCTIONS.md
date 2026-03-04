
# 🚀 دليل النشر على VPS

## المتطلبات الأساسية

- VPS مع Ubuntu 20.04+ أو CentOS 7+
- Node.js 18+
- قاعدة بيانات PostgreSQL (Neon أو AWS RDS أو محلية)
- اسم نطاق (Domain) مع SSL

## خطوات النشر

### 1. تجهيز السيرفر

```bash
# تحديث النظام
sudo apt update && sudo apt upgrade -y

# تثبيت Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# تثبيت PM2 عالمياً
sudo npm install -g pm2

# تثبيت Git
sudo apt install -y git
```

### 2. رفع الكود

```bash
# استنساخ المشروع (أو رفع الملفات)
git clone <repository-url>
cd telegram-mini-app

# أو رفع الملفات عبر SCP
# scp -r ./telegram-mini-app user@server-ip:/path/to/app
```

### 3. إعداد المتغيرات البيئية

```bash
# نسخ ملف .env
cp .env.example .env

# تحرير الملف بالقيم الصحيحة
nano .env
```

املأ المتغيرات التالية:

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
BOT_TOKEN=your_actual_bot_token
WEBHOOK_URL=https://yourdomain.com/api/telegram/webhook
SESSION_SECRET=generate_random_32_character_string
```

### 4. تشغيل سكريبت النشر

```bash
# جعل السكريبت قابل للتنفيذ
chmod +x deploy-vps.sh

# تشغيل السكريبت
./deploy-vps.sh
```

### 5. إعداد Nginx (اختياري لكن موصى به)

```bash
# تثبيت Nginx
sudo apt install -y nginx

# إنشاء ملف إعداد
sudo nano /etc/nginx/sites-available/telegram-app
```

محتوى ملف Nginx:

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://0.0.0.0:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

تفعيل الإعداد:

```bash
sudo ln -s /etc/nginx/sites-available/telegram-app /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 6. إعداد SSL مع Let's Encrypt

```bash
# تثبيت Certbot
sudo apt install -y certbot python3-certbot-nginx

# الحصول على شهادة SSL
sudo certbot --nginx -d yourdomain.com

# التجديد التلقائي
sudo certbot renew --dry-run
```

## الأوامر المفيدة

```bash
# عرض السجلات
pm2 logs telegram-mini-app

# إعادة التشغيل
pm2 restart telegram-mini-app

# إيقاف التطبيق
pm2 stop telegram-mini-app

# مراقبة الأداء
pm2 monit

# حفظ قائمة العمليات
pm2 save

# عرض معلومات التطبيق
pm2 info telegram-mini-app
```

## تحديث التطبيق

```bash
# سحب آخر التحديثات
git pull origin main

# تشغيل سكريبت النشر مرة أخرى
./deploy-vps.sh
```

## استكشاف الأخطاء

1. **التطبيق لا يبدأ:**
   - تحقق من السجلات: `pm2 logs telegram-mini-app`
   - تحقق من ملف `.env`

2. **قاعدة البيانات لا تتصل:**
   - تحقق من `DATABASE_URL`
   - تأكد من أن قاعدة البيانات تقبل الاتصالات الخارجية

3. **Webhook لا يعمل:**
   - تحقق من `WEBHOOK_URL` في `.env`
   - تأكد من أن SSL مفعّل
   - تحقق من لوجات Telegram Bot

## الأمان

- استخدم جدار ناري (UFW):
  ```bash
  sudo ufw allow 22
  sudo ufw allow 80
  sudo ufw allow 443
  sudo ufw enable
  ```

- قم بتغيير `SESSION_SECRET` بانتظام
- احتفظ بنسخ احتياطية من قاعدة البيانات
- راقب السجلات بانتظام
