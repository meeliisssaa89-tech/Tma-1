import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertAppTaskSchema, 
  insertLinkTaskSchema, 
  insertWithdrawalRequestSchema,
  insertQuestSchema,
  insertDepositMethodSchema,
  insertWithdrawalMethodSchema,
  insertExchangeRateSchema,
  insertInvestmentPackageSchema,
  insertDepositRequestSchema,
  referrals,
  mandatoryChannels
} from "@shared/schema";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import crypto from "crypto";
import {
  initializeAdminUser,
  validateAdminLogin,
  createAdminSession,
  validateAdminSession,
  setup2FA,
  enable2FA,
  verify2FASession,
  destroyAdminSession,
  requiresFullAuth,
  verify2FACode
} from "./admin-auth";

// Rate limiting configurations - تخفيف للسماح بـ 1000+ مستخدم/دقيقة
const authLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // 100 requests per IP per minute (كافي لـ 1000+ مستخدم)
  message: "Too many authentication attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // لا تحسب الطلبات الناجحة
});

const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 300, // 300 requests per minute (أكثر تساهلاً)
  message: "Too many requests, please slow down.",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

const adLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // 100 ad requests per minute (إزالة التحديد الصارم)
  message: "Too many ad requests, please wait.",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
});

const withdrawalLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 withdrawal requests per hour (زيادة قليلة)
  message: "Too many withdrawal requests, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Telegram initData validation function
function validateTelegramWebAppData(initData: string, botToken: string): boolean {
  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    if (!hash) return false;

    urlParams.delete('hash');
    
    const dataCheckString = Array.from(urlParams.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');

    const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
    const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

    return calculatedHash === hash;
  } catch (error) {
    console.error("Telegram data validation error:", error);
    return false;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Apply general API rate limiting to all /api routes
  app.use("/api", apiLimiter);

  // Initialize admin user on startup
  await initializeAdminUser();

  // Admin Authentication Routes - Secure paths
  app.post("/api/darkcode-auth/login", authLimiter, async (req, res) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ success: false, error: "البريد وكلمة المرور مطلوبان" });
      }

      const result = await validateAdminLogin(email, password);
      
      if (!result.success) {
        return res.status(401).json({ success: false, error: result.error });
      }

      const sessionToken = await createAdminSession(result.admin.id, !result.requiresTwoFactor);
      
      res.json({
        success: true,
        sessionToken,
        requiresTwoFactor: result.requiresTwoFactor,
        twoFactorEnabled: result.admin.twoFactorEnabled,
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ success: false, error: "حدث خطأ في النظام" });
    }
  });

  app.post("/api/darkcode-auth/verify-2fa", async (req, res) => {
    try {
      const { sessionToken, code } = req.body;
      
      if (!sessionToken || !code) {
        return res.status(400).json({ success: false, error: "البيانات غير مكتملة" });
      }

      const verified = await verify2FASession(sessionToken, code);
      
      if (verified) {
        res.json({ success: true });
      } else {
        res.status(401).json({ success: false, error: "الرمز غير صحيح" });
      }
    } catch (error) {
      console.error("2FA verification error:", error);
      res.status(500).json({ success: false, error: "حدث خطأ" });
    }
  });

  app.post("/api/darkcode-auth/validate", async (req, res) => {
    try {
      const { sessionToken } = req.body;
      
      if (!sessionToken) {
        return res.json({ authenticated: false });
      }

      const result = await requiresFullAuth(sessionToken);
      
      if (!result.authenticated) {
        return res.json({ authenticated: false });
      }

      res.json({
        authenticated: true,
        requires2FA: result.requires2FA,
        twoFactorEnabled: result.admin?.twoFactorEnabled || false,
      });
    } catch (error) {
      console.error("Session validation error:", error);
      res.json({ authenticated: false });
    }
  });

  app.post("/api/darkcode-auth/setup-2fa", async (req, res) => {
    try {
      const { sessionToken } = req.body;
      const { valid, admin } = await validateAdminSession(sessionToken);
      
      if (!valid || !admin) {
        return res.status(401).json({ success: false, error: "غير مصرح" });
      }

      const { secret, qrCode } = await setup2FA(admin.id);
      res.json({ success: true, qrCode, secret });
    } catch (error) {
      console.error("2FA setup error:", error);
      res.status(500).json({ success: false, error: "حدث خطأ" });
    }
  });

  app.post("/api/darkcode-auth/enable-2fa", async (req, res) => {
    try {
      const { sessionToken, code } = req.body;
      const { valid, admin } = await validateAdminSession(sessionToken);
      
      if (!valid || !admin) {
        return res.status(401).json({ success: false, error: "غير مصرح" });
      }

      const enabled = await enable2FA(admin.id, code);
      
      if (enabled) {
        res.json({ success: true });
      } else {
        res.status(400).json({ success: false, error: "الرمز غير صحيح" });
      }
    } catch (error) {
      console.error("2FA enable error:", error);
      res.status(500).json({ success: false, error: "حدث خطأ" });
    }
  });

  app.post("/api/darkcode-auth/verify-action", async (req, res) => {
    try {
      const { sessionToken, code } = req.body;
      const { valid, admin } = await validateAdminSession(sessionToken);
      
      if (!valid || !admin) {
        return res.status(401).json({ success: false, error: "غير مصرح" });
      }

      if (!admin.twoFactorEnabled) {
        return res.json({ success: true });
      }

      const verified = await verify2FACode(admin.id, code);
      res.json({ success: verified });
    } catch (error) {
      console.error("Action verification error:", error);
      res.status(500).json({ success: false });
    }
  });

  app.post("/api/darkcode-auth/logout", async (req, res) => {
    try {
      const { sessionToken } = req.body;
      if (sessionToken) {
        await destroyAdminSession(sessionToken);
      }
      res.json({ success: true });
    } catch (error) {
      res.json({ success: true });
    }
  });

  // Admin routes protection middleware
  const adminAuthMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const sessionToken = req.headers["x-admin-session"] as string;
    
    if (!sessionToken) {
      return res.status(401).json({ message: "غير مصرح - يرجى تسجيل الدخول" });
    }

    const result = await requiresFullAuth(sessionToken);
    
    if (!result.authenticated) {
      return res.status(401).json({ message: "الجلسة منتهية - يرجى تسجيل الدخول مجدداً" });
    }

    if (result.requires2FA) {
      return res.status(403).json({ message: "يرجى إكمال التحقق بخطوتين" });
    }

    (req as any).admin = result.admin;
    next();
  };

  // Auth/User routes
  app.post("/api/auth/telegram", authLimiter, async (req, res) => {
    try {
      const { telegramId, username, firstName, lastName, referralCode, initData } = req.body;

      // Validate Telegram initData - تحذير فقط، لا رفض للطلب
      if (initData && process.env.BOT_TOKEN) {
        const isValid = validateTelegramWebAppData(initData, process.env.BOT_TOKEN);
        if (!isValid) {
          console.warn("⚠️ Suspicious login attempt - Invalid initData from IP:", req.ip, "TelegramID:", telegramId);
          // لا نرفض الطلب - فقط نسجل التحذير
        }
      }

      console.log("Auth attempt for:", { telegramId, username, firstName, referralCode });

      let user = await storage.getUserByTelegramId(telegramId);

      if (!user) {
        console.log("Creating new user...");
        const userReferralCode = await storage.generateUniqueReferralCode();

        // Handle referral processing
        let referredByCode = null;
        let referredById = null;
        let startingPoints = 0;

        if (referralCode && referralCode.length > 0) {
          // Remove any prefix (r_, ref_, etc.) and validate
          let cleanedCode = referralCode;
          if (referralCode.startsWith('r_')) {
            cleanedCode = referralCode.substring(2);
          } else if (referralCode.startsWith('ref_')) {
            cleanedCode = referralCode.substring(4);
          }
          
          console.log("Processing referral code:", referralCode, "cleaned:", cleanedCode);

          // Find referrer by referral code
          const referrer = await storage.getUserByReferralCode(cleanedCode);
          if (referrer) {
            console.log("Found referrer:", referrer.id, "code:", referrer.referralCode);
            referredByCode = cleanedCode;
            referredById = referrer.id;
            startingPoints = 500; // Welcome bonus for referred users
          } else {
            console.log("Referrer not found with code:", cleanedCode);
          }
        }

        user = await storage.createUser({
          telegramId: telegramId.toString(),
          username: username || `user_${telegramId}`,
          firstName: firstName || "User",
          lastName: lastName || null,
          points: startingPoints,
          coinBalance: 0,
          usdBalance: 0,
          egpBalance: 0,
          adsWatchedToday: 0,
          lastAdWatch: null,
          referralCode: userReferralCode,
          referredByCode: referredByCode,
          referredById: referredById
        });

        console.log("New user created:", user.id, "with referral code:", userReferralCode);

        // Process referral rewards
        if (referredById) {
          try {
            const referrer = await storage.getUser(referredById);
            if (referrer) {
              // Check if referral already exists to prevent duplicates
              const existingReferrals = await storage.getUserReferrals(referrer.id);
              const alreadyReferred = existingReferrals.find(r => r.referredId === user.id);

              if (!alreadyReferred) {
                // Create referral record with points earned
                const referralRecord = await storage.createReferral(referrer.id, user.id);
                console.log(`Created referral record:`, referralRecord);

                // Give bonus points to referrer
                const updatedReferrer = await storage.updateUser(referrer.id, {
                  points: referrer.points + 500
                });
                console.log(`Updated referrer ${referrer.id} points: ${referrer.points} → ${updatedReferrer?.points}`);

                console.log(`✅ Referral successful! Referrer ${referrer.id} got 500 points (total: ${updatedReferrer?.points}), New user ${user.id} got 500 points (total: ${user.points})`);
              } else {
                console.log("⚠️ Referral already exists - skipping duplicate");
              }
            } else {
              console.log(`⚠️ Referrer with ID ${referredById} not found`);
            }
          } catch (e) {
            console.error("❌ Error processing referral rewards:", e);
          }
        }
      } else {
        console.log("Existing user found:", user.id);
      }

      res.json({ user });
    } catch (error) {
      console.error("Authentication error:", error);
      res.status(500).json({ message: "Authentication failed", error: error.message });
    }
  });

  app.get("/api/user/:id", async (req, res) => {
    try {
      const user = await storage.getUser(parseInt(req.params.id));
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ user });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Task routes
  app.get("/api/tasks/app", async (req, res) => {
    try {
      const tasks = await storage.getAppTasks();
      res.json({ tasks });
    } catch (error) {
      res.status(500).json({ message: "Failed to get app tasks" });
    }
  });

  app.get("/api/tasks/link", async (req, res) => {
    try {
      const tasks = await storage.getLinkTasks();
      res.json({ tasks });
    } catch (error) {
      res.status(500).json({ message: "Failed to get link tasks" });
    }
  });

  app.get("/api/tasks/ad", async (req, res) => {
    try {
      const settings = await storage.getAdTaskSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get ad settings" });
    }
  });

  app.post("/api/tasks/app", async (req, res) => {
    try {
      const taskData = insertAppTaskSchema.parse(req.body);
      const task = await storage.createAppTask(taskData);
      res.json({ task });
    } catch (error) {
      res.status(400).json({ message: "Invalid task data" });
    }
  });

  app.post("/api/tasks/link", async (req, res) => {
    try {
      const taskData = insertLinkTaskSchema.parse(req.body);
      const task = await storage.createLinkTask(taskData);
      res.json({ task });
    } catch (error) {
      res.status(400).json({ message: "Invalid task data" });
    }
  });

  app.delete("/api/tasks/app/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteAppTask(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json({ message: "Task deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  app.delete("/api/tasks/link/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteLinkTask(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json({ message: "Task deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  // Task completion routes
  app.post("/api/tasks/complete", async (req, res) => {
    try {
      const { userId, taskType, taskId } = req.body;

      // Check if already completed
      const existingCompletion = await storage.getTaskCompletion(userId, taskType, taskId);
      if (existingCompletion) {
        return res.status(400).json({ message: "Task already completed" });
      }

      // Get task details for reward
      let reward = 0;
      if (taskType === "app") {
        const tasks = await storage.getAppTasks();
        const task = tasks.find(t => t.id === taskId);
        reward = task?.reward || 0;
      } else if (taskType === "link") {
        const tasks = await storage.getLinkTasks();
        const task = tasks.find(t => t.id === taskId);
        reward = task?.reward || 0;
      }

      // Create completion
      await storage.createTaskCompletion(userId, taskType, taskId);

      // Update user points
      const user = await storage.getUser(userId);
      if (user) {
        await storage.updateUser(userId, { points: user.points + reward });
      }

      res.json({ message: "Task completed", reward });
    } catch (error) {
      res.status(500).json({ message: "Failed to complete task" });
    }
  });

  app.get("/api/tasks/completions/:userId", async (req, res) => {
    try {
      const completions = await storage.getUserTaskCompletions(parseInt(req.params.userId));
      res.json({ completions });
    } catch (error) {
      res.status(500).json({ message: "Failed to get completions" });
    }
  });

  // Daily reward routes
  app.get("/api/daily-reward/status/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const today = new Date();
      const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD format

      // Parse last claim date from referredById field if it contains daily reward data
      let lastClaimDate = null;
      let currentStreak = 1;

      if (user.referredById && typeof user.referredById === 'string' && user.referredById.startsWith('daily_')) {
        const parts = user.referredById.split('_');
        if (parts.length >= 3) {
          lastClaimDate = parts[1]; // YYYY-MM-DD format
          currentStreak = parseInt(parts[2]) || 1;
        }
      }

      // Check if user can claim today
      const canClaim = !lastClaimDate || lastClaimDate !== todayStr;

      // Calculate what the new streak would be if they claim today
      let nextStreak = currentStreak;
      if (canClaim && lastClaimDate) {
        const lastDate = new Date(lastClaimDate);
        const todayDate = new Date(todayStr);
        const daysDiff = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDiff === 1) {
          // Consecutive day
          nextStreak = Math.min(currentStreak + 1, 7);
        } else if (daysDiff > 1) {
          // Streak broken, reset to day 1
          nextStreak = 1;
        }
      } else if (canClaim && !lastClaimDate) {
        // First time claiming
        nextStreak = 1;
      }

      const nextReward = nextStreak * 100;

      res.json({
        canClaim,
        streak: currentStreak,
        nextReward,
        lastClaimDate
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get daily reward status" });
    }
  });

  app.post("/api/daily-reward/claim", async (req, res) => {
    try {
      const { userId } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const today = new Date();
      const todayStr = today.toISOString().split('T')[0]; // YYYY-MM-DD format

      // Parse current daily reward data
      let lastClaimDate = null;
      let currentStreak = 1;

      if (user.referredById && typeof user.referredById === 'string' && user.referredById.startsWith('daily_')) {
        const parts = user.referredById.split('_');
        if (parts.length >= 3) {
          lastClaimDate = parts[1];
          currentStreak = parseInt(parts[2]) || 1;
        }
      }

      // Check if already claimed today
      if (lastClaimDate === todayStr) {
        return res.status(400).json({ message: "تم استلام المكافأة اليوم بالفعل" });
      }

      // Calculate new streak
      let newStreak = 1;
      if (lastClaimDate) {
        const lastDate = new Date(lastClaimDate);
        const todayDate = new Date(todayStr);
        const daysDiff = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDiff === 1) {
          // Consecutive day
          newStreak = Math.min(currentStreak + 1, 7);
        } else {
          // Streak broken or first claim
          newStreak = 1;
        }
      }

      const reward = newStreak * 100;
      const oldPoints = user.points;
      const newPoints = user.points + reward;

      console.log(`Daily reward claim: User ${userId}, old points: ${oldPoints}, reward: ${reward}, new points: ${newPoints}`);

      // Update user with new points and daily reward data in a single transaction
      await storage.updateUser(userId, {
        points: newPoints,
        referredBy: `daily_${todayStr}_${newStreak}` // Store: daily_YYYY-MM-DD_streak
      });

      // Verify the update was successful with fresh data
      const verifyUser = await storage.getUser(userId);
      console.log(`After update verification: User ${userId} points: ${verifyUser?.points}`);

      if (!verifyUser || verifyUser.points !== newPoints) {
        console.error(`Points update failed! Expected: ${newPoints}, Got: ${verifyUser?.points}`);
        return res.status(500).json({ message: "فشل في تحديث النقاط" });
      }

      res.json({ 
        message: "تم استلام المكافأة اليومية بنجاح", 
        reward, 
        streak: newStreak,
        user: verifyUser,
        oldPoints,
        newPoints: verifyUser.points,
        success: true
      });
    } catch (error) {
      console.error("Daily reward claim error:", error);
      res.status(500).json({ message: "فشل في استلام المكافأة اليومية" });
    }
  });

  // Ad watching - بدون rate limiting إضافي (cooldown 10 ثواني كافي)
  app.post("/api/ads/watch", async (req, res) => {
    try {
      const { userId } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const adSettings = await storage.getAdTaskSettings();

      // Check daily limit
      if (user.adsWatchedToday >= adSettings.dailyLimit) {
        return res.status(400).json({ message: "Daily limit reached" });
      }

      // Check cooldown (15 seconds)
      if (user.lastAdWatch) {
        const cooldownMs = 15 * 1000; // 15 seconds in milliseconds
        const timeSinceLastAd = Date.now() - user.lastAdWatch.getTime();
        if (timeSinceLastAd < cooldownMs) {
          return res.status(400).json({ message: "Cooldown active" });
        }
      }

      const newAdsWatched = user.adsWatchedToday + 1;
      let updateData: any = {
        points: user.points + adSettings.pointsPerView,
        adsWatchedToday: newAdsWatched,
        lastAdWatch: new Date()
      };

      // إذا وصل للحد اليومي، ابدأ تايمر إعادة التعيين (12 ساعة)
      if (newAdsWatched >= adSettings.dailyLimit) {
        const resetTime = new Date();
        resetTime.setHours(resetTime.getHours() + 12);
        updateData.adLimitResetTime = resetTime;
      }

      // Update user
      await storage.updateUser(userId, updateData);

      res.json({ message: "Ad watched", reward: adSettings.pointsPerView });
    } catch (error) {
      res.status(500).json({ message: "Failed to watch ad" });
    }
  });

  // Reset daily ads limit
  app.post("/api/ads/reset-daily-limit", async (req, res) => {
    try {
      const { userId } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // إعادة تعيين الحد اليومي
      await storage.updateUser(userId, {
        adsWatchedToday: 0,
        adLimitResetTime: null
      });

      res.json({ message: "Daily ads limit reset successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to reset daily limit" });
    }
  });

  // Quest routes
  app.get("/api/quests", async (req, res) => {
    try {
      const quests = await storage.getQuests();
      res.json({ quests });
    } catch (error) {
      res.status(500).json({ message: "Failed to get quests" });
    }
  });

  app.get("/api/quests/progress/:userId", async (req, res) => {
    try {
      const progress = await storage.getUserQuestProgress(parseInt(req.params.userId));
      res.json({ progress });
    } catch (error) {
      res.status(500).json({ message: "Failed to get quest progress" });
    }
  });

  app.post("/api/quests/claim", async (req, res) => {
    try {
      const { userId, questId } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const quests = await storage.getQuests();
      const quest = quests.find(q => q.id === questId);

      if (!quest) {
        return res.status(404).json({ message: "Quest not found" });
      }

      // Check if quest is actually completed based on user's current progress
      let actualProgress = 0;
      switch (quest.type) {
        case "watch_ads":
          actualProgress = user.adsWatchedToday || 0;
          break;
        case "invite_friends":
          try {
            const referrals = await storage.getUserReferrals(userId);
            actualProgress = referrals.length;
          } catch (error) {
            actualProgress = 0;
          }
          break;
        case "complete_tasks":
          try {
            const completions = await storage.getUserTaskCompletions(userId);
            actualProgress = completions.length;
          } catch (error) {
            actualProgress = 0;
          }
          break;
        default:
          actualProgress = 0;
      }

      console.log(`Quest ${quest.id} (${quest.type}): progress=${actualProgress}, target=${quest.target}`);

      if (actualProgress < quest.target) {
        return res.status(400).json({ 
          message: "Quest not completed", 
          progress: actualProgress, 
          target: quest.target 
        });
      }

      // Check if already claimed
      const progress = await storage.getUserQuestProgress(userId);
      const questProgress = progress.find(p => p.questId === questId);

      if (questProgress?.isCompleted) {
        return res.status(400).json({ message: "Quest reward already claimed" });
      }

      // Mark quest as completed in database
      if (questProgress) {
        // Update existing progress record to mark as completed
        await storage.updateQuestProgress(userId, questId, actualProgress);
        await storage.updateQuestProgressCompletion(userId, questId, true);
      } else {
        // Create new progress record and mark as completed
        await storage.createQuestProgressWithCompletion(userId, questId, actualProgress, true);
      }

      // Update user points
      await storage.updateUser(userId, { points: user.points + quest.reward });

      res.json({ message: "Quest reward claimed", reward: quest.reward });
    } catch (error) {
      console.error("Quest claim error:", error);
      res.status(500).json({ message: "Failed to claim quest reward" });
    }
  });

  // Admin - Users Management
  app.get("/api/admin/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json({ users });
    } catch (error) {
      res.status(500).json({ message: "Failed to get users" });
    }
  });

  app.get("/api/admin/all-referrals", async (req, res) => {
    try {
      const allReferrals = await storage.getAllReferrals();
      res.json({ referrals: allReferrals });
    } catch (error) {
      console.error("Failed to get all referrals:", error);
      res.status(500).json({ message: "Failed to get referrals" });
    }
  });

  // Referral routes
  app.get("/api/referrals/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      console.log(`Getting referrals for user ${userId}`);
      
      const referrals = await storage.getUserReferrals(userId);
      console.log(`Found ${referrals.length} referrals for user ${userId}`);
      
      // Get referred user details for each referral
      const referralsWithUsers = await Promise.all(
        referrals.map(async (referral) => {
          const referredUser = await storage.getUser(referral.referredId);
          console.log(`Referral ${referral.id}: referred user ${referral.referredId}`, referredUser?.firstName);
          return {
            ...referral,
            referred: referredUser
          };
        })
      );
      
      console.log(`Returning ${referralsWithUsers.length} referrals with user data`);
      res.json({ referrals: referralsWithUsers });
    } catch (error) {
      console.error("Failed to get referrals:", error);
      res.status(500).json({ message: "Failed to get referrals", error: error.message });
    }
  });

  app.post("/api/referrals/create", async (req, res) => {
    try {
      const { referrerId, referredId } = req.body;

      // Check if referral already exists
      const existingReferrals = await storage.getUserReferrals(referrerId);
      const alreadyReferred = existingReferrals.find(r => r.referredId === referredId);

      if (alreadyReferred) {
        return res.status(400).json({ message: "User already referred" });
      }

      // Create referral
      const referral = await storage.createReferral(referrerId, referredId);

      // Give bonus points to referrer (500 points)
      const referrer = await storage.getUser(referrerId);
      if (referrer) {
        await storage.updateUser(referrerId, {
          points: referrer.points + 500
        });
      }

      res.json({ message: "Referral created successfully", referral });
    } catch (error) {
      console.error("Failed to create referral:", error);
      res.status(500).json({ message: "Failed to create referral" });
    }
  });

  // Exchange rates route
  app.get("/api/exchange-rates", async (req, res) => {
    try {
      const rates = await storage.getExchangeRates();
      // If no rates exist, return default rates
      if (rates.length === 0) {
        const defaultRates = [
          { id: 1, fromCurrency: "points", toCurrency: "usd", rate: "0.0001", isActive: true }, // 10000 points = $1
          { id: 2, fromCurrency: "points", toCurrency: "egp", rate: "0.005", isActive: true }   // 200 points = £1 EGP
        ];
        res.json({ rates: defaultRates });
      } else {
        res.json({ rates });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get exchange rates" });
    }
  });

  // Exchange routes
  app.post("/api/exchange", async (req, res) => {
    try {
      const { userId, points, currency } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.points < points) {
        return res.status(400).json({ message: "Insufficient points" });
      }

      // Get current exchange rates
      const rates = await storage.getExchangeRates();
      let exchangeRate = null;

      // Find the appropriate rate
      for (const rate of rates) {
        if (rate.fromCurrency === "points" && rate.toCurrency === currency && rate.isActive) {
          exchangeRate = rate;
          break;
        }
      }

      let amount = 0;

      if (currency === "usd") {
        const rate = exchangeRate ? parseFloat(exchangeRate.rate) : 0.0001; // Default: 10000 points = $1 USD
        amount = Math.floor(points * rate * 100); // cents
        await storage.updateUser(userId, {
          points: user.points - points,
          usdBalance: user.usdBalance + amount
        });
      } else if (currency === "egp") {
        const rate = exchangeRate ? parseFloat(exchangeRate.rate) : 0.005; // Default: 200 points = £1 EGP
        amount = Math.floor(points * rate * 100); // piastres
        await storage.updateUser(userId, {
          points: user.points - points,
          egpBalance: user.egpBalance + amount
        });
      }

      res.json({ message: "Exchange completed", amount });
    } catch (error) {
      res.status(500).json({ message: "Failed to exchange points" });
    }
  });

  // Withdrawal routes
  app.post("/api/withdrawals", withdrawalLimiter, async (req, res) => {
    try {
      const requestData = insertWithdrawalRequestSchema.parse(req.body);

      // Validate user has sufficient balance
      const user = await storage.getUser(requestData.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (requestData.currency === "usd" && user.usdBalance < requestData.amount) {
        return res.status(400).json({ message: "Insufficient USD balance" });
      } else if (requestData.currency === "egp" && user.egpBalance < requestData.amount) {
        return res.status(400).json({ message: "Insufficient EGP balance" });
      }

      // Deduct the amount from user's balance immediately when creating the request
      if (requestData.currency === "usd") {
        await storage.updateUser(user.id, {
          usdBalance: user.usdBalance - requestData.amount
        });
      } else if (requestData.currency === "egp") {
        await storage.updateUser(user.id, {
          egpBalance: user.egpBalance - requestData.amount
        });
      }

      const request = await storage.createWithdrawalRequest(requestData);
      res.json({ request });
    } catch (error) {
      res.status(400).json({ message: "Invalid withdrawal request" });
    }
  });

  app.get("/api/withdrawals", async (req, res) => {
    try {
      const requests = await storage.getWithdrawalRequests();
      res.json({ requests });
    } catch (error) {
      res.status(500).json({ message: "Failed to get withdrawal requests" });
    }
  });

  app.get("/api/withdrawals/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const requests = await storage.getUserWithdrawalRequests(userId);
      // Sort by creation date, newest first
      const sortedRequests = requests.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      res.json({ requests: sortedRequests });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user withdrawal requests" });
    }
  });

  // Helper function to send Telegram notification
  async function sendWithdrawalNotification(request: any, user: any, method: string) {
    try {
      const settings = await storage.getWithdrawalChannelSettings();
      if (!settings || !settings.botToken || !settings.channelId) {
        console.log("⚠️ Withdrawal channel settings not configured");
        return;
      }

      // Format amount based on currency
      const currencySymbol = request.currency === "usd" ? "$" : "E£";
      const amount = (request.amount / 100).toFixed(2);

      const message = `✅ Withdrawal Approved\n\n` +
        `👤 User: ${user.username || user.firstName}\n` +
        `🆔 Telegram ID: ${user.telegramId}\n` +
        `💰 Amount: ${currencySymbol}${amount}\n` +
        `🏦 Method: ${method}\n` +
        `🔗 Request ID: ${request.id}\n` +
        `⏰ Time: ${new Date().toLocaleString()}`;

      console.log("📤 Sending withdrawal notification to channel:", settings.channelId);
      const url = `https://api.telegram.org/bot${settings.botToken}/sendMessage`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: settings.channelId,
          text: message
        })
      });

      const responseText = await response.text();
      if (response.ok) {
        console.log("✅ Withdrawal notification sent to Telegram channel:", responseText);
      } else {
        console.error("❌ Failed to send Telegram notification. Status:", response.status);
        console.error("❌ Error details:", responseText);
        console.error("❌ Check that:");
        console.error("   1. Bot token is correct");
        console.error("   2. Bot is added to the channel as admin");
        console.error("   3. Channel ID format is correct (e.g., -1002487733684)");
      }
    } catch (error) {
      console.error("❌ Error sending Telegram notification:", error);
    }
  }

  // Admin - Approve withdrawal request
  app.post("/api/admin/withdrawals/:id/approve", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const request = await storage.getWithdrawalRequestById(id);

      if (!request) {
        return res.status(404).json({ message: "Withdrawal request not found" });
      }

      if (request.status !== "pending") {
        return res.status(400).json({ message: "Request already processed" });
      }

      // Just update request status to approved
      // Money was already deducted when the request was created
      await storage.updateWithdrawalRequestStatus(id, "approved");

      // Get user and method info for notification
      const user = await storage.getUser(request.userId);
      if (user) {
        await sendWithdrawalNotification(request, user, request.method);
      }

      res.json({ message: "Withdrawal request approved" });
    } catch (error) {
      res.status(500).json({ message: "Failed to approve withdrawal request" });
    }
  });

  // Admin - Reject withdrawal request
  app.post("/api/admin/withdrawals/:id/reject", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const request = await storage.getWithdrawalRequestById(id);

      if (!request) {
        return res.status(404).json({ message: "Withdrawal request not found" });
      }

      if (request.status !== "pending") {
        return res.status(400).json({ message: "Request already processed" });
      }

      // Get user to refund the amount
      const user = await storage.getUser(request.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Refund the amount back to user's balance
      if (request.currency === "usd") {
        await storage.updateUser(user.id, {
          usdBalance: user.usdBalance + request.amount
        });
      } else if (request.currency === "egp") {
        await storage.updateUser(user.id, {
          egpBalance: user.egpBalance + request.amount
        });
      }

      // Update request status to rejected
      await storage.updateWithdrawalRequestStatus(id, "rejected");

      res.json({ message: "Withdrawal request rejected and amount refunded" });
    } catch (error) {
      res.status(500).json({ message: "Failed to reject withdrawal request" });
    }
  });

  // Telegram Bot Integration
  app.post("/api/telegram/webhook", async (req, res) => {
    try {
      const { message, callback_query } = req.body;

      if (message) {
        const telegramId = message.from.id.toString();
        const username = message.from.username || `user_${telegramId}`;
        const firstName = message.from.first_name || "User";
        const lastName = message.from.last_name || null;
        const chatId = message.chat.id;

        if (message.text.startsWith("/start")) {
            // Extract referral code if present (for bot commands, not Web App)
            const parts = message.text.split(' ');
            let referralCode = null;
            if (parts.length > 1) {
              // Handle different referral formats
              const param = parts[1];
              if (param.startsWith('ref_')) {
                referralCode = param.substring(4);
              } else if (param.startsWith('r_')) {
                referralCode = param.substring(2);
              } else {
                // Direct 6-digit code
                referralCode = param;
              }

              // Validate referral code format (should be 6 alphanumeric characters)
              if (referralCode && !/^[A-Z0-9]{6}$/i.test(referralCode)) {
                console.log("Invalid referral code format:", referralCode);
                referralCode = null;
              }
            }

            console.log(`Start command from ${telegramId}, referralCode: ${referralCode}`);

          // Check if user exists
          let user = await storage.getUserByTelegramId(telegramId);

          if (!user) {
            // Generate unique 6-digit referral code
            const userReferralCode = await storage.generateUniqueReferralCode();

            // Handle referral processing
            let referredByCode = null;
            let referredById = null;
            let startingPoints = 0;

            if (referralCode && referralCode.length > 0) {
              try {
                // Remove any prefix
                let cleanedCode = referralCode;
                if (referralCode.startsWith('r_')) {
                  cleanedCode = referralCode.substring(2);
                } else if (referralCode.startsWith('ref_')) {
                  cleanedCode = referralCode.substring(4);
                }
                
                console.log("Processing Telegram webhook referral code:", referralCode, "cleaned:", cleanedCode);

                // Find referrer by referral code
                const referrer = await storage.getUserByReferralCode(cleanedCode);
                if (referrer) {
                  console.log(`Found referrer: ${referrer.id} with code: ${referrer.referralCode}`);
                  referredByCode = cleanedCode;
                  referredById = referrer.id;
                  startingPoints = 500; // Welcome bonus
                } else {
                  console.log("Referrer not found with code:", cleanedCode);
                }
              } catch (e) {
                console.log("Telegram referral lookup failed:", e);
              }
            }

            user = await storage.createUser({
              telegramId,
              username,
              firstName,
              lastName,
              points: startingPoints,
              coinBalance: 0,
              usdBalance: 0,
              egpBalance: 0,
              adsWatchedToday: 0,
              lastAdWatch: null,
              referralCode: userReferralCode,
              referredByCode: referredByCode,
              referredById: referredById
            });

            console.log(`New user created: ${firstName} (${telegramId}), User ID: ${user.id}, Referral Code:${userReferralCode}`);

            //```text

            // Process referral rewards
            if (referredById) {
              try {
                const referrer = await storage.getUser(referredById);
                if (referrer) {
                  // Create referral record
                  await storage.createReferral(referrer.id, user.id);

                  // Give bonus points to referrer
                  await storage.updateUser(referrer.id, {
                    points: referrer.points + 500
                  });

                  console.log(`Telegram referral processed successfully! Referrer ${referrer.id} got 500 points, New user ${user.id} got 500 points`);
                }
              } catch (e) {
                console.log("Telegram referral reward processing failed:", e);
              }
            }
          } else {
            console.log(`Existing user: ${firstName} (${telegramId}), User ID: ${user.id}`);
          }

          const webAppUrl = process.env.REPL_URL || `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co}`;

          // Send welcome message with inline keyboard
          const response = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: `🎉 Welcome ${firstName}!\n\nStart earning points by completing tasks, watching ads, and inviting friends!\n\n💰 Convert your points to real money\n🎯 Complete daily quests for bonus rewards\n👥 Invite friends and earn together`,
              reply_markup: {
                inline_keyboard: [[
                  {
                    text: "🚀 Start Earning Now",
                    web_app: { url: webAppUrl }
                  }
                ]]
              },
              parse_mode: "HTML"
            })
          });

          res.json({ ok: true });
        } else if (message.text === "/help") {
          await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: `🤖 <b>Bot Commands:</b>\n\n/start - Open the earning app\n/help - Show this help message\n/stats - View your earnings stats\n\n💡 <b>Tip:</b> Use the app button to access all features!`,
              parse_mode: "HTML"
            })
          });
          res.json({ ok: true });
        } else if (message.text === "/stats") {
          const user = await storage.getUserByTelegramId(telegramId);
          if (user) {
            await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: chatId,
                text: `📊 <b>Your Stats:</b>\n\n🎯 Points: ${user.points.toLocaleString()}\n💵 USD Balance: $${(user.usdBalance / 100).toFixed(2)}\n💰 EGP Balance: £${(user.egpBalance / 100).toFixed(0)}\n📺 Ads Watched Today: ${user.adsWatchedToday}`,
                parse_mode: "HTML"
              })
            });
          } else {
            await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: chatId,
                text: "Please use /start first to create your account!"
              })
            });
          }
          res.json({ ok: true });
        } else {
          await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: "Use /start to open the earning app or /help for commands!"
            })
          });
          res.json({ ok: true });
        }
      } else if (callback_query) {
        // Handle callback queries (e.g., button clicks)
        const callbackData = callback_query.data;
        const messageId = callback_query.message.message_id;
        const chatId = callback_query.message.chat.id;
        const telegramId = callback_query.from.id.toString();
    
        if (callbackData === 'my_callback_data') {
            // Process the callback data
            const responseText = 'You clicked a button!';
    
            await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/editMessageText`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: chatId,
                    message_id: messageId,
                    text: responseText,
                }),
            });
    
            res.json({ ok: true });
        } else {
            // Handle unknown callback data
            console.log('Unknown callback data:', callbackData);
            res.json({ ok: true }); // Acknowledge the query
        }
    }
     else {
        res.json({ ok: true });
      }
    } catch (error) {
      console.error("Telegram webhook error:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });

  // Set up Telegram webhook
  app.post("/api/telegram/setup", async (req, res) => {
    try {
      const BOT_TOKEN = process.env.BOT_TOKEN;
      if (!BOT_TOKEN) {
        return res.status(400).json({ message: "Bot token not configured" });
      }

      const webhookUrl = `${req.protocol}://${req.get('host')}/api/telegram/webhook`;
      const webAppUrl = `${req.protocol}://${req.get('host')}`;

      // Set webhook
      const webhookResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/setWebhook`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: webhookUrl,
          allowed_updates: ['message', 'callback_query']
        })
      });

      // Set bot commands
      const commandsResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/setMyCommands`, {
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

      // Set menu button (this makes the bot show as a mini app)
      const menuResponse = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/setChatMenuButton`, {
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
      const commandsResult = await commandsResponse.json();
      const menuResult = await menuResponse.json();

      res.json({ 
        success: true, 
        webhook: webhookUrl,
        webApp: webAppUrl,
        results: {
          webhook: webhookResult,
          commands: commandsResult,
          menu: menuResult
        }
      });
    } catch (error) {
      console.error("Failed to setup webhook:", error);
      res.status(500).json({ message: "Failed to setup webhook" });
    }
  });

  // Investment routes
  app.get("/api/investments", async (req, res) => {
    try {
      const type = req.query.type as string;
      const packages = await storage.getInvestmentPackages(type);
      res.json({ packages });
    } catch (error) {
      res.status(500).json({ message: "Failed to get investment packages" });
    }
  });

  app.post("/api/investments/subscribe", async (req, res) => {
    try {
      const { userId, packageId } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const packages = await storage.getInvestmentPackages();
      const package_ = packages.find(p => p.id === packageId);

      if (!package_) {
        return res.status(404).json({ message: "Investment package not found" });
      }

      const requiredAmount = package_.price;

      if (package_.type === "points") {
        // For points packages, check the specific currency the package uses
        let updates: any = {};
        let hasEnoughBalance = false;

        if (package_.rewardCurrency === "points") {
          hasEnoughBalance = user.points >= requiredAmount;
          if (hasEnoughBalance) {
            updates.points = user.points - requiredAmount;
          }
        } else if (package_.rewardCurrency === "coin") {
          hasEnoughBalance = user.coinBalance >= requiredAmount;
          if (hasEnoughBalance) {
            updates.coinBalance = user.coinBalance - requiredAmount;
          }
        } else if (package_.rewardCurrency === "usd") {
          const balance = user.investmentUsdBalance || 0;
          hasEnoughBalance = balance >= requiredAmount;
          if (hasEnoughBalance) {
            updates.investmentUsdBalance = balance - requiredAmount;
          }
        } else if (package_.rewardCurrency === "egp") {
          const balance = user.investmentEgpBalance || 0;
          hasEnoughBalance = balance >= requiredAmount;
          if (hasEnoughBalance) {
            updates.investmentEgpBalance = balance - requiredAmount;
          }
        }

        if (!hasEnoughBalance) {
          return res.status(400).json({ message: "Insufficient balance" });
        }

        await storage.updateUser(userId, updates);
      } else {
        // For "own" type, use main wallet balance based on reward currency
        let updates: any = {};
        let hasEnoughBalance = false;

        if (package_.rewardCurrency === "usd") {
          hasEnoughBalance = user.usdBalance >= requiredAmount;
          if (hasEnoughBalance) {
            updates.usdBalance = user.usdBalance - requiredAmount;
          }
        } else if (package_.rewardCurrency === "egp") {
          hasEnoughBalance = user.egpBalance >= requiredAmount;
          if (hasEnoughBalance) {
            updates.egpBalance = user.egpBalance - requiredAmount;
          }
        }

        if (!hasEnoughBalance) {
          return res.status(400).json({ 
            message: "Please deposit money first",
            redirectToDeposit: true 
          });
        }

        await storage.updateUser(userId, updates);
      }

      // Create user investment
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + package_.numberOfDays);

      const investment = await storage.createUserInvestment({
        userId,
        packageId,
        endDate,
        isActive: true,
        tasksCompletedToday: 0,
        lastTaskDate: null
      });

      res.json({ message: "Successfully subscribed to investment package", investment });
    } catch (error) {
      console.error("Investment subscription error:", error);
      res.status(500).json({ message: "Failed to subscribe to investment package" });
    }
  });

  app.get("/api/user/:userId/investments", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const investments = await storage.getUserInvestments(userId);
      res.json({ investments });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user investments" });
    }
  });

  app.post("/api/investments/complete-task", async (req, res) => {
    try {
      const { userId, investmentId } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const investments = await storage.getUserInvestments(userId);
      const investment = investments.find(inv => inv.id === investmentId);

      if (!investment || !investment.isActive) {
        return res.status(404).json({ message: "Investment not found or inactive" });
      }

      // Check if investment is expired
      if (new Date(investment.endDate) <= new Date()) {
        await storage.updateUserInvestment(investmentId, { isActive: false });
        return res.status(400).json({ message: "Investment package has expired" });
      }

      // Check if task already completed today
      const today = new Date().toISOString().split('T')[0];
      const lastTaskDate = investment.lastTaskDate ? investment.lastTaskDate.toISOString().split('T')[0] : null;

      if (lastTaskDate === today) {
        return res.status(400).json({ message: "Task already completed today" });
      }

      // Grant reward
      const reward = investment.package.rewardPerTask;
      const currency = investment.package.rewardCurrency;

      let updates: any = {};
      if (currency === "points") {
        updates.points = user.points + reward;
      } else if (currency === "coin") {
        updates.coinBalance = user.coinBalance + reward;
      } else if (currency === "usd") {
        updates.investmentUsdBalance = (user.investmentUsdBalance || 0) + reward;
      } else if (currency === "egp") {
        updates.investmentEgpBalance = (user.investmentEgpBalance || 0) + reward;
      }

      await storage.updateUser(userId, updates);

      // Update investment task completion
      await storage.updateUserInvestment(investmentId, {
        tasksCompletedToday: investment.tasksCompletedToday + 1,
        lastTaskDate: new Date()
      });

      res.json({ message: "Task completed and reward granted", reward, currency });
    } catch (error) {
      console.error("Investment task completion error:", error);
      res.status(500).json({ message: "Failed to complete investment task" });
    }
  });

  app.post("/api/investments/watch-ad", async (req, res) => {
    try {
      const { userId, investmentId, packageData } = req.body;
      console.log("Processing ad watch:", { userId, investmentId, packageData });

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const investments = await storage.getUserInvestments(userId);
      const investment = investments.find(inv => inv.id === investmentId);

      if (!investment || !investment.isActive) {
        return res.status(404).json({ message: "Investment not found or inactive" });
      }

      // Check if investment is expired
      if (new Date(investment.endDate) <= new Date()) {
        await storage.updateUserInvestment(investmentId, { isActive: false });
        return res.status(400).json({ message: "Investment package has expired" });
      }

      const today = new Date().toISOString().split('T')[0];
      const lastAdDate = investment.lastAdWatch ? investment.lastAdWatch.toISOString().split('T')[0] : null;

      // Reset daily count if it's a new day
      let adsWatchedToday = lastAdDate === today ? (investment.adsWatchedToday || 0) : 0;

      console.log("Ad watching status:", { today, lastAdDate, adsWatchedToday });

      // Check daily limit (10 ads per day)
      if (adsWatchedToday >= 10) {
        return res.status(400).json({ message: "Daily ad limit reached (10/10)" });
      }

      // Calculate reward (10% of package's reward value)
      const reward = Math.floor(packageData.rewardPerTask * 0.1);
      const currency = packageData.rewardCurrency;

      console.log("Calculating reward:", { reward, currency, rewardPerTask: packageData.rewardPerTask });

      // Update user balance based on currency type
      let updates: any = {};
      if (currency === "points") {
        updates.points = user.points + reward;
      } else if (currency === "coin") {
        updates.coinBalance = user.coinBalance + reward;
      } else if (currency === "usd") {
        updates.investmentUsdBalance = (user.investmentUsdBalance || 0) + reward;
      } else if (currency === "egp") {
        updates.investmentEgpBalance = (user.investmentEgpBalance || 0) + reward;
      }

      console.log("User balance updates:", updates);

      // Update user balance
      await storage.updateUser(userId, updates);

      // Update investment ad watching data
      const newAdsWatchedToday = adsWatchedToday + 1;
      await storage.updateUserInvestment(investmentId, {
        adsWatchedToday: newAdsWatchedToday,
        lastAdWatch: new Date()
      });

      console.log("Updated investment ads watched:", { newAdsWatchedToday });

      const adsRemaining = 10 - newAdsWatchedToday;

      res.json({ 
        message: "Ad watched successfully", 
        reward, 
        currency,
        adsRemaining,
        success: true
      });
    } catch (error) {
      console.error("Investment ad watching error:", error);
      res.status(500).json({ message: "Failed to watch ad" });
    }
  });

  // Exchange routes - Add coin conversion
  app.post("/api/exchange/to-coins", async (req, res) => {
    try {
      const { userId, points } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.points < points) {
        return res.status(400).json({ message: "Insufficient points" });
      }

      // Convert points to coins (1:1 ratio for simplicity)
      const coins = points;

      await storage.updateUser(userId, {
        points: user.points - points,
        coinBalance: user.coinBalance + coins
      });

      res.json({ message: "Points converted to coins", coins });
    } catch (error) {
      res.status(500).json({ message: "Failed to convert points to coins" });
    }
  });

  // Investment balance management routes
  app.post("/api/investment/add-balance", async (req, res) => {
    try {
      const { userId, amount, currency } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let updates: any = {};
      if (currency === "usd") {
        updates.investmentUsdBalance = (user.investmentUsdBalance || 0) + amount;
      } else if (currency === "egp") {
        updates.investmentEgpBalance = (user.investmentEgpBalance || 0) + amount;
      } else {
        return res.status(400).json({ message: "Invalid currency" });
      }

      await storage.updateUser(userId, updates);
      res.json({ message: "Investment balance updated successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to update investment balance" });
    }
  });

  app.post("/api/investment/transfer-to-main", async (req, res) => {
    try {
      const { userId, amount, currency } = req.body;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      let updates: any = {};
      if (currency === "usd") {
        if ((user.investmentUsdBalance || 0) < amount) {
          return res.status(400).json({ message: "Insufficient investment USD balance" });
        }
        updates.investmentUsdBalance = (user.investmentUsdBalance || 0) - amount;
        updates.usdBalance = user.usdBalance + amount;
      } else if (currency === "egp") {
        if ((user.investmentEgpBalance || 0) < amount) {
          return res.status(400).json({ message: "Insufficient investment EGP balance" });
        }
        updates.investmentEgpBalance = (user.investmentEgpBalance || 0) - amount;
        updates.egpBalance = user.egpBalance + amount;
      } else {
        return res.status(400).json({ message: "Invalid currency" });
      }

      await storage.updateUser(userId, updates);
      res.json({ message: "Amount transferred to main balance successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to transfer to main balance" });
    }
  });

  // Admin Routes (Protected - would need authentication in production)

  // Quest Management
  app.post("/api/admin/quests", async (req, res) => {
    try {
      const questData = insertQuestSchema.parse(req.body);
      const quest = await storage.createQuest(questData);
      res.json({ quest });
    } catch (error) {
      res.status(400).json({ message: "Invalid quest data" });
    }
  });

  app.put("/api/admin/quests/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const quest = await storage.updateQuest(id, updates);
      if (!quest) {
        return res.status(404).json({ message: "Quest not found" });
      }
      res.json({ quest });
    } catch (error) {
      res.status(500).json({ message: "Failed to update quest" });
    }
  });

  app.delete("/api/admin/quests/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteQuest(id);
      if (!deleted) {
        return res.status(404).json({ message: "Quest not found" });
      }
      res.json({ message: "Quest deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete quest" });
    }
  });

  // Fix broken quests (with target = 0)
  app.post("/api/admin/quests/fix-broken", async (req, res) => {
    try {
      const quests = await storage.getQuests();
      const brokenQuests = quests.filter(q => q.target === 0);

      let fixed = 0;
      for (const quest of brokenQuests) {
        // Set reasonable targets based on quest type
        let newTarget = 1;
        if (quest.type === "watch_ads") newTarget = 5;
        else if (quest.type === "invite_friends") newTarget = 3;
        else if (quest.type === "complete_tasks") newTarget = 2;

        await storage.updateQuest(quest.id, { target: newTarget });
        fixed++;
      }

      res.json({ message: `Fixed ${fixed} broken quests`, fixed });
    } catch (error) {
      console.error("Failed to fix broken quests:", error);
      res.status(500).json({ message: "Failed to fix broken quests" });
    }
  });

  // Deposit Methods Management
  app.get("/api/admin/deposit-methods", async (req, res) => {
    try {
      const methods = await storage.getDepositMethods();
      res.json({ methods });
    } catch (error) {
      console.error("Failed to get deposit methods:", error);
      res.status(500).json({ message: "Failed to get deposit methods", error: error.message });
    }
  });

  app.post("/api/admin/deposit-methods", async (req, res) => {
    try {
      console.log("Received deposit method data:", req.body);
      const methodData = insertDepositMethodSchema.parse(req.body);
      console.log("Validated deposit method data:", methodData);
      const method = await storage.createDepositMethod(methodData);
      res.json({ method });
    } catch (error) {
      console.error("Failed to create deposit method:", error);
      if (error.name === 'ZodError') {
        res.status(400).json({ message: "Invalid deposit method data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create deposit method", error: error.message });
      }
    }
  });

  app.put("/api/admin/deposit-methods/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const method = await storage.updateDepositMethod(id, updates);
      if (!method) {
        return res.status(404).json({ message: "Deposit method not found" });
      }
      res.json({ method });
    } catch (error) {
      res.status(500).json({ message: "Failed to update deposit method" });
    }
  });

  app.delete("/api/admin/deposit-methods/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteDepositMethod(id);
      if (!deleted) {
        return res.status(404).json({ message: "Deposit method not found" });
      }
      res.json({ message: "Deposit method deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete deposit method" });
    }
  });

  // Withdrawal Methods Management
  app.get("/api/admin/withdrawal-methods", async (req, res) => {
    try {
      const methods = await storage.getWithdrawalMethods();
      res.json({ methods });
    } catch (error) {
      res.status(500).json({ message: "Failed to get withdrawal methods" });
    }
  });

  app.post("/api/admin/withdrawal-methods", async (req, res) => {
    try {
      const methodData = insertWithdrawalMethodSchema.parse(req.body);
      const method = await storage.createWithdrawalMethod(methodData);
      res.json({ method });
    } catch (error) {
      res.status(400).json({ message: "Invalid withdrawal method data" });
    }
  });

  app.put("/api/admin/withdrawal-methods/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const method = await storage.updateWithdrawalMethod(id, updates);
      if (!method) {
        return res.status(404).json({ message: "Withdrawal method not found" });
      }
      res.json({ method });
    } catch (error) {
      res.status(500).json({ message: "Failed to update withdrawal method" });
    }
  });

  app.delete("/api/admin/withdrawal-methods/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteWithdrawalMethod(id);
      if (!deleted) {
        return res.status(404).json({ message: "Withdrawal method not found" });
      }
      res.json({ message: "Withdrawal method deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete withdrawal method" });
    }
  });

  // Exchange Rates Management
  app.get("/api/admin/exchange-rates", async (req, res) => {
    try {
      const rates = await storage.getExchangeRates();
      res.json({ rates });
    } catch (error) {
      res.status(500).json({ message: "Failed to get exchange rates" });
    }
  });

  app.post("/api/admin/exchange-rates", async (req, res) => {
    try {
      const rateData = {
        ...req.body,
        rate: req.body.rate.toString() // Convert to string
      };
      const validatedData = insertExchangeRateSchema.parse(rateData);
      const rate = await storage.createExchangeRate(validatedData);
      res.json({ rate });
    } catch (error) {
      console.error("Exchange rate creation error:", error);
      res.status(400).json({ message: "Invalid exchange rate data", error: error.message });
    }
  });

  app.put("/api/admin/exchange-rates/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const rate = await storage.updateExchangeRate(id, updates);
      if (!rate) {
        return res.status(404).json({ message: "Exchange rate not found" });
      }
      res.json({ rate });
    } catch (error) {
      res.status(500).json({ message: "Failed to update exchange rate" });
    }
  });

  app.delete("/api/admin/exchange-rates/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteExchangeRate(id);
      if (!deleted) {
        return res.status(404).json({ message: "Exchange rate not found" });
      }
      res.json({ message: "Exchange rate deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete exchange rate" });
    }
  });

  // Deposit Methods Routes (for frontend)
  app.get("/api/deposit-methods", async (req, res) => {
    try {
      const methods = await storage.getDepositMethods();
      res.json({ methods });
    } catch (error) {
      console.error("Failed to get deposit methods:", error);
      res.status(500).json({ message: "Failed to get deposit methods", error: error.message });
    }
  });

  // Deposit Management Routes
  app.get("/api/deposits", async (req, res) => {
    try {
      const requests = await storage.getDepositRequests();
      res.json({ requests });
    } catch (error) {
      res.status(500).json({ message: "Failed to get deposit requests" });
    }
  });

  app.get("/api/deposits/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const requests = await storage.getUserDepositRequests(userId);
      res.json({ requests });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user deposit requests" });
    }
  });

  app.post("/api/deposits", async (req, res) => {
    try {
      const requestData = insertDepositRequestSchema.parse(req.body);
      // Default to investment type for new deposits
      if (!requestData.depositType) {
        requestData.depositType = "investment";
      }
      const request = await storage.createDepositRequest(requestData);
      res.json({ request });
    } catch (error) {
      res.status(400).json({ message: "Invalid deposit request data" });
    }
  });

  // Admin - Approve deposit request
  app.post("/api/admin/deposits/:id/approve", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const request = await storage.getDepositRequestById(id);

      if (!request) {
        return res.status(404).json({ message: "Deposit request not found" });
      }

      if (request.status !== "pending") {
        return res.status(400).json({ message: "Request already processed" });
      }

      // Get user to add the deposit amount
      const user = await storage.getUser(request.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Add amount to appropriate balance based on deposit type
      let updates: any = {};
      if (request.depositType === "main") {
        if (request.currency === "usd") {
          updates.usdBalance = user.usdBalance + request.amount;
        } else if (request.currency === "egp") {
          updates.egpBalance = user.egpBalance + request.amount;
        }
      } else if (request.depositType === "investment") {
        if (request.currency === "usd") {
          updates.investmentUsdBalance = (user.investmentUsdBalance || 0) + request.amount;
        } else if (request.currency === "egp") {
          updates.investmentEgpBalance = (user.investmentEgpBalance || 0) + request.amount;
        }
      }

      // Update user balance and request status
      await storage.updateUser(user.id, updates);
      await storage.updateDepositRequestStatus(id, "approved");

      res.json({ message: "Deposit request approved and balance updated" });
    } catch (error) {
      res.status(500).json({ message: "Failed to approve deposit request" });
    }
  });

  // Admin - Reject deposit request
  app.post("/api/admin/deposits/:id/reject", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const request = await storage.getDepositRequestById(id);

      if (!request) {
        return res.status(404).json({ message: "Deposit request not found" });
      }

      if (request.status !== "pending") {
        return res.status(400).json({ message: "Request already processed" });
      }

      // Update request status to rejected
      await storage.updateDepositRequestStatus(id, "rejected");

      res.json({ message: "Deposit request rejected" });
    } catch (error) {
      res.status(500).json({ message: "Failed to reject deposit request" });
    }
  });

  // Investment Package Management
  app.get("/api/admin/investment-packages", async (req, res) => {
    try {
      const packages = await storage.getInvestmentPackages();
      res.json({ packages });
    } catch (error) {
      res.status(500).json({ message: "Failed to get investment packages" });
    }
  });

  app.post("/api/admin/investment-packages", async (req, res) => {
    try {
      console.log("Creating investment package with data:", req.body);
      const packageData = insertInvestmentPackageSchema.parse(req.body);
      console.log("Validated package data:", packageData);
      const package_ = await storage.createInvestmentPackage(packageData);
      console.log("Created package:", package_);
      res.json({ package: package_ });
    } catch (error) {
      console.error("Investment package creation error:", error);
      if (error.name === 'ZodError') {
        res.status(400).json({ message: "Invalid investment package data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create investment package", error: error.message });
      }
    }
  });

  app.put("/api/admin/investment-packages/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const package_ = await storage.updateInvestmentPackage(id, updates);
      if (!package_) {
        return res.status(404).json({ message: "Investment package not found" });
      }
      res.json({ package: package_ });
    } catch (error) {
      res.status(500).json({ message: "Failed to update investment package" });
    }
  });

  app.delete("/api/admin/investment-packages/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteInvestmentPackage(id);
      if (!deleted) {
        return res.status(404).json({ message: "Investment package not found" });
      }
      res.json({ message: "Investment package deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete investment package" });
    }
  });

  // Support Settings routes
  app.get("/api/support-settings", async (req, res) => {
    try {
      const settings = await storage.getSupportSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get support settings" });
    }
  });

  app.post("/api/admin/support-settings", async (req, res) => {
    try {
      const { telegramUsername } = req.body;
      
      if (!telegramUsername || telegramUsername.trim().length === 0) {
        return res.status(400).json({ message: "Telegram username is required" });
      }

      const settings = await storage.updateSupportSettings(telegramUsername);
      res.json({ settings });
    } catch (error) {
      console.error("Support settings error:", error);
      res.status(500).json({ message: "Failed to update support settings" });
    }
  });

  // Withdrawal Channel Settings routes
  app.get("/api/admin/withdrawal-channel-settings", async (req, res) => {
    try {
      const settings = await storage.getWithdrawalChannelSettings();
      res.json({ settings });
    } catch (error) {
      console.error("Withdrawal channel settings error:", error);
      res.status(500).json({ message: "Failed to get withdrawal channel settings" });
    }
  });

  app.post("/api/admin/withdrawal-channel-settings", async (req, res) => {
    try {
      const { botToken, channelId } = req.body;
      
      if (!botToken || botToken.trim().length === 0 || !channelId || channelId.trim().length === 0) {
        return res.status(400).json({ message: "Bot token and channel ID are required" });
      }

      const settings = await storage.updateWithdrawalChannelSettings(botToken, channelId);
      res.json({ settings });
    } catch (error) {
      console.error("Withdrawal channel settings error:", error);
      res.status(500).json({ message: "Failed to update withdrawal channel settings" });
    }
  });

  // Points Exchange Settings
  app.get("/api/admin/points-exchange-settings", async (req, res) => {
    try {
      const settings = await storage.getPointsExchangeSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get points exchange settings" });
    }
  });

  app.post("/api/admin/points-exchange-settings", async (req, res) => {
    try {
      const { minimumPoints, infoMessage } = req.body;
      const settings = await storage.updatePointsExchangeSettings(minimumPoints, infoMessage);
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to update points exchange settings" });
    }
  });

  app.get("/api/points-exchange-settings", async (req, res) => {
    try {
      const settings = await storage.getPointsExchangeSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get points exchange settings" });
    }
  });

  app.get("/api/withdrawal-info-settings", async (req, res) => {
    try {
      const settings = await storage.getWithdrawalInfoSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get withdrawal info settings" });
    }
  });

  app.get("/api/admin/withdrawal-info-settings", async (req, res) => {
    try {
      const settings = await storage.getWithdrawalInfoSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get withdrawal info settings" });
    }
  });

  app.post("/api/admin/withdrawal-info-settings", async (req, res) => {
    try {
      const { infoText } = req.body;
      const settings = await storage.updateWithdrawalInfoSettings(infoText);
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to update withdrawal info settings" });
    }
  });

  app.get("/api/exchange-rate-info-settings", async (req, res) => {
    try {
      const settings = await storage.getExchangeRateInfoSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get exchange rate info settings" });
    }
  });

  app.get("/api/admin/exchange-rate-info-settings", async (req, res) => {
    try {
      const settings = await storage.getExchangeRateInfoSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get exchange rate info settings" });
    }
  });

  app.post("/api/admin/exchange-rate-info-settings", async (req, res) => {
    try {
      const { infoText } = req.body;
      const settings = await storage.updateExchangeRateInfoSettings(infoText);
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to update exchange rate info settings" });
    }
  });

  // Welcome Message Settings
  app.get("/api/admin/welcome-message-settings", async (req, res) => {
    try {
      const settings = await storage.getWelcomeMessageSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get welcome message settings" });
    }
  });

  app.post("/api/admin/welcome-message-settings", async (req, res) => {
    try {
      const { messageText, targetType, channelIds, isScheduled, scheduleIntervalHours, buttons } = req.body;
      const settings = await storage.updateWelcomeMessageSettings({
        messageText,
        targetType,
        channelIds,
        isScheduled,
        scheduleIntervalHours,
        buttons: buttons ? JSON.stringify(buttons) : null,
        isActive: true
      });
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to update welcome message settings" });
    }
  });

  app.post("/api/admin/welcome-message/send-now", async (req, res) => {
    try {
      const settings = await storage.getWelcomeMessageSettings();
      if (!settings) {
        return res.status(404).json({ message: "Welcome message settings not found" });
      }

      const botToken = process.env.BOT_TOKEN;
      if (!botToken) {
        return res.status(400).json({ message: "Bot token not configured" });
      }

      let sentCount = 0;
      let errorCount = 0;

      if (settings.targetType === "channels") {
        // Send to channels
        const channelIds = settings.channelIds ? settings.channelIds.split(",").map(id => id.trim()) : [];
        
        for (const channelId of channelIds) {
          try {
            const buttons = settings.buttons ? JSON.parse(settings.buttons) : [];
            const inlineKeyboard = buttons.length > 0 ? {
              inline_keyboard: [buttons.map((btn: any) => ({
                text: btn.name,
                url: btn.url
              }))]
            } : undefined;

            await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: channelId,
                text: settings.messageText,
                reply_markup: inlineKeyboard,
                parse_mode: "HTML"
              })
            });
            sentCount++;
          } catch (error) {
            console.error(`Failed to send to channel ${channelId}:`, error);
            errorCount++;
          }
        }
      } else {
        // Send to all users
        const users = await storage.getAllUsers();
        
        for (const user of users) {
          try {
            const personalizedText = settings.messageText.replace(/<username>/g, user.firstName || user.username);
            const buttons = settings.buttons ? JSON.parse(settings.buttons) : [];
            const inlineKeyboard = buttons.length > 0 ? {
              inline_keyboard: [buttons.map((btn: any) => ({
                text: btn.name,
                url: btn.url
              }))]
            } : undefined;

            await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                chat_id: user.telegramId,
                text: personalizedText,
                reply_markup: inlineKeyboard,
                parse_mode: "HTML"
              })
            });
            sentCount++;
            
            // Small delay to avoid rate limiting
            await new Promise(resolve => setTimeout(resolve, 50));
          } catch (error) {
            console.error(`Failed to send to user ${user.telegramId}:`, error);
            errorCount++;
          }
        }
      }

      // Update last sent time
      await storage.updateWelcomeMessageSettings({
        ...settings,
        lastSentAt: new Date()
      });

      res.json({ 
        message: "Messages sent successfully", 
        sentCount, 
        errorCount 
      });
    } catch (error) {
      console.error("Failed to send welcome messages:", error);
      res.status(500).json({ message: "Failed to send welcome messages" });
    }
  });

  // Big Tasks - User Routes
  app.get("/api/big-tasks", async (req, res) => {
    try {
      const tasks = await storage.getActiveBigTasks();
      res.json({ tasks });
    } catch (error) {
      console.error("Failed to get big tasks:", error);
      res.status(500).json({ message: "Failed to get big tasks" });
    }
  });

  app.get("/api/big-tasks/:id", async (req, res) => {
    try {
      const task = await storage.getBigTaskById(parseInt(req.params.id));
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json({ task });
    } catch (error) {
      res.status(500).json({ message: "Failed to get task" });
    }
  });

  app.get("/api/big-tasks/user/:userId/submissions", async (req, res) => {
    try {
      const submissions = await storage.getUserBigTaskSubmissions(parseInt(req.params.userId));
      res.json({ submissions });
    } catch (error) {
      console.error("Failed to get user submissions:", error);
      res.status(500).json({ message: "Failed to get submissions" });
    }
  });

  app.post("/api/big-tasks/:id/submit", async (req, res) => {
    try {
      const taskId = parseInt(req.params.id);
      const { userId, proofData, proofType } = req.body;

      const task = await storage.getBigTaskById(taskId);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      if (!task.isActive) {
        return res.status(400).json({ message: "This task is no longer active" });
      }

      const existingCount = await storage.getUserBigTaskSubmissionCount(userId, taskId);
      if (existingCount >= task.maxSubmissionsPerUser) {
        return res.status(400).json({ message: "You have already submitted the maximum number of times for this task" });
      }

      const existingSubmission = await storage.getUserBigTaskSubmissionForTask(userId, taskId);
      if (existingSubmission && existingSubmission.status === "pending") {
        return res.status(400).json({ message: "You already have a pending submission for this task" });
      }

      const submission = await storage.createBigTaskSubmission({
        userId,
        taskId,
        proofData,
        proofType: proofType || task.proofType,
        status: "pending"
      });

      res.json({ message: "Submission created successfully", submission });
    } catch (error) {
      console.error("Failed to submit task:", error);
      res.status(500).json({ message: "Failed to submit task" });
    }
  });

  // Big Tasks - Admin Routes
  app.get("/api/admin/big-tasks", async (req, res) => {
    try {
      const tasks = await storage.getBigTasks();
      res.json({ tasks });
    } catch (error) {
      console.error("Failed to get big tasks:", error);
      res.status(500).json({ message: "Failed to get big tasks" });
    }
  });

  app.post("/api/admin/big-tasks", async (req, res) => {
    try {
      const { 
        title, description, instructions, icon, 
        rewardPoints, rewardCurrency, rewardCurrencyAmount,
        proofType, proofLabel, isActive, displayOrder, maxSubmissionsPerUser
      } = req.body;

      const task = await storage.createBigTask({
        title,
        description,
        instructions: instructions || null,
        icon: icon || "ClipboardCheck",
        rewardPoints: rewardPoints || 0,
        rewardCurrency: rewardCurrency || null,
        rewardCurrencyAmount: rewardCurrencyAmount || 0,
        proofType: proofType || "screenshot",
        proofLabel: proofLabel || "Upload Screenshot",
        isActive: isActive !== false,
        displayOrder: displayOrder || 0,
        maxSubmissionsPerUser: maxSubmissionsPerUser || 1
      });

      res.json({ task });
    } catch (error) {
      console.error("Failed to create big task:", error);
      res.status(500).json({ message: "Failed to create big task" });
    }
  });

  app.put("/api/admin/big-tasks/:id", async (req, res) => {
    try {
      const taskId = parseInt(req.params.id);
      const updates = req.body;

      const task = await storage.updateBigTask(taskId, updates);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      res.json({ task });
    } catch (error) {
      console.error("Failed to update big task:", error);
      res.status(500).json({ message: "Failed to update big task" });
    }
  });

  app.delete("/api/admin/big-tasks/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteBigTask(parseInt(req.params.id));
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json({ message: "Task deleted" });
    } catch (error) {
      console.error("Failed to delete big task:", error);
      res.status(500).json({ message: "Failed to delete big task" });
    }
  });

  // Big Task Submissions - Admin Routes
  app.get("/api/admin/big-task-submissions", async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const submissions = await storage.getBigTaskSubmissions(status);
      res.json({ submissions });
    } catch (error) {
      console.error("Failed to get submissions:", error);
      res.status(500).json({ message: "Failed to get submissions" });
    }
  });

  app.post("/api/admin/big-task-submissions/:id/approve", async (req, res) => {
    try {
      const submissionId = parseInt(req.params.id);
      const { reviewerId } = req.body;

      const submission = await storage.approveBigTaskSubmission(submissionId, reviewerId || 1);
      if (!submission) {
        return res.status(404).json({ message: "Submission not found" });
      }

      res.json({ message: "Submission approved and rewards sent", submission });
    } catch (error) {
      console.error("Failed to approve submission:", error);
      res.status(500).json({ message: "Failed to approve submission" });
    }
  });

  app.post("/api/admin/big-task-submissions/:id/reject", async (req, res) => {
    try {
      const submissionId = parseInt(req.params.id);
      const { reviewerId, reviewNotes } = req.body;

      const submission = await storage.rejectBigTaskSubmission(
        submissionId, 
        reviewerId || 1, 
        reviewNotes || "Submission rejected"
      );
      
      if (!submission) {
        return res.status(404).json({ message: "Submission not found" });
      }

      res.json({ message: "Submission rejected", submission });
    } catch (error) {
      console.error("Failed to reject submission:", error);
      res.status(500).json({ message: "Failed to reject submission" });
    }
  });

  // Free Gift Routes
  app.get("/api/free-gift/settings", async (req, res) => {
    try {
      const settings = await storage.getFreeGiftSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get free gift settings" });
    }
  });

  app.get("/api/free-gift/progress/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const settings = await storage.getFreeGiftSettings();
      let progress = await storage.getFreeGiftProgress(userId);
      
      if (!progress) {
        progress = await storage.createFreeGiftProgress(userId);
      }

      const referrals = await storage.getUserReferrals(userId);
      const friendsInvited = referrals.length;

      const canClaim = !progress.hasClaimed && 
                      friendsInvited >= (settings?.friendsRequired || 0) && 
                      progress.adsWatched >= (settings?.adsRequired || 0);

      res.json({
        progress: {
          ...progress,
          friendsInvited,
          canClaim
        }
      });
    } catch (error) {
      console.error("Failed to get free gift progress:", error);
      res.status(500).json({ message: "Failed to get free gift progress" });
    }
  });

  app.post("/api/free-gift/watch-ad", async (req, res) => {
    try {
      const { userId } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const settings = await storage.getFreeGiftSettings();
      let progress = await storage.getFreeGiftProgress(userId);
      
      if (!progress) {
        progress = await storage.createFreeGiftProgress(userId);
      }

      if (progress.hasClaimed) {
        return res.status(400).json({ message: "Gift already claimed" });
      }

      if (progress.adsWatched >= (settings?.adsRequired || 0)) {
        return res.status(400).json({ message: "Ad requirement already completed" });
      }

      // Update progress
      await storage.updateFreeGiftProgress(userId, {
        adsWatched: progress.adsWatched + 1
      });

      // Give ad reward points
      const reward = settings?.adRewardPoints || 100;
      await storage.updateUser(userId, {
        points: user.points + reward
      });

      res.json({ message: "Ad watched successfully", reward });
    } catch (error) {
      console.error("Failed to watch ad:", error);
      res.status(500).json({ message: "Failed to watch ad" });
    }
  });

  app.post("/api/free-gift/claim", async (req, res) => {
    try {
      const { userId } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const settings = await storage.getFreeGiftSettings();
      let progress = await storage.getFreeGiftProgress(userId);
      
      if (!progress) {
        progress = await storage.createFreeGiftProgress(userId);
      }

      if (progress.hasClaimed) {
        return res.status(400).json({ message: "Gift already claimed" });
      }

      const referrals = await storage.getUserReferrals(userId);
      const friendsInvited = referrals.length;

      if (friendsInvited < (settings?.friendsRequired || 0)) {
        return res.status(400).json({ message: "Friends requirement not met" });
      }

      if (progress.adsWatched < (settings?.adsRequired || 0)) {
        return res.status(400).json({ message: "Ads requirement not met" });
      }

      // Mark as claimed
      await storage.updateFreeGiftProgress(userId, {
        hasClaimed: true,
        claimedAt: new Date()
      });

      // Give reward
      const reward = settings?.rewardPoints || 5000;
      await storage.updateUser(userId, {
        points: user.points + reward
      });

      res.json({ message: "Gift claimed successfully", reward });
    } catch (error) {
      console.error("Failed to claim gift:", error);
      res.status(500).json({ message: "Failed to claim gift" });
    }
  });

  // Admin - Free Gift Settings
  app.get("/api/admin/free-gift/settings", async (req, res) => {
    try {
      const settings = await storage.getFreeGiftSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get free gift settings" });
    }
  });

  app.post("/api/admin/free-gift/settings", async (req, res) => {
    try {
      const { rewardPoints, friendsRequired, adsRequired, adRewardPoints, isActive } = req.body;
      const settings = await storage.updateFreeGiftSettings({
        rewardPoints,
        friendsRequired,
        adsRequired,
        adRewardPoints,
        isActive
      });
      res.json({ settings });
    } catch (error) {
      console.error("Failed to update free gift settings:", error);
      res.status(500).json({ message: "Failed to update free gift settings" });
    }
  });

  // Admin - Free Gift Stats
  app.get("/api/admin/free-gift/stats", async (req, res) => {
    try {
      const stats = await storage.getFreeGiftStats();
      res.json({ stats });
    } catch (error) {
      console.error("Failed to get free gift stats:", error);
      res.status(500).json({ message: "Failed to get free gift stats" });
    }
  });

  // Admin - Reset Free Gift Progress
  app.post("/api/admin/free-gift/reset", async (req, res) => {
    try {
      await storage.resetAllFreeGiftProgress();
      res.json({ message: "All free gift progress has been reset" });
    } catch (error) {
      console.error("Failed to reset free gift progress:", error);
      res.status(500).json({ message: "Failed to reset free gift progress" });
    }
  });

  // Mandatory Channels - Public Routes
  app.get("/api/mandatory-channels", async (req, res) => {
    try {
      const channels = await storage.getMandatoryChannels();
      res.json({ channels });
    } catch (error) {
      console.error("Failed to get mandatory channels:", error);
      res.status(500).json({ message: "Failed to get mandatory channels" });
    }
  });

  app.get("/api/user/:userId/channel-subscription", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const subscription = await storage.getUserChannelSubscription(userId);
      res.json({ subscription });
    } catch (error) {
      res.status(500).json({ message: "Failed to get subscription status" });
    }
  });

  app.post("/api/user/:userId/verify-channels", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { chatId } = req.body;

      if (!chatId) {
        return res.status(400).json({ verified: false, message: "Chat ID is required" });
      }

      const channels = await storage.getMandatoryChannels();
      
      if (channels.length === 0) {
        // No mandatory channels, user is verified
        const subscription = await storage.verifyUserChannelSubscription(userId);
        return res.json({ verified: true, subscription });
      }

      // التحقق من الاشتراك في كل قناة - صارم (يجب أن يكون البوت أدمن في القنوات)
      let allSubscribed = true;
      const checkResults = [];
      const missingChannels = [];

      for (const channel of channels) {
        try {
          // Prepare channel identifier - make sure it has @ prefix
          let channelId = channel.channelUsername;
          if (!channelId.startsWith('@')) {
            channelId = `@${channelId}`;
          }

          console.log(`🔍 Checking subscription for user ${chatId} in channel ${channelId}`);

          const response = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/getChatMember`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: channelId,
              user_id: parseInt(chatId)
            }),
            timeout: 8000
          });

          const data = await response.json();
          
          console.log(`Channel ${channelId} response:`, data);

          // Check if API call was successful
          if (!data.ok) {
            // API error (bot not admin, channel not found, etc.) - صارم: يجب الاشتراك
            console.log(`⚠️ API error for ${channelId}: ${data.description} - تأكد أن البوت أدمن في القناة`);
            checkResults.push({ channel: channelId, subscribed: false, error: data.description });
            allSubscribed = false;
            missingChannels.push(channel.channelName || channelId);
          } else {
            // Check if user is a member
            const isMember = ['member', 'administrator', 'creator', 'restricted'].includes(data.result?.status);
            
            if (isMember) {
              console.log(`✅ User ${chatId} is member of ${channelId}`);
              checkResults.push({ channel: channelId, subscribed: true });
            } else {
              // User explicitly NOT a member (left, kicked, etc.)
              console.log(`❌ User ${chatId} is NOT member of ${channelId} (status: ${data.result?.status})`);
              checkResults.push({ channel: channelId, subscribed: false });
              allSubscribed = false;
              missingChannels.push(channel.channelName || channelId);
            }
          }
        } catch (error) {
          console.error(`⚠️ Error checking channel ${channel.channelUsername}:`, error.message);
          // صارم: أي خطأ يعني عدم التحقق
          checkResults.push({ channel: channel.channelUsername, subscribed: false, error: error.message });
          allSubscribed = false;
          missingChannels.push(channel.channelName || channel.channelUsername);
        }
      }

      console.log(`📊 Verification results:`, checkResults);

      // يجب الاشتراك في جميع القنوات للاستمرار
      if (allSubscribed) {
        console.log(`✅ User ${userId} verified successfully`);
        const subscription = await storage.verifyUserChannelSubscription(userId);
        return res.json({ verified: true, subscription, message: "تم التحقق بنجاح! مرحباً بك" });
      } else {
        console.log(`❌ User ${userId} not verified. Missing channels: ${missingChannels.join(", ")}`);
        return res.json({ 
          verified: false, 
          message: `يرجى الاشتراك في القنوات التالية أولاً: ${missingChannels.join(", ")}`,
          details: checkResults
        });
      }
    } catch (error) {
      console.error("❌ Failed to verify channels:", error);
      res.status(500).json({ 
        verified: false,
        message: "حدث خطأ في التحقق. يرجى المحاولة مرة أخرى",
        error: error.message 
      });
    }
  });

  // Admin - Mandatory Channels Management
  app.get("/api/admin/mandatory-channels", async (req, res) => {
    try {
      const channels = await storage.getMandatoryChannels();
      res.json({ channels });
    } catch (error) {
      console.error("Failed to get mandatory channels:", error);
      res.status(500).json({ message: "Failed to get mandatory channels" });
    }
  });

  app.post("/api/admin/mandatory-channels", async (req, res) => {
    try {
      const { channelUsername, channelName, displayOrder } = req.body;
      const channel = await storage.createMandatoryChannel({
        channelUsername,
        channelName,
        displayOrder: displayOrder || 0,
        isActive: true
      });
      res.json({ channel });
    } catch (error) {
      console.error("Failed to create channel:", error);
      res.status(500).json({ message: "Failed to create channel" });
    }
  });

  app.put("/api/admin/mandatory-channels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const channel = await storage.updateMandatoryChannel(id, updates);
      res.json({ channel });
    } catch (error) {
      res.status(500).json({ message: "Failed to update channel" });
    }
  });

  app.delete("/api/admin/mandatory-channels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteMandatoryChannel(id);
      res.json({ message: "Channel deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete channel" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}