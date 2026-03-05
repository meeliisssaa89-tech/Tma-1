import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "../server/routes";
import { setupVite, serveStatic, log } from "../server/vite";
import { telegramBot } from "../server/telegram-bot";
import fetch from "node-fetch";
import { createServer } from "http";
import { startScheduledTasks } from "../server/scheduled-tasks";

// Load environment variables
import dotenv from "dotenv";
dotenv.config();

console.log("📦 DATABASE_URL:", process.env.DATABASE_URL); // للتأكد إنه اتقرأ

const app = express();
app.use(express.json({ limit: '50mb' })); // زيادة حد حجم JSON لدعم الصور
app.use(express.urlencoded({ extended: false, limit: '50mb' })); // زيادة حد حجم URL-encoded

// Get Replit domain for webhooks
const replitDomain = process.env.REPLIT_DEV_DOMAIN || process.env.REPLIT_DOMAINS;
const webAppUrl = replitDomain ? `https://${replitDomain}` : 'http://localhost:5000';
setInterval(() => {
  fetch(webAppUrl)
    .then(() => console.log("🔁 Self-ping successful"))
    .catch((err) => console.error("⚠️ Self-ping failed:", err));
}, 1000 * 60 * 5); // كل 5 دقائق

// Logging for /api routes
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }
      log(logLine);
    }
  });

  next();
});

(async () => {
  console.log("🔍 Environment check:");
  console.log("NODE_ENV:", process.env.NODE_ENV);
  console.log("BOT_TOKEN present:", !!process.env.BOT_TOKEN);

  const botToken = process.env.BOT_TOKEN;
  if (!botToken) {
    console.warn("⚠️ TELEGRAM_BOT_TOKEN not found");
    console.log("📝 Telegram bot features will be disabled");
  } else {
    console.log("✅ Telegram bot token loaded");
    console.log("🤖 Starts with:", botToken.substring(0, 10) + "...");
  }

  const server = await registerRoutes(app);

  if (botToken) {
    try {
      const webhookUrl = `${webAppUrl}/api/telegram/webhook`;

      console.log("🔄 Setting up Telegram bot...");

      if (process.env.VERCEL) {
        console.log("⏭️ Skipping webhook setup on Vercel build/start (should be handled elsewhere or via API)");
      } else {
        // Webhook
        const webhookResponse = await fetch(`https://api.telegram.org/bot${botToken}/setWebhook`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: webhookUrl,
            allowed_updates: ['message', 'callback_query']
          })
        });

        // Commands
        await fetch(`https://api.telegram.org/bot${botToken}/setMyCommands`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            commands: [
              { command: "start", description: "🚀 Start earning with TeleEarn" },
              { command: "help", description: "📚 Show help and commands" },
              { command: "stats", description: "📊 View your earnings stats" }
            ]
          })
        });

        // Menu Button
        await fetch(`https://api.telegram.org/bot${botToken}/setChatMenuButton`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            menu_button: {
              type: "web_app",
              text: "💰 Open TeleEarn",
              web_app: { url: webAppUrl }
            }
          })
        });

        const webhookResult = await webhookResponse.json();
        if (webhookResult.ok) {
          console.log("✅ Bot webhook set");
          console.log("🌐 Webhook URL:", webhookUrl);
          console.log("📱 Web App URL:", webAppUrl);
        } else {
          console.error("❌ Webhook error:", webhookResult.description);
        }
      }
    } catch (error) {
      console.error("❌ Telegram bot setup error:", error);
    }
  }

  // Global error handler
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });

  // Development vs Production
  if (app.get("env") === "development" && !process.env.VERCEL) {
    await setupVite(app, server);
  } else if (!process.env.VERCEL) {
    serveStatic(app);
  } else {
    // In Vercel, static files are handled by the platform via rewrites
    // But we still need to register routes
    console.log("🚀 Running on Vercel");
  }

  // Start server
  const port = process.env.PORT || 5000;
  if (!process.env.VERCEL) {
    server.listen({ port, host: "0.0.0.0", reusePort: true }, () => {
      log(`🚀 Server running on port ${port}`);

      // Start scheduled tasks
      startScheduledTasks();
    });
  }
})();

export default app;