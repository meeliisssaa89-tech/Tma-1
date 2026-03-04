var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  adTasks: () => adTasks2,
  adminSessions: () => adminSessions,
  adminUsers: () => adminUsers,
  appTasks: () => appTasks,
  bigTaskRelations: () => bigTaskRelations,
  bigTaskSubmissionRelations: () => bigTaskSubmissionRelations,
  bigTaskSubmissions: () => bigTaskSubmissions,
  bigTasks: () => bigTasks,
  depositMethods: () => depositMethods,
  depositRequestRelations: () => depositRequestRelations,
  depositRequests: () => depositRequests,
  exchangeRateInfoSettings: () => exchangeRateInfoSettings,
  exchangeRates: () => exchangeRates,
  freeGiftProgress: () => freeGiftProgress,
  freeGiftSettings: () => freeGiftSettings,
  insertAdminUserSchema: () => insertAdminUserSchema,
  insertAppTaskSchema: () => insertAppTaskSchema,
  insertBigTaskSchema: () => insertBigTaskSchema,
  insertBigTaskSubmissionSchema: () => insertBigTaskSubmissionSchema,
  insertDepositMethodSchema: () => insertDepositMethodSchema,
  insertDepositRequestSchema: () => insertDepositRequestSchema,
  insertExchangeRateInfoSettingsSchema: () => insertExchangeRateInfoSettingsSchema,
  insertExchangeRateSchema: () => insertExchangeRateSchema,
  insertFreeGiftSettingsSchema: () => insertFreeGiftSettingsSchema,
  insertInvestmentPackageSchema: () => insertInvestmentPackageSchema,
  insertLinkTaskSchema: () => insertLinkTaskSchema,
  insertMandatoryChannelSchema: () => insertMandatoryChannelSchema,
  insertPointsExchangeSettingsSchema: () => insertPointsExchangeSettingsSchema,
  insertQuestSchema: () => insertQuestSchema,
  insertSupportSettingsSchema: () => insertSupportSettingsSchema,
  insertUserInvestmentSchema: () => insertUserInvestmentSchema,
  insertUserSchema: () => insertUserSchema,
  insertWelcomeMessageSettingsSchema: () => insertWelcomeMessageSettingsSchema,
  insertWithdrawalChannelSettingsSchema: () => insertWithdrawalChannelSettingsSchema,
  insertWithdrawalInfoSettingsSchema: () => insertWithdrawalInfoSettingsSchema,
  insertWithdrawalMethodSchema: () => insertWithdrawalMethodSchema,
  insertWithdrawalRequestSchema: () => insertWithdrawalRequestSchema,
  investmentPackageRelations: () => investmentPackageRelations,
  investmentPackages: () => investmentPackages,
  linkTasks: () => linkTasks,
  mandatoryChannels: () => mandatoryChannels,
  pointsExchangeSettings: () => pointsExchangeSettings,
  questProgress: () => questProgress,
  questProgressRelations: () => questProgressRelations,
  quests: () => quests,
  referralRelations: () => referralRelations,
  referrals: () => referrals,
  supportSettings: () => supportSettings,
  taskCompletionRelations: () => taskCompletionRelations,
  taskCompletions: () => taskCompletions,
  userChannelSubscriptions: () => userChannelSubscriptions,
  userInvestmentRelations: () => userInvestmentRelations,
  userInvestments: () => userInvestments,
  userRelations: () => userRelations,
  users: () => users,
  welcomeMessageSettings: () => welcomeMessageSettings,
  withdrawalChannelSettings: () => withdrawalChannelSettings,
  withdrawalInfoSettings: () => withdrawalInfoSettings,
  withdrawalMethods: () => withdrawalMethods,
  withdrawalRequestRelations: () => withdrawalRequestRelations,
  withdrawalRequests: () => withdrawalRequests
});
import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
var users, adTasks2, appTasks, linkTasks, taskCompletions, quests, questProgress, referrals, withdrawalRequests, depositMethods, withdrawalMethods, withdrawalInfoSettings, exchangeRateInfoSettings, welcomeMessageSettings, exchangeRates, investmentPackages, userInvestments, depositRequests, supportSettings, withdrawalChannelSettings, pointsExchangeSettings, bigTasks, bigTaskSubmissions, userRelations, taskCompletionRelations, questProgressRelations, referralRelations, withdrawalRequestRelations, investmentPackageRelations, userInvestmentRelations, depositRequestRelations, bigTaskRelations, bigTaskSubmissionRelations, freeGiftSettings, freeGiftProgress, mandatoryChannels, userChannelSubscriptions, insertSupportSettingsSchema, insertWithdrawalChannelSettingsSchema, insertUserSchema, insertAppTaskSchema, insertLinkTaskSchema, insertQuestSchema, insertWithdrawalRequestSchema, insertDepositMethodSchema, insertWithdrawalMethodSchema, insertExchangeRateSchema, insertInvestmentPackageSchema, insertUserInvestmentSchema, insertDepositRequestSchema, insertPointsExchangeSettingsSchema, insertWithdrawalInfoSettingsSchema, insertExchangeRateInfoSettingsSchema, insertWelcomeMessageSettingsSchema, insertBigTaskSchema, insertBigTaskSubmissionSchema, insertFreeGiftSettingsSchema, insertMandatoryChannelSchema, adminUsers, adminSessions, insertAdminUserSchema;
var init_schema = __esm({
  "shared/schema.ts"() {
    "use strict";
    users = pgTable("users", {
      id: serial("id").primaryKey(),
      telegramId: text("telegram_id").notNull().unique(),
      username: text("username").notNull(),
      firstName: text("first_name").notNull(),
      lastName: text("last_name"),
      points: integer("points").notNull().default(0),
      coinBalance: integer("coin_balance").notNull().default(0),
      // converted coins
      usdBalance: integer("usd_balance").notNull().default(0),
      // in cents
      egpBalance: integer("egp_balance").notNull().default(0),
      // in piastres
      // Separate investment balances for Points Investment section
      investmentUsdBalance: integer("investment_usd_balance").notNull().default(0),
      // in cents
      investmentEgpBalance: integer("investment_egp_balance").notNull().default(0),
      // in piastres
      adsWatchedToday: integer("ads_watched_today").notNull().default(0),
      lastAdWatch: timestamp("last_ad_watch"),
      adLimitResetTime: timestamp("ad_limit_reset_time"),
      referralCode: text("referral_code").notNull().unique(),
      // User's own 6-digit referral code
      referredByCode: text("referred_by_code"),
      // The referral code that invited this user
      referredById: integer("referred_by_id"),
      // ID of the user who invited this user
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    adTasks2 = pgTable("ad_tasks", {
      id: serial("id").primaryKey(),
      pointsPerView: integer("points_per_view").notNull().default(250),
      dailyLimit: integer("daily_limit").notNull().default(15),
      cooldownSeconds: integer("cooldown_seconds").notNull().default(10),
      cooldownMinutes: integer("cooldown_minutes").notNull().default(0.25),
      isActive: boolean("is_active").notNull().default(true)
    });
    appTasks = pgTable("app_tasks", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      description: text("description").notNull(),
      url: text("url").notNull(),
      reward: integer("reward").notNull(),
      logoUrl: text("logo_url"),
      isActive: boolean("is_active").notNull().default(true),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    linkTasks = pgTable("link_tasks", {
      id: serial("id").primaryKey(),
      title: text("title").notNull(),
      description: text("description").notNull(),
      url: text("url").notNull(),
      reward: integer("reward").notNull(),
      isActive: boolean("is_active").notNull().default(true),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    taskCompletions = pgTable("task_completions", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull(),
      taskType: text("task_type").notNull(),
      // "app" | "link"
      taskId: integer("task_id").notNull(),
      completedAt: timestamp("completed_at").notNull().defaultNow()
    });
    quests = pgTable("quests", {
      id: serial("id").primaryKey(),
      title: text("title").notNull(),
      description: text("description").notNull(),
      type: text("type").notNull(),
      // "invite_friends" | "watch_ads" | "complete_tasks"
      target: integer("target").notNull(),
      reward: integer("reward").notNull(),
      icon: text("icon").notNull(),
      isActive: boolean("is_active").notNull().default(true)
    });
    questProgress = pgTable("quest_progress", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull(),
      questId: integer("quest_id").notNull(),
      progress: integer("progress").notNull().default(0),
      isCompleted: boolean("is_completed").notNull().default(false),
      completedAt: timestamp("completed_at")
    });
    referrals = pgTable("referrals", {
      id: serial("id").primaryKey(),
      referrerId: integer("referrer_id").notNull(),
      referredId: integer("referred_id").notNull(),
      pointsEarned: integer("points_earned").notNull().default(1e3),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    withdrawalRequests = pgTable("withdrawal_requests", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull(),
      amount: integer("amount").notNull(),
      currency: text("currency").notNull(),
      // "usd" | "egp"
      method: text("method").notNull(),
      accountDetails: text("account_details"),
      status: text("status").notNull().default("pending"),
      // "pending" | "approved" | "rejected"
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    depositMethods = pgTable("deposit_methods", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      description: text("description"),
      image: text("image"),
      extraFieldType: text("extra_field_type"),
      // "text", "email", "file"
      extraFieldLabel: text("extra_field_label"),
      isActive: boolean("is_active").notNull().default(true),
      minAmount: integer("min_amount").notNull().default(0),
      maxAmount: integer("max_amount").notNull().default(1e6),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    withdrawalMethods = pgTable("withdrawal_methods", {
      id: serial("id").primaryKey(),
      name: text("name").notNull(),
      description: text("description"),
      currency: text("currency").notNull().default("USD"),
      // e.g., "USD", "EGP", "USDT (TRC20)"
      isActive: boolean("is_active").notNull().default(true),
      minAmount: text("min_amount").notNull().default("0"),
      // Support decimals like "0.1", "0.5"
      maxAmount: text("max_amount").notNull().default("1000000"),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    withdrawalInfoSettings = pgTable("withdrawal_info_settings", {
      id: serial("id").primaryKey(),
      infoText: text("info_text").notNull().default("Minimum withdrawal: $1 USD | \xA350 EGP | Processing time: 1\u20133 business days"),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    exchangeRateInfoSettings = pgTable("exchange_rate_info_settings", {
      id: serial("id").primaryKey(),
      infoText: text("info_text").notNull().default("20000 AD points = $2 USD | 200 points = \xA3100 EGP"),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    welcomeMessageSettings = pgTable("welcome_message_settings", {
      id: serial("id").primaryKey(),
      messageText: text("message_text").notNull().default("Welcome <username>! \u{1F389}"),
      targetType: text("target_type").notNull().default("users"),
      // "users" | "channels"
      channelIds: text("channel_ids"),
      // Comma-separated channel IDs
      isScheduled: boolean("is_scheduled").notNull().default(false),
      scheduleIntervalHours: integer("schedule_interval_hours").notNull().default(24),
      lastSentAt: timestamp("last_sent_at"),
      buttons: text("buttons"),
      // JSON array of {name, url}
      isActive: boolean("is_active").notNull().default(true),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    exchangeRates = pgTable("exchange_rates", {
      id: serial("id").primaryKey(),
      fromCurrency: text("from_currency").notNull(),
      // "points"
      toCurrency: text("to_currency").notNull(),
      // "usd" | "egp"
      rate: text("rate").notNull(),
      // decimal rate as string to preserve precision
      isActive: boolean("is_active").notNull().default(true),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    investmentPackages = pgTable("investment_packages", {
      id: serial("id").primaryKey(),
      title: text("title").notNull(),
      type: text("type").notNull(),
      // "own" | "points"
      price: integer("price").notNull(),
      numberOfDays: integer("number_of_days").notNull(),
      rewardPerTask: integer("reward_per_task").notNull(),
      rewardCurrency: text("reward_currency").notNull(),
      // "points" | "coin" | "usd" | "egp"
      adRewardPercentage: integer("ad_reward_percentage").notNull().default(10),
      // Percentage of daily reward for watching ads
      isActive: boolean("is_active").notNull().default(true),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    userInvestments = pgTable("user_investments", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
      packageId: integer("package_id").notNull().references(() => investmentPackages.id, { onDelete: "cascade" }),
      startDate: timestamp("start_date").notNull().defaultNow(),
      endDate: timestamp("end_date").notNull(),
      isActive: boolean("is_active").notNull().default(true),
      tasksCompletedToday: integer("tasks_completed_today").notNull().default(0),
      lastTaskDate: timestamp("last_task_date"),
      adsWatchedToday: integer("ads_watched_today").notNull().default(0),
      lastAdWatch: timestamp("last_ad_watch"),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    depositRequests = pgTable("deposit_requests", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull(),
      amount: integer("amount").notNull(),
      currency: text("currency").notNull(),
      // "usd" | "egp"
      method: text("method").notNull(),
      depositType: text("deposit_type").notNull(),
      // "main" | "investment"
      accountDetails: text("account_details"),
      transactionProof: text("transaction_proof"),
      status: text("status").notNull().default("pending"),
      // "pending" | "approved" | "rejected"
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    supportSettings = pgTable("support_settings", {
      id: serial("id").primaryKey(),
      telegramUsername: text("telegram_username").notNull(),
      // e.g., "@support_bot"
      isActive: boolean("is_active").notNull().default(true),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    withdrawalChannelSettings = pgTable("withdrawal_channel_settings", {
      id: serial("id").primaryKey(),
      botToken: text("bot_token").notNull(),
      channelId: text("channel_id").notNull(),
      isActive: boolean("is_active").notNull().default(true),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    pointsExchangeSettings = pgTable("points_exchange_settings", {
      id: serial("id").primaryKey(),
      minimumPoints: integer("minimum_points").notNull().default(5e3),
      infoMessage: text("info_message").notNull().default("You must have at least 5,000 points to exchange."),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    bigTasks = pgTable("big_tasks", {
      id: serial("id").primaryKey(),
      title: text("title").notNull(),
      description: text("description").notNull(),
      instructions: text("instructions"),
      icon: text("icon").notNull().default("ClipboardCheck"),
      iconUrl: text("icon_url"),
      // Custom icon URL
      taskUrl: text("task_url"),
      // URL to complete the task
      rewardPoints: integer("reward_points").notNull().default(0),
      rewardCurrency: text("reward_currency"),
      rewardCurrencyAmount: integer("reward_currency_amount").notNull().default(0),
      proofType: text("proof_type").notNull().default("screenshot"),
      proofLabel: text("proof_label").notNull().default("Upload Screenshot"),
      isActive: boolean("is_active").notNull().default(true),
      displayOrder: integer("display_order").notNull().default(0),
      maxSubmissionsPerUser: integer("max_submissions_per_user").notNull().default(1),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    bigTaskSubmissions = pgTable("big_task_submissions", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
      taskId: integer("task_id").notNull().references(() => bigTasks.id, { onDelete: "cascade" }),
      proofData: text("proof_data").notNull(),
      proofType: text("proof_type").notNull(),
      status: text("status").notNull().default("pending"),
      reviewNotes: text("review_notes"),
      reviewerId: integer("reviewer_id"),
      rewardPointsAwarded: integer("reward_points_awarded").notNull().default(0),
      rewardCurrencyAwarded: integer("reward_currency_awarded").notNull().default(0),
      rewardCurrencyType: text("reward_currency_type"),
      createdAt: timestamp("created_at").notNull().defaultNow(),
      reviewedAt: timestamp("reviewed_at")
    });
    userRelations = relations(users, ({ many }) => ({
      taskCompletions: many(taskCompletions),
      questProgress: many(questProgress),
      referrals: many(referrals),
      withdrawalRequests: many(withdrawalRequests)
    }));
    taskCompletionRelations = relations(taskCompletions, ({ one }) => ({
      user: one(users, {
        fields: [taskCompletions.userId],
        references: [users.id]
      })
    }));
    questProgressRelations = relations(questProgress, ({ one }) => ({
      user: one(users, {
        fields: [questProgress.userId],
        references: [users.id]
      }),
      quest: one(quests, {
        fields: [questProgress.questId],
        references: [quests.id]
      })
    }));
    referralRelations = relations(referrals, ({ one }) => ({
      referrer: one(users, {
        fields: [referrals.referrerId],
        references: [users.id]
      }),
      referred: one(users, {
        fields: [referrals.referredId],
        references: [users.id]
      })
    }));
    withdrawalRequestRelations = relations(withdrawalRequests, ({ one }) => ({
      user: one(users, {
        fields: [withdrawalRequests.userId],
        references: [users.id]
      })
    }));
    investmentPackageRelations = relations(investmentPackages, ({ many }) => ({
      userInvestments: many(userInvestments)
    }));
    userInvestmentRelations = relations(userInvestments, ({ one }) => ({
      user: one(users, {
        fields: [userInvestments.userId],
        references: [users.id]
      }),
      package: one(investmentPackages, {
        fields: [userInvestments.packageId],
        references: [investmentPackages.id]
      })
    }));
    depositRequestRelations = relations(depositRequests, ({ one }) => ({
      user: one(users, {
        fields: [depositRequests.userId],
        references: [users.id]
      })
    }));
    bigTaskRelations = relations(bigTasks, ({ many }) => ({
      submissions: many(bigTaskSubmissions)
    }));
    bigTaskSubmissionRelations = relations(bigTaskSubmissions, ({ one }) => ({
      user: one(users, {
        fields: [bigTaskSubmissions.userId],
        references: [users.id]
      }),
      task: one(bigTasks, {
        fields: [bigTaskSubmissions.taskId],
        references: [bigTasks.id]
      })
    }));
    freeGiftSettings = pgTable("free_gift_settings", {
      id: serial("id").primaryKey(),
      rewardPoints: integer("reward_points").notNull().default(5e3),
      friendsRequired: integer("friends_required").notNull().default(0),
      adsRequired: integer("ads_required").notNull().default(0),
      adRewardPoints: integer("ad_reward_points").notNull().default(100),
      isActive: boolean("is_active").notNull().default(true),
      updatedAt: timestamp("updated_at").notNull().defaultNow()
    });
    freeGiftProgress = pgTable("free_gift_progress", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
      adsWatched: integer("ads_watched").notNull().default(0),
      hasClaimed: boolean("has_claimed").notNull().default(false),
      claimedAt: timestamp("claimed_at"),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    mandatoryChannels = pgTable("mandatory_channels", {
      id: serial("id").primaryKey(),
      channelUsername: text("channel_username").notNull(),
      // @channel_name
      channelName: text("channel_name").notNull(),
      isActive: boolean("is_active").notNull().default(true),
      displayOrder: integer("display_order").notNull().default(0),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    userChannelSubscriptions = pgTable("user_channel_subscriptions", {
      id: serial("id").primaryKey(),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
      hasVerified: boolean("has_verified").notNull().default(false),
      verifiedAt: timestamp("verified_at"),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    insertSupportSettingsSchema = createInsertSchema(supportSettings).omit({
      id: true,
      updatedAt: true
    });
    insertWithdrawalChannelSettingsSchema = createInsertSchema(withdrawalChannelSettings).omit({
      id: true,
      updatedAt: true
    });
    insertUserSchema = createInsertSchema(users).omit({
      id: true,
      createdAt: true
    });
    insertAppTaskSchema = createInsertSchema(appTasks).omit({
      id: true,
      createdAt: true
    });
    insertLinkTaskSchema = createInsertSchema(linkTasks).omit({
      id: true,
      createdAt: true
    });
    insertQuestSchema = createInsertSchema(quests).omit({
      id: true
    });
    insertWithdrawalRequestSchema = createInsertSchema(withdrawalRequests).omit({
      id: true,
      createdAt: true
    });
    insertDepositMethodSchema = createInsertSchema(depositMethods).omit({
      id: true,
      createdAt: true
    });
    insertWithdrawalMethodSchema = createInsertSchema(withdrawalMethods).omit({
      id: true,
      createdAt: true
    });
    insertExchangeRateSchema = createInsertSchema(exchangeRates).omit({
      id: true,
      updatedAt: true
    });
    insertInvestmentPackageSchema = createInsertSchema(investmentPackages).omit({
      id: true,
      createdAt: true
    });
    insertUserInvestmentSchema = createInsertSchema(userInvestments).omit({
      id: true,
      createdAt: true
    });
    insertDepositRequestSchema = createInsertSchema(depositRequests).omit({
      id: true,
      createdAt: true
    });
    insertPointsExchangeSettingsSchema = createInsertSchema(pointsExchangeSettings).omit({
      id: true,
      updatedAt: true
    });
    insertWithdrawalInfoSettingsSchema = createInsertSchema(withdrawalInfoSettings).omit({
      id: true,
      updatedAt: true
    });
    insertExchangeRateInfoSettingsSchema = createInsertSchema(exchangeRateInfoSettings).omit({
      id: true,
      updatedAt: true
    });
    insertWelcomeMessageSettingsSchema = createInsertSchema(welcomeMessageSettings).omit({
      id: true,
      updatedAt: true
    });
    insertBigTaskSchema = createInsertSchema(bigTasks).omit({
      id: true,
      createdAt: true
    });
    insertBigTaskSubmissionSchema = createInsertSchema(bigTaskSubmissions).omit({
      id: true,
      createdAt: true,
      reviewedAt: true
    });
    insertFreeGiftSettingsSchema = createInsertSchema(freeGiftSettings).omit({
      id: true,
      updatedAt: true
    });
    insertMandatoryChannelSchema = createInsertSchema(mandatoryChannels).omit({
      id: true,
      createdAt: true
    });
    adminUsers = pgTable("admin_users", {
      id: serial("id").primaryKey(),
      email: text("email").notNull().unique(),
      passwordHash: text("password_hash").notNull(),
      twoFactorSecret: text("two_factor_secret"),
      twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
      lastLogin: timestamp("last_login"),
      failedLoginAttempts: integer("failed_login_attempts").notNull().default(0),
      lockedUntil: timestamp("locked_until"),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    adminSessions = pgTable("admin_sessions", {
      id: serial("id").primaryKey(),
      adminId: integer("admin_id").notNull().references(() => adminUsers.id, { onDelete: "cascade" }),
      sessionToken: text("session_token").notNull().unique(),
      twoFactorVerified: boolean("two_factor_verified").notNull().default(false),
      expiresAt: timestamp("expires_at").notNull(),
      createdAt: timestamp("created_at").notNull().defaultNow()
    });
    insertAdminUserSchema = createInsertSchema(adminUsers).omit({
      id: true,
      createdAt: true,
      lastLogin: true,
      failedLoginAttempts: true,
      lockedUntil: true
    });
  }
});

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/db.ts
init_schema();
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
function getDatabaseUrl() {
  if (process.env.PGHOST && process.env.PGUSER && process.env.PGPASSWORD && process.env.PGDATABASE) {
    return `postgresql://${process.env.PGUSER}:${process.env.PGPASSWORD}@${process.env.PGHOST}/${process.env.PGDATABASE}`;
  }
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var databaseUrl = getDatabaseUrl();
var pool = new Pool({ connectionString: databaseUrl });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
init_schema();
import { eq, and, gte, lt, desc, asc } from "drizzle-orm";
var DatabaseStorage = class {
  // Users
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || void 0;
  }
  async getUserByTelegramId(telegramId) {
    const [user] = await db.select().from(users).where(eq(users.telegramId, telegramId));
    return user || void 0;
  }
  async getUserByReferralCode(referralCode) {
    const [user] = await db.select().from(users).where(eq(users.referralCode, referralCode));
    return user || void 0;
  }
  async generateUniqueReferralCode() {
    let code;
    let exists = true;
    while (exists) {
      code = Math.random().toString(36).substring(2, 8).toUpperCase();
      const existing = await this.getUserByReferralCode(code);
      exists = !!existing;
    }
    return code;
  }
  async createUser(insertUser) {
    try {
      console.log("Creating user with data:", insertUser);
      const [user] = await db.insert(users).values(insertUser).returning();
      console.log("User created successfully:", user);
      return user;
    } catch (error) {
      console.error("Database error creating user:", error);
      throw error;
    }
  }
  async updateUser(id, updates) {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user || void 0;
  }
  // Tasks
  async getAppTasks() {
    return await db.select().from(appTasks).where(eq(appTasks.isActive, true));
  }
  async getLinkTasks() {
    return await db.select().from(linkTasks).where(eq(linkTasks.isActive, true));
  }
  async getAdTaskSettings() {
    try {
      const [settings] = await db.select().from(adTasks).where(eq(adTasks.isActive, true));
      if (!settings) {
        const [newSettings] = await db.insert(adTasks).values({
          pointsPerView: 150,
          dailyLimit: 15,
          cooldownSeconds: 10,
          cooldownMinutes: "0.25",
          isActive: true
        }).returning();
        return newSettings;
      }
      return settings;
    } catch (error) {
      return {
        id: 1,
        pointsPerView: 150,
        dailyLimit: 15,
        cooldownSeconds: 10,
        cooldownMinutes: "0.25",
        isActive: true,
        createdAt: /* @__PURE__ */ new Date()
      };
    }
  }
  async createAppTask(insertTask) {
    const [task] = await db.insert(appTasks).values(insertTask).returning();
    return task;
  }
  async createLinkTask(insertTask) {
    const [task] = await db.insert(linkTasks).values(insertTask).returning();
    return task;
  }
  async updateAppTask(id, updates) {
    const [task] = await db.update(appTasks).set(updates).where(eq(appTasks.id, id)).returning();
    return task || void 0;
  }
  async updateLinkTask(id, updates) {
    const [task] = await db.update(linkTasks).set(updates).where(eq(linkTasks.id, id)).returning();
    return task || void 0;
  }
  async deleteAppTask(id) {
    const result = await db.delete(appTasks).where(eq(appTasks.id, id));
    return (result.rowCount || 0) > 0;
  }
  async deleteLinkTask(id) {
    const result = await db.delete(linkTasks).where(eq(linkTasks.id, id));
    return (result.rowCount || 0) > 0;
  }
  // Task Completions
  async getTaskCompletion(userId, taskType, taskId) {
    const [completion] = await db.select().from(taskCompletions).where(and(
      eq(taskCompletions.userId, userId),
      eq(taskCompletions.taskType, taskType),
      eq(taskCompletions.taskId, taskId)
    ));
    return completion || void 0;
  }
  async createTaskCompletion(userId, taskType, taskId) {
    const [completion] = await db.insert(taskCompletions).values({ userId, taskType, taskId }).returning();
    return completion;
  }
  async getUserTaskCompletions(userId) {
    return await db.select().from(taskCompletions).where(eq(taskCompletions.userId, userId));
  }
  // Quests
  async getQuests() {
    return await db.select().from(quests).where(eq(quests.isActive, true));
  }
  async createQuest(insertQuest) {
    const [quest] = await db.insert(quests).values(insertQuest).returning();
    return quest;
  }
  async updateQuest(id, updates) {
    const [quest] = await db.update(quests).set(updates).where(eq(quests.id, id)).returning();
    return quest || void 0;
  }
  async deleteQuest(id) {
    const result = await db.delete(quests).where(eq(quests.id, id));
    return (result.rowCount || 0) > 0;
  }
  async getUserQuestProgress(userId) {
    return await db.select().from(questProgress).where(eq(questProgress.userId, userId));
  }
  async updateQuestProgress(userId, questId, progress) {
    const [existing] = await db.select().from(questProgress).where(and(
      eq(questProgress.userId, userId),
      eq(questProgress.questId, questId)
    ));
    if (existing) {
      const [updated] = await db.update(questProgress).set({ progress }).where(eq(questProgress.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(questProgress).values({ userId, questId, progress }).returning();
      return created;
    }
  }
  async updateQuestProgressCompletion(userId, questId, isCompleted) {
    const [existing] = await db.select().from(questProgress).where(and(
      eq(questProgress.userId, userId),
      eq(questProgress.questId, questId)
    ));
    if (existing) {
      const [updated] = await db.update(questProgress).set({
        isCompleted,
        completedAt: isCompleted ? /* @__PURE__ */ new Date() : null
      }).where(eq(questProgress.id, existing.id)).returning();
      return updated;
    } else {
      throw new Error("Quest progress not found");
    }
  }
  async createQuestProgressWithCompletion(userId, questId, progress, isCompleted) {
    const [created] = await db.insert(questProgress).values({
      userId,
      questId,
      progress,
      isCompleted,
      completedAt: isCompleted ? /* @__PURE__ */ new Date() : null
    }).returning();
    return created;
  }
  // Referrals
  async getUserReferrals(userId) {
    try {
      return await db.select().from(referrals).where(eq(referrals.referrerId, userId));
    } catch (error) {
      console.error("Error getting user referrals:", error);
      return [];
    }
  }
  async getAllReferrals() {
    try {
      return await db.select().from(referrals);
    } catch (error) {
      console.error("Error getting all referrals:", error);
      return [];
    }
  }
  async createReferral(referrerId, referredId) {
    const [referral] = await db.insert(referrals).values({ referrerId, referredId, pointsEarned: 1e3 }).returning();
    return referral;
  }
  // Withdrawals
  async getWithdrawalRequests() {
    return await db.select().from(withdrawalRequests);
  }
  async getUserWithdrawalRequests(userId) {
    return await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.userId, userId));
  }
  async createWithdrawalRequest(insertRequest) {
    const [request] = await db.insert(withdrawalRequests).values(insertRequest).returning();
    return request;
  }
  // Admin - Payment Methods
  async getDepositMethods() {
    try {
      return await db.select().from(depositMethods);
    } catch (error) {
      console.error("Error getting deposit methods:", error);
      return [];
    }
  }
  async createDepositMethod(insertMethod) {
    try {
      console.log("Creating deposit method with data:", insertMethod);
      const [method] = await db.insert(depositMethods).values(insertMethod).returning();
      console.log("Deposit method created successfully:", method);
      return method;
    } catch (error) {
      console.error("Error creating deposit method:", error);
      throw error;
    }
  }
  async updateDepositMethod(id, updates) {
    const [method] = await db.update(depositMethods).set(updates).where(eq(depositMethods.id, id)).returning();
    return method || void 0;
  }
  async deleteDepositMethod(id) {
    const [deleted] = await db.delete(depositMethods).where(eq(depositMethods.id, id)).returning();
    return !!deleted;
  }
  async getDepositRequestById(id) {
    const [request] = await db.select().from(depositRequests).where(eq(depositRequests.id, id));
    return request || void 0;
  }
  async updateDepositRequestStatus(id, status) {
    await db.update(depositRequests).set({ status }).where(eq(depositRequests.id, id));
  }
  async getDepositRequests() {
    return await db.select().from(depositRequests);
  }
  async getUserDepositRequests(userId) {
    return await db.select().from(depositRequests).where(eq(depositRequests.userId, userId));
  }
  async createDepositRequest(insertRequest) {
    const [request] = await db.insert(depositRequests).values(insertRequest).returning();
    return request;
  }
  async getWithdrawalMethods() {
    return await db.select().from(withdrawalMethods);
  }
  async createWithdrawalMethod(insertMethod) {
    const [method] = await db.insert(withdrawalMethods).values(insertMethod).returning();
    return method;
  }
  async updateWithdrawalMethod(id, updates) {
    const [method] = await db.update(withdrawalMethods).set(updates).where(eq(withdrawalMethods.id, id)).returning();
    return method || void 0;
  }
  async deleteWithdrawalMethod(id) {
    const result = await db.delete(withdrawalMethods).where(eq(withdrawalMethods.id, id));
    return (result.rowCount || 0) > 0;
  }
  // Admin - Exchange Rates
  async getExchangeRates() {
    return await db.select().from(exchangeRates);
  }
  async createExchangeRate(insertRate) {
    const [rate] = await db.insert(exchangeRates).values(insertRate).returning();
    return rate;
  }
  async updateExchangeRate(id, updates) {
    const [rate] = await db.update(exchangeRates).set(updates).where(eq(exchangeRates.id, id)).returning();
    return rate || void 0;
  }
  async deleteExchangeRate(id) {
    const result = await db.delete(exchangeRates).where(eq(exchangeRates.id, id));
    return (result.rowCount || 0) > 0;
  }
  // Investment Packages
  async getInvestmentPackages(type) {
    try {
      if (type) {
        return await db.select().from(investmentPackages).where(eq(investmentPackages.type, type));
      }
      return await db.select().from(investmentPackages);
    } catch (error) {
      console.error("Error getting investment packages:", error);
      return [];
    }
  }
  async createInvestmentPackage(data) {
    const [package_] = await db.insert(investmentPackages).values(data).returning();
    return package_;
  }
  async updateInvestmentPackage(id, updates) {
    const [package_] = await db.update(investmentPackages).set(updates).where(eq(investmentPackages.id, id)).returning();
    return package_;
  }
  async deleteInvestmentPackage(id) {
    const result = await db.delete(investmentPackages).where(eq(investmentPackages.id, id));
    return (result.rowCount || 0) > 0;
  }
  // User Investments
  async getUserInvestments(userId) {
    return await db.select({
      id: userInvestments.id,
      userId: userInvestments.userId,
      packageId: userInvestments.packageId,
      startDate: userInvestments.startDate,
      endDate: userInvestments.endDate,
      isActive: userInvestments.isActive,
      tasksCompletedToday: userInvestments.tasksCompletedToday,
      lastTaskDate: userInvestments.lastTaskDate,
      createdAt: userInvestments.createdAt,
      package: {
        id: investmentPackages.id,
        title: investmentPackages.title,
        type: investmentPackages.type,
        price: investmentPackages.price,
        numberOfDays: investmentPackages.numberOfDays,
        rewardPerTask: investmentPackages.rewardPerTask,
        rewardCurrency: investmentPackages.rewardCurrency
      }
    }).from(userInvestments).leftJoin(investmentPackages, eq(userInvestments.packageId, investmentPackages.id)).where(eq(userInvestments.userId, userId));
  }
  async createUserInvestment(data) {
    const [investment] = await db.insert(userInvestments).values(data).returning();
    return investment;
  }
  async updateUserInvestment(id, updates) {
    const [investment] = await db.update(userInvestments).set(updates).where(eq(userInvestments.id, id)).returning();
    return investment;
  }
  async getActiveUserInvestments(userId) {
    const now = /* @__PURE__ */ new Date();
    return await db.select({
      id: userInvestments.id,
      userId: userInvestments.userId,
      packageId: userInvestments.packageId,
      startDate: userInvestments.startDate,
      endDate: userInvestments.endDate,
      isActive: userInvestments.isActive,
      tasksCompletedToday: userInvestments.tasksCompletedToday,
      lastTaskDate: userInvestments.lastTaskDate,
      createdAt: userInvestments.createdAt,
      package: {
        id: investmentPackages.id,
        title: investmentPackages.title,
        type: investmentPackages.type,
        price: investmentPackages.price,
        numberOfDays: investmentPackages.numberOfDays,
        rewardPerTask: investmentPackages.rewardPerTask,
        rewardCurrency: investmentPackages.rewardCurrency
      }
    }).from(userInvestments).leftJoin(investmentPackages, eq(userInvestments.packageId, investmentPackages.id)).where(
      and(
        eq(userInvestments.userId, userId),
        eq(userInvestments.isActive, true),
        gte(userInvestments.endDate, now)
      )
    );
  }
  async deactivateExpiredInvestments() {
    const now = /* @__PURE__ */ new Date();
    const result = await db.update(userInvestments).set({ isActive: false }).where(and(
      eq(userInvestments.isActive, true),
      lt(userInvestments.endDate, now)
    )).returning();
    return result;
  }
  // Withdrawal Request Management
  async getWithdrawalRequestById(id) {
    const [request] = await db.select().from(withdrawalRequests).where(eq(withdrawalRequests.id, id));
    return request || void 0;
  }
  async updateWithdrawalRequestStatus(id, status) {
    const result = await db.update(withdrawalRequests).set({ status }).where(eq(withdrawalRequests.id, id));
    return (result.rowCount || 0) > 0;
  }
  async getAllUsers() {
    return await db.select().from(users).orderBy(users.createdAt);
  }
  generateReferralCode() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }
  // Support Settings
  async getSupportSettings() {
    const [settings] = await db.select().from(supportSettings).where(eq(supportSettings.isActive, true));
    return settings || null;
  }
  async updateSupportSettings(telegramUsername) {
    await db.delete(supportSettings);
    const [settings] = await db.insert(supportSettings).values({
      telegramUsername,
      isActive: true
    }).returning();
    return settings;
  }
  // Withdrawal Channel Settings
  async getWithdrawalChannelSettings() {
    const [settings] = await db.select().from(withdrawalChannelSettings).where(eq(withdrawalChannelSettings.isActive, true));
    return settings || null;
  }
  async updateWithdrawalChannelSettings(botToken, channelId) {
    await db.delete(withdrawalChannelSettings);
    const [settings] = await db.insert(withdrawalChannelSettings).values({
      botToken,
      channelId,
      isActive: true
    }).returning();
    return settings;
  }
  async processReferral(newUserId, referralCode) {
    try {
      const referrerResult = await this.db.execute(
        `SELECT id, telegram_id FROM users WHERE referral_code = $1`,
        [referralCode]
      );
      if (referrerResult.rows.length === 0) {
        console.log(`\u274C Referral code ${referralCode} not found`);
        return false;
      }
      const referrer = referrerResult.rows[0];
      await this.db.execute(
        `UPDATE users SET points = points + 1000 WHERE id = $1`,
        [referrer.id]
      );
      await this.db.execute(
        `INSERT INTO referrals (referrer_id, referred_id, bonus_points, created_at)
         VALUES ($1, $2, 1000, NOW())`,
        [referrer.id, newUserId]
      );
      console.log(`\u2705 Referral processed: User ${referrer.id} referred user ${newUserId}`);
      return true;
    } catch (error) {
      console.error("\u274C Error processing referral:", error);
      return false;
    }
  }
  async getPointsExchangeSettings() {
    const [settings] = await db.select().from(pointsExchangeSettings).limit(1);
    return settings || void 0;
  }
  async updatePointsExchangeSettings(minimumPoints, infoMessage) {
    const existing = await this.getPointsExchangeSettings();
    if (existing) {
      const [updated] = await db.update(pointsExchangeSettings).set({ minimumPoints, infoMessage, updatedAt: /* @__PURE__ */ new Date() }).where(eq(pointsExchangeSettings.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(pointsExchangeSettings).values({ minimumPoints, infoMessage }).returning();
      return created;
    }
  }
  async getWithdrawalInfoSettings() {
    const [settings] = await db.select().from(withdrawalInfoSettings).limit(1);
    return settings || void 0;
  }
  async updateWithdrawalInfoSettings(infoText) {
    const existing = await this.getWithdrawalInfoSettings();
    if (existing) {
      const [updated] = await db.update(withdrawalInfoSettings).set({ infoText, updatedAt: /* @__PURE__ */ new Date() }).where(eq(withdrawalInfoSettings.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(withdrawalInfoSettings).values({ infoText }).returning();
      return created;
    }
  }
  async getExchangeRateInfoSettings() {
    const [settings] = await db.select().from(exchangeRateInfoSettings).limit(1);
    return settings || void 0;
  }
  async updateExchangeRateInfoSettings(infoText) {
    const existing = await this.getExchangeRateInfoSettings();
    if (existing) {
      const [updated] = await db.update(exchangeRateInfoSettings).set({ infoText, updatedAt: /* @__PURE__ */ new Date() }).where(eq(exchangeRateInfoSettings.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(exchangeRateInfoSettings).values({ infoText }).returning();
      return created;
    }
  }
  async getWelcomeMessageSettings() {
    const [settings] = await db.select().from(welcomeMessageSettings).limit(1);
    return settings || null;
  }
  async updateWelcomeMessageSettings(data) {
    const existing = await this.getWelcomeMessageSettings();
    if (existing) {
      const [updated] = await db.update(welcomeMessageSettings).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(welcomeMessageSettings.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(welcomeMessageSettings).values(data).returning();
      return created;
    }
  }
  async getBigTasks() {
    return await db.select().from(bigTasks).orderBy(asc(bigTasks.displayOrder));
  }
  async getActiveBigTasks() {
    return await db.select().from(bigTasks).where(eq(bigTasks.isActive, true)).orderBy(asc(bigTasks.displayOrder));
  }
  async getBigTaskById(id) {
    const [task] = await db.select().from(bigTasks).where(eq(bigTasks.id, id));
    return task || void 0;
  }
  async createBigTask(task) {
    const [created] = await db.insert(bigTasks).values(task).returning();
    return created;
  }
  async updateBigTask(id, updates) {
    const [updated] = await db.update(bigTasks).set(updates).where(eq(bigTasks.id, id)).returning();
    return updated || void 0;
  }
  async deleteBigTask(id) {
    const result = await db.delete(bigTasks).where(eq(bigTasks.id, id));
    return (result.rowCount || 0) > 0;
  }
  async getBigTaskSubmissions(status) {
    if (status) {
      return await db.select({
        id: bigTaskSubmissions.id,
        userId: bigTaskSubmissions.userId,
        taskId: bigTaskSubmissions.taskId,
        proofData: bigTaskSubmissions.proofData,
        proofType: bigTaskSubmissions.proofType,
        status: bigTaskSubmissions.status,
        reviewNotes: bigTaskSubmissions.reviewNotes,
        reviewerId: bigTaskSubmissions.reviewerId,
        rewardPointsAwarded: bigTaskSubmissions.rewardPointsAwarded,
        rewardCurrencyAwarded: bigTaskSubmissions.rewardCurrencyAwarded,
        rewardCurrencyType: bigTaskSubmissions.rewardCurrencyType,
        createdAt: bigTaskSubmissions.createdAt,
        reviewedAt: bigTaskSubmissions.reviewedAt,
        task: {
          id: bigTasks.id,
          title: bigTasks.title,
          description: bigTasks.description,
          icon: bigTasks.icon,
          rewardPoints: bigTasks.rewardPoints,
          rewardCurrency: bigTasks.rewardCurrency,
          rewardCurrencyAmount: bigTasks.rewardCurrencyAmount
        },
        user: {
          id: users.id,
          username: users.username,
          firstName: users.firstName,
          lastName: users.lastName,
          telegramId: users.telegramId
        }
      }).from(bigTaskSubmissions).leftJoin(bigTasks, eq(bigTaskSubmissions.taskId, bigTasks.id)).leftJoin(users, eq(bigTaskSubmissions.userId, users.id)).where(eq(bigTaskSubmissions.status, status)).orderBy(desc(bigTaskSubmissions.createdAt));
    }
    return await db.select({
      id: bigTaskSubmissions.id,
      userId: bigTaskSubmissions.userId,
      taskId: bigTaskSubmissions.taskId,
      proofData: bigTaskSubmissions.proofData,
      proofType: bigTaskSubmissions.proofType,
      status: bigTaskSubmissions.status,
      reviewNotes: bigTaskSubmissions.reviewNotes,
      reviewerId: bigTaskSubmissions.reviewerId,
      rewardPointsAwarded: bigTaskSubmissions.rewardPointsAwarded,
      rewardCurrencyAwarded: bigTaskSubmissions.rewardCurrencyAwarded,
      rewardCurrencyType: bigTaskSubmissions.rewardCurrencyType,
      createdAt: bigTaskSubmissions.createdAt,
      reviewedAt: bigTaskSubmissions.reviewedAt,
      task: {
        id: bigTasks.id,
        title: bigTasks.title,
        description: bigTasks.description,
        icon: bigTasks.icon,
        rewardPoints: bigTasks.rewardPoints,
        rewardCurrency: bigTasks.rewardCurrency,
        rewardCurrencyAmount: bigTasks.rewardCurrencyAmount
      },
      user: {
        id: users.id,
        username: users.username,
        firstName: users.firstName,
        lastName: users.lastName,
        telegramId: users.telegramId
      }
    }).from(bigTaskSubmissions).leftJoin(bigTasks, eq(bigTaskSubmissions.taskId, bigTasks.id)).leftJoin(users, eq(bigTaskSubmissions.userId, users.id)).orderBy(desc(bigTaskSubmissions.createdAt));
  }
  async getUserBigTaskSubmissions(userId) {
    return await db.select().from(bigTaskSubmissions).where(eq(bigTaskSubmissions.userId, userId)).orderBy(desc(bigTaskSubmissions.createdAt));
  }
  async getUserBigTaskSubmissionForTask(userId, taskId) {
    const submissions = await db.select().from(bigTaskSubmissions).where(and(
      eq(bigTaskSubmissions.userId, userId),
      eq(bigTaskSubmissions.taskId, taskId)
    ));
    return submissions[0] || void 0;
  }
  async getUserBigTaskSubmissionCount(userId, taskId) {
    const submissions = await db.select().from(bigTaskSubmissions).where(and(
      eq(bigTaskSubmissions.userId, userId),
      eq(bigTaskSubmissions.taskId, taskId)
    ));
    return submissions.length;
  }
  async createBigTaskSubmission(submission) {
    const [created] = await db.insert(bigTaskSubmissions).values(submission).returning();
    return created;
  }
  async getBigTaskSubmissionById(id) {
    const [submission] = await db.select().from(bigTaskSubmissions).where(eq(bigTaskSubmissions.id, id));
    return submission || void 0;
  }
  async updateBigTaskSubmission(id, updates) {
    const [updated] = await db.update(bigTaskSubmissions).set(updates).where(eq(bigTaskSubmissions.id, id)).returning();
    return updated || void 0;
  }
  async approveBigTaskSubmission(id, reviewerId) {
    const submission = await this.getBigTaskSubmissionById(id);
    if (!submission) return void 0;
    const task = await this.getBigTaskById(submission.taskId);
    if (!task) return void 0;
    const [updated] = await db.update(bigTaskSubmissions).set({
      status: "approved",
      reviewerId,
      reviewedAt: /* @__PURE__ */ new Date(),
      rewardPointsAwarded: task.rewardPoints,
      rewardCurrencyAwarded: task.rewardCurrencyAmount,
      rewardCurrencyType: task.rewardCurrency
    }).where(eq(bigTaskSubmissions.id, id)).returning();
    if (updated) {
      const user = await this.getUser(submission.userId);
      if (user) {
        const updates = {};
        if (task.rewardPoints > 0) {
          updates.points = user.points + task.rewardPoints;
        }
        if (task.rewardCurrency && task.rewardCurrencyAmount > 0) {
          switch (task.rewardCurrency) {
            case "usd":
              updates.usdBalance = user.usdBalance + task.rewardCurrencyAmount;
              break;
            case "egp":
              updates.egpBalance = user.egpBalance + task.rewardCurrencyAmount;
              break;
            case "coin":
              updates.coinBalance = user.coinBalance + task.rewardCurrencyAmount;
              break;
          }
        }
        if (Object.keys(updates).length > 0) {
          await this.updateUser(user.id, updates);
        }
      }
    }
    return updated || void 0;
  }
  async rejectBigTaskSubmission(id, reviewerId, reviewNotes) {
    const [updated] = await db.update(bigTaskSubmissions).set({
      status: "rejected",
      reviewerId,
      reviewNotes,
      reviewedAt: /* @__PURE__ */ new Date()
    }).where(eq(bigTaskSubmissions.id, id)).returning();
    return updated || void 0;
  }
  // Free Gift Methods
  async getFreeGiftSettings() {
    const { freeGiftSettings: freeGiftSettings2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const [settings] = await db.select().from(freeGiftSettings2).limit(1);
    return settings || null;
  }
  async updateFreeGiftSettings(data) {
    const { freeGiftSettings: freeGiftSettings2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const existing = await this.getFreeGiftSettings();
    if (existing) {
      const [updated] = await db.update(freeGiftSettings2).set({ ...data, updatedAt: /* @__PURE__ */ new Date() }).where(eq(freeGiftSettings2.id, existing.id)).returning();
      return updated;
    } else {
      const [created] = await db.insert(freeGiftSettings2).values(data).returning();
      return created;
    }
  }
  async getFreeGiftProgress(userId) {
    const { freeGiftProgress: freeGiftProgress2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const [progress] = await db.select().from(freeGiftProgress2).where(eq(freeGiftProgress2.userId, userId));
    return progress || null;
  }
  async createFreeGiftProgress(userId) {
    const { freeGiftProgress: freeGiftProgress2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const [progress] = await db.insert(freeGiftProgress2).values({ userId, adsWatched: 0, hasClaimed: false }).returning();
    return progress;
  }
  async updateFreeGiftProgress(userId, updates) {
    const { freeGiftProgress: freeGiftProgress2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const existing = await this.getFreeGiftProgress(userId);
    if (existing) {
      const [updated] = await db.update(freeGiftProgress2).set(updates).where(eq(freeGiftProgress2.userId, userId)).returning();
      return updated;
    } else {
      return await this.createFreeGiftProgress(userId);
    }
  }
  async getFreeGiftStats() {
    const { freeGiftProgress: freeGiftProgress2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const settings = await this.getFreeGiftSettings();
    const rewardPoints = settings?.rewardPoints || 0;
    const allProgress = await db.select().from(freeGiftProgress2);
    const totalClaimed = allProgress.filter((p) => p.hasClaimed).length;
    const totalProgress = allProgress.filter((p) => !p.hasClaimed).length;
    const totalPointsGiven = totalClaimed * rewardPoints;
    return { totalClaimed, totalProgress, totalPointsGiven };
  }
  async resetAllFreeGiftProgress() {
    const { freeGiftProgress: freeGiftProgress2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    await db.delete(freeGiftProgress2);
  }
  // Mandatory Channels
  async getMandatoryChannels() {
    const { mandatoryChannels: mandatoryChannels3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    return await db.select().from(mandatoryChannels3).where(eq(mandatoryChannels3.isActive, true)).orderBy(asc(mandatoryChannels3.displayOrder));
  }
  async createMandatoryChannel(data) {
    const { mandatoryChannels: mandatoryChannels3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const [channel] = await db.insert(mandatoryChannels3).values(data).returning();
    return channel;
  }
  async updateMandatoryChannel(id, updates) {
    const { mandatoryChannels: mandatoryChannels3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const [updated] = await db.update(mandatoryChannels3).set(updates).where(eq(mandatoryChannels3.id, id)).returning();
    return updated;
  }
  async deleteMandatoryChannel(id) {
    const { mandatoryChannels: mandatoryChannels3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const result = await db.delete(mandatoryChannels3).where(eq(mandatoryChannels3.id, id));
    return (result.rowCount || 0) > 0;
  }
  async getUserChannelSubscription(userId) {
    const { userChannelSubscriptions: userChannelSubscriptions2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const [subscription] = await db.select().from(userChannelSubscriptions2).where(eq(userChannelSubscriptions2.userId, userId));
    return subscription || null;
  }
  async createUserChannelSubscription(userId) {
    const { userChannelSubscriptions: userChannelSubscriptions2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const [subscription] = await db.insert(userChannelSubscriptions2).values({ userId, hasVerified: false }).returning();
    return subscription;
  }
  async verifyUserChannelSubscription(userId) {
    const { userChannelSubscriptions: userChannelSubscriptions2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
    const existing = await this.getUserChannelSubscription(userId);
    if (existing) {
      const [updated] = await db.update(userChannelSubscriptions2).set({ hasVerified: true, verifiedAt: /* @__PURE__ */ new Date() }).where(eq(userChannelSubscriptions2.userId, userId)).returning();
      return updated;
    } else {
      const [created] = await db.insert(userChannelSubscriptions2).values({ userId, hasVerified: true, verifiedAt: /* @__PURE__ */ new Date() }).returning();
      return created;
    }
  }
};
var storage = new DatabaseStorage();

// server/routes.ts
init_schema();
import rateLimit from "express-rate-limit";
import crypto2 from "crypto";

// server/admin-auth.ts
import bcrypt from "bcryptjs";
import { authenticator } from "otplib";
import QRCode from "qrcode";
import crypto from "crypto";
init_schema();
import { eq as eq2, and as and2, gt } from "drizzle-orm";
var APP_NAME = "DarkCode Admin";
var normalizeEmail = (email) => email.trim().toLowerCase();
async function initializeAdminUser() {
  try {
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      console.warn("\u26A0\uFE0F ADMIN_EMAIL \u0623\u0648 ADMIN_PASSWORD \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F\u064A\u0646 \u0641\u064A env");
      return;
    }
    const email = normalizeEmail(ADMIN_EMAIL);
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    const [existing] = await db.select().from(adminUsers).where(eq2(adminUsers.email, email));
    if (!existing) {
      await db.insert(adminUsers).values({
        email,
        passwordHash,
        twoFactorEnabled: false,
        failedLoginAttempts: 0,
        lockedUntil: null
      });
      console.log("\u2705 Admin user created successfully");
    } else {
      await db.update(adminUsers).set({ passwordHash }).where(eq2(adminUsers.id, existing.id));
      console.log("\u{1F501} Admin password updated");
    }
  } catch (error) {
    console.error("\u274C Failed to initialize admin user:", error);
  }
}
async function validateAdminLogin(email, password) {
  try {
    const normalizedEmail = normalizeEmail(email);
    const [admin] = await db.select().from(adminUsers).where(eq2(adminUsers.email, normalizedEmail));
    if (!admin) {
      return { success: false, error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" };
    }
    if (admin.lockedUntil && new Date(admin.lockedUntil) > /* @__PURE__ */ new Date()) {
      const remainingMinutes = Math.ceil(
        (new Date(admin.lockedUntil).getTime() - Date.now()) / 6e4
      );
      return {
        success: false,
        error: `\u0627\u0644\u062D\u0633\u0627\u0628 \u0645\u063A\u0644\u0642. \u062D\u0627\u0648\u0644 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649 \u0628\u0639\u062F ${remainingMinutes} \u062F\u0642\u064A\u0642\u0629`
      };
    }
    const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
    if (!isValidPassword) {
      const attempts = (admin.failedLoginAttempts ?? 0) + 1;
      const updates = { failedLoginAttempts: attempts };
      if (attempts >= 5) {
        updates.lockedUntil = new Date(Date.now() + 30 * 60 * 1e3);
      }
      await db.update(adminUsers).set(updates).where(eq2(adminUsers.id, admin.id));
      return { success: false, error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A \u0623\u0648 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D\u0629" };
    }
    await db.update(adminUsers).set({
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLogin: /* @__PURE__ */ new Date()
    }).where(eq2(adminUsers.id, admin.id));
    if (admin.twoFactorEnabled) {
      return { success: true, admin, requiresTwoFactor: true };
    }
    return { success: true, admin };
  } catch (error) {
    console.error("\u274C Admin login error:", error);
    return { success: false, error: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0646\u0638\u0627\u0645" };
  }
}
async function createAdminSession(adminId, twoFactorVerified = false) {
  const sessionToken = crypto.randomBytes(64).toString("hex");
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1e3);
  await db.delete(adminSessions).where(eq2(adminSessions.adminId, adminId));
  await db.insert(adminSessions).values({
    adminId,
    sessionToken,
    twoFactorVerified,
    expiresAt
  });
  return sessionToken;
}
async function validateAdminSession(sessionToken) {
  try {
    const [session] = await db.select().from(adminSessions).where(and2(
      eq2(adminSessions.sessionToken, sessionToken),
      gt(adminSessions.expiresAt, /* @__PURE__ */ new Date())
    ));
    if (!session) return { valid: false };
    const [admin] = await db.select().from(adminUsers).where(eq2(adminUsers.id, session.adminId));
    if (!admin) return { valid: false };
    return { valid: true, admin, session };
  } catch (error) {
    console.error("\u274C Session validation error:", error);
    return { valid: false };
  }
}
async function setup2FA(adminId) {
  const secret = authenticator.generateSecret();
  const [admin] = await db.select().from(adminUsers).where(eq2(adminUsers.id, adminId));
  const otpauthUrl = authenticator.keyuri(
    admin.email,
    APP_NAME,
    secret
  );
  const qrCode = await QRCode.toDataURL(otpauthUrl);
  await db.update(adminUsers).set({ twoFactorSecret: secret }).where(eq2(adminUsers.id, adminId));
  return { secret, qrCode };
}
async function verify2FACode(adminId, code) {
  const [admin] = await db.select().from(adminUsers).where(eq2(adminUsers.id, adminId));
  if (!admin?.twoFactorSecret) return false;
  return authenticator.verify({
    token: code,
    secret: admin.twoFactorSecret
  });
}
async function enable2FA(adminId, code) {
  const valid = await verify2FACode(adminId, code);
  if (!valid) return false;
  await db.update(adminUsers).set({ twoFactorEnabled: true }).where(eq2(adminUsers.id, adminId));
  return true;
}
async function verify2FASession(sessionToken, code) {
  const { valid, admin } = await validateAdminSession(sessionToken);
  if (!valid || !admin) return false;
  const verified = await verify2FACode(admin.id, code);
  if (!verified) return false;
  await db.update(adminSessions).set({ twoFactorVerified: true }).where(eq2(adminSessions.sessionToken, sessionToken));
  return true;
}
async function requiresFullAuth(sessionToken) {
  const { valid, admin, session } = await validateAdminSession(sessionToken);
  if (!valid) {
    return { authenticated: false, requires2FA: false };
  }
  if (admin.twoFactorEnabled && !session.twoFactorVerified) {
    return { authenticated: true, requires2FA: true, admin };
  }
  return { authenticated: true, requires2FA: false, admin };
}
async function destroyAdminSession(sessionToken) {
  await db.delete(adminSessions).where(eq2(adminSessions.sessionToken, sessionToken));
}

// server/routes.ts
var authLimiter = rateLimit({
  windowMs: 1 * 60 * 1e3,
  // 1 minute
  max: 100,
  // 100 requests per IP per minute (كافي لـ 1000+ مستخدم)
  message: "Too many authentication attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true
  // لا تحسب الطلبات الناجحة
});
var apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1e3,
  // 1 minute
  max: 300,
  // 300 requests per minute (أكثر تساهلاً)
  message: "Too many requests, please slow down.",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true
});
var adLimiter = rateLimit({
  windowMs: 1 * 60 * 1e3,
  // 1 minute
  max: 100,
  // 100 ad requests per minute (إزالة التحديد الصارم)
  message: "Too many ad requests, please wait.",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true
});
var withdrawalLimiter = rateLimit({
  windowMs: 60 * 60 * 1e3,
  // 1 hour
  max: 10,
  // 10 withdrawal requests per hour (زيادة قليلة)
  message: "Too many withdrawal requests, please try again later.",
  standardHeaders: true,
  legacyHeaders: false
});
function validateTelegramWebAppData(initData, botToken) {
  try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get("hash");
    if (!hash) return false;
    urlParams.delete("hash");
    const dataCheckString = Array.from(urlParams.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([key, value]) => `${key}=${value}`).join("\n");
    const secretKey = crypto2.createHmac("sha256", "WebAppData").update(botToken).digest();
    const calculatedHash = crypto2.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");
    return calculatedHash === hash;
  } catch (error) {
    console.error("Telegram data validation error:", error);
    return false;
  }
}
async function registerRoutes(app2) {
  app2.use("/api", apiLimiter);
  await initializeAdminUser();
  app2.post("/api/darkcode-auth/login", authLimiter, async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ success: false, error: "\u0627\u0644\u0628\u0631\u064A\u062F \u0648\u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631 \u0645\u0637\u0644\u0648\u0628\u0627\u0646" });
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
        twoFactorEnabled: result.admin.twoFactorEnabled
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ success: false, error: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0646\u0638\u0627\u0645" });
    }
  });
  app2.post("/api/darkcode-auth/verify-2fa", async (req, res) => {
    try {
      const { sessionToken, code } = req.body;
      if (!sessionToken || !code) {
        return res.status(400).json({ success: false, error: "\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u063A\u064A\u0631 \u0645\u0643\u062A\u0645\u0644\u0629" });
      }
      const verified = await verify2FASession(sessionToken, code);
      if (verified) {
        res.json({ success: true });
      } else {
        res.status(401).json({ success: false, error: "\u0627\u0644\u0631\u0645\u0632 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D" });
      }
    } catch (error) {
      console.error("2FA verification error:", error);
      res.status(500).json({ success: false, error: "\u062D\u062F\u062B \u062E\u0637\u0623" });
    }
  });
  app2.post("/api/darkcode-auth/validate", async (req, res) => {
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
        twoFactorEnabled: result.admin?.twoFactorEnabled || false
      });
    } catch (error) {
      console.error("Session validation error:", error);
      res.json({ authenticated: false });
    }
  });
  app2.post("/api/darkcode-auth/setup-2fa", async (req, res) => {
    try {
      const { sessionToken } = req.body;
      const { valid, admin } = await validateAdminSession(sessionToken);
      if (!valid || !admin) {
        return res.status(401).json({ success: false, error: "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D" });
      }
      const { secret, qrCode } = await setup2FA(admin.id);
      res.json({ success: true, qrCode, secret });
    } catch (error) {
      console.error("2FA setup error:", error);
      res.status(500).json({ success: false, error: "\u062D\u062F\u062B \u062E\u0637\u0623" });
    }
  });
  app2.post("/api/darkcode-auth/enable-2fa", async (req, res) => {
    try {
      const { sessionToken, code } = req.body;
      const { valid, admin } = await validateAdminSession(sessionToken);
      if (!valid || !admin) {
        return res.status(401).json({ success: false, error: "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D" });
      }
      const enabled = await enable2FA(admin.id, code);
      if (enabled) {
        res.json({ success: true });
      } else {
        res.status(400).json({ success: false, error: "\u0627\u0644\u0631\u0645\u0632 \u063A\u064A\u0631 \u0635\u062D\u064A\u062D" });
      }
    } catch (error) {
      console.error("2FA enable error:", error);
      res.status(500).json({ success: false, error: "\u062D\u062F\u062B \u062E\u0637\u0623" });
    }
  });
  app2.post("/api/darkcode-auth/verify-action", async (req, res) => {
    try {
      const { sessionToken, code } = req.body;
      const { valid, admin } = await validateAdminSession(sessionToken);
      if (!valid || !admin) {
        return res.status(401).json({ success: false, error: "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D" });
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
  app2.post("/api/darkcode-auth/logout", async (req, res) => {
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
  const adminAuthMiddleware = async (req, res, next) => {
    const sessionToken = req.headers["x-admin-session"];
    if (!sessionToken) {
      return res.status(401).json({ message: "\u063A\u064A\u0631 \u0645\u0635\u0631\u062D - \u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644" });
    }
    const result = await requiresFullAuth(sessionToken);
    if (!result.authenticated) {
      return res.status(401).json({ message: "\u0627\u0644\u062C\u0644\u0633\u0629 \u0645\u0646\u062A\u0647\u064A\u0629 - \u064A\u0631\u062C\u0649 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u062F\u062E\u0648\u0644 \u0645\u062C\u062F\u062F\u0627\u064B" });
    }
    if (result.requires2FA) {
      return res.status(403).json({ message: "\u064A\u0631\u062C\u0649 \u0625\u0643\u0645\u0627\u0644 \u0627\u0644\u062A\u062D\u0642\u0642 \u0628\u062E\u0637\u0648\u062A\u064A\u0646" });
    }
    req.admin = result.admin;
    next();
  };
  app2.post("/api/auth/telegram", authLimiter, async (req, res) => {
    try {
      const { telegramId, username, firstName, lastName, referralCode, initData } = req.body;
      if (initData && process.env.BOT_TOKEN) {
        const isValid = validateTelegramWebAppData(initData, process.env.BOT_TOKEN);
        if (!isValid) {
          console.warn("\u26A0\uFE0F Suspicious login attempt - Invalid initData from IP:", req.ip, "TelegramID:", telegramId);
        }
      }
      console.log("Auth attempt for:", { telegramId, username, firstName, referralCode });
      let user = await storage.getUserByTelegramId(telegramId);
      if (!user) {
        console.log("Creating new user...");
        const userReferralCode = await storage.generateUniqueReferralCode();
        let referredByCode = null;
        let referredById = null;
        let startingPoints = 0;
        if (referralCode && referralCode.length > 0) {
          let cleanedCode = referralCode;
          if (referralCode.startsWith("r_")) {
            cleanedCode = referralCode.substring(2);
          } else if (referralCode.startsWith("ref_")) {
            cleanedCode = referralCode.substring(4);
          }
          console.log("Processing referral code:", referralCode, "cleaned:", cleanedCode);
          const referrer = await storage.getUserByReferralCode(cleanedCode);
          if (referrer) {
            console.log("Found referrer:", referrer.id, "code:", referrer.referralCode);
            referredByCode = cleanedCode;
            referredById = referrer.id;
            startingPoints = 500;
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
          referredByCode,
          referredById
        });
        console.log("New user created:", user.id, "with referral code:", userReferralCode);
        if (referredById) {
          try {
            const referrer = await storage.getUser(referredById);
            if (referrer) {
              const existingReferrals = await storage.getUserReferrals(referrer.id);
              const alreadyReferred = existingReferrals.find((r) => r.referredId === user.id);
              if (!alreadyReferred) {
                const referralRecord = await storage.createReferral(referrer.id, user.id);
                console.log(`Created referral record:`, referralRecord);
                const updatedReferrer = await storage.updateUser(referrer.id, {
                  points: referrer.points + 500
                });
                console.log(`Updated referrer ${referrer.id} points: ${referrer.points} \u2192 ${updatedReferrer?.points}`);
                console.log(`\u2705 Referral successful! Referrer ${referrer.id} got 500 points (total: ${updatedReferrer?.points}), New user ${user.id} got 500 points (total: ${user.points})`);
              } else {
                console.log("\u26A0\uFE0F Referral already exists - skipping duplicate");
              }
            } else {
              console.log(`\u26A0\uFE0F Referrer with ID ${referredById} not found`);
            }
          } catch (e) {
            console.error("\u274C Error processing referral rewards:", e);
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
  app2.get("/api/user/:id", async (req, res) => {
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
  app2.get("/api/tasks/app", async (req, res) => {
    try {
      const tasks = await storage.getAppTasks();
      res.json({ tasks });
    } catch (error) {
      res.status(500).json({ message: "Failed to get app tasks" });
    }
  });
  app2.get("/api/tasks/link", async (req, res) => {
    try {
      const tasks = await storage.getLinkTasks();
      res.json({ tasks });
    } catch (error) {
      res.status(500).json({ message: "Failed to get link tasks" });
    }
  });
  app2.get("/api/tasks/ad", async (req, res) => {
    try {
      const settings = await storage.getAdTaskSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get ad settings" });
    }
  });
  app2.post("/api/tasks/app", async (req, res) => {
    try {
      const taskData = insertAppTaskSchema.parse(req.body);
      const task = await storage.createAppTask(taskData);
      res.json({ task });
    } catch (error) {
      res.status(400).json({ message: "Invalid task data" });
    }
  });
  app2.post("/api/tasks/link", async (req, res) => {
    try {
      const taskData = insertLinkTaskSchema.parse(req.body);
      const task = await storage.createLinkTask(taskData);
      res.json({ task });
    } catch (error) {
      res.status(400).json({ message: "Invalid task data" });
    }
  });
  app2.delete("/api/tasks/app/:id", async (req, res) => {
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
  app2.delete("/api/tasks/link/:id", async (req, res) => {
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
  app2.post("/api/tasks/complete", async (req, res) => {
    try {
      const { userId, taskType, taskId } = req.body;
      const existingCompletion = await storage.getTaskCompletion(userId, taskType, taskId);
      if (existingCompletion) {
        return res.status(400).json({ message: "Task already completed" });
      }
      let reward = 0;
      if (taskType === "app") {
        const tasks = await storage.getAppTasks();
        const task = tasks.find((t) => t.id === taskId);
        reward = task?.reward || 0;
      } else if (taskType === "link") {
        const tasks = await storage.getLinkTasks();
        const task = tasks.find((t) => t.id === taskId);
        reward = task?.reward || 0;
      }
      await storage.createTaskCompletion(userId, taskType, taskId);
      const user = await storage.getUser(userId);
      if (user) {
        await storage.updateUser(userId, { points: user.points + reward });
      }
      res.json({ message: "Task completed", reward });
    } catch (error) {
      res.status(500).json({ message: "Failed to complete task" });
    }
  });
  app2.get("/api/tasks/completions/:userId", async (req, res) => {
    try {
      const completions = await storage.getUserTaskCompletions(parseInt(req.params.userId));
      res.json({ completions });
    } catch (error) {
      res.status(500).json({ message: "Failed to get completions" });
    }
  });
  app2.get("/api/daily-reward/status/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const today = /* @__PURE__ */ new Date();
      const todayStr = today.toISOString().split("T")[0];
      let lastClaimDate = null;
      let currentStreak = 1;
      if (user.referredById && typeof user.referredById === "string" && user.referredById.startsWith("daily_")) {
        const parts = user.referredById.split("_");
        if (parts.length >= 3) {
          lastClaimDate = parts[1];
          currentStreak = parseInt(parts[2]) || 1;
        }
      }
      const canClaim = !lastClaimDate || lastClaimDate !== todayStr;
      let nextStreak = currentStreak;
      if (canClaim && lastClaimDate) {
        const lastDate = new Date(lastClaimDate);
        const todayDate = new Date(todayStr);
        const daysDiff = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1e3 * 60 * 60 * 24));
        if (daysDiff === 1) {
          nextStreak = Math.min(currentStreak + 1, 7);
        } else if (daysDiff > 1) {
          nextStreak = 1;
        }
      } else if (canClaim && !lastClaimDate) {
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
  app2.post("/api/daily-reward/claim", async (req, res) => {
    try {
      const { userId } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const today = /* @__PURE__ */ new Date();
      const todayStr = today.toISOString().split("T")[0];
      let lastClaimDate = null;
      let currentStreak = 1;
      if (user.referredById && typeof user.referredById === "string" && user.referredById.startsWith("daily_")) {
        const parts = user.referredById.split("_");
        if (parts.length >= 3) {
          lastClaimDate = parts[1];
          currentStreak = parseInt(parts[2]) || 1;
        }
      }
      if (lastClaimDate === todayStr) {
        return res.status(400).json({ message: "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0627\u0644\u0645\u0643\u0627\u0641\u0623\u0629 \u0627\u0644\u064A\u0648\u0645 \u0628\u0627\u0644\u0641\u0639\u0644" });
      }
      let newStreak = 1;
      if (lastClaimDate) {
        const lastDate = new Date(lastClaimDate);
        const todayDate = new Date(todayStr);
        const daysDiff = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1e3 * 60 * 60 * 24));
        if (daysDiff === 1) {
          newStreak = Math.min(currentStreak + 1, 7);
        } else {
          newStreak = 1;
        }
      }
      const reward = newStreak * 100;
      const oldPoints = user.points;
      const newPoints = user.points + reward;
      console.log(`Daily reward claim: User ${userId}, old points: ${oldPoints}, reward: ${reward}, new points: ${newPoints}`);
      await storage.updateUser(userId, {
        points: newPoints,
        referredBy: `daily_${todayStr}_${newStreak}`
        // Store: daily_YYYY-MM-DD_streak
      });
      const verifyUser = await storage.getUser(userId);
      console.log(`After update verification: User ${userId} points: ${verifyUser?.points}`);
      if (!verifyUser || verifyUser.points !== newPoints) {
        console.error(`Points update failed! Expected: ${newPoints}, Got: ${verifyUser?.points}`);
        return res.status(500).json({ message: "\u0641\u0634\u0644 \u0641\u064A \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0646\u0642\u0627\u0637" });
      }
      res.json({
        message: "\u062A\u0645 \u0627\u0633\u062A\u0644\u0627\u0645 \u0627\u0644\u0645\u0643\u0627\u0641\u0623\u0629 \u0627\u0644\u064A\u0648\u0645\u064A\u0629 \u0628\u0646\u062C\u0627\u062D",
        reward,
        streak: newStreak,
        user: verifyUser,
        oldPoints,
        newPoints: verifyUser.points,
        success: true
      });
    } catch (error) {
      console.error("Daily reward claim error:", error);
      res.status(500).json({ message: "\u0641\u0634\u0644 \u0641\u064A \u0627\u0633\u062A\u0644\u0627\u0645 \u0627\u0644\u0645\u0643\u0627\u0641\u0623\u0629 \u0627\u0644\u064A\u0648\u0645\u064A\u0629" });
    }
  });
  app2.post("/api/ads/watch", async (req, res) => {
    try {
      const { userId } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const adSettings = await storage.getAdTaskSettings();
      if (user.adsWatchedToday >= adSettings.dailyLimit) {
        return res.status(400).json({ message: "Daily limit reached" });
      }
      if (user.lastAdWatch) {
        const cooldownMs = 15 * 1e3;
        const timeSinceLastAd = Date.now() - user.lastAdWatch.getTime();
        if (timeSinceLastAd < cooldownMs) {
          return res.status(400).json({ message: "Cooldown active" });
        }
      }
      const newAdsWatched = user.adsWatchedToday + 1;
      let updateData = {
        points: user.points + adSettings.pointsPerView,
        adsWatchedToday: newAdsWatched,
        lastAdWatch: /* @__PURE__ */ new Date()
      };
      if (newAdsWatched >= adSettings.dailyLimit) {
        const resetTime = /* @__PURE__ */ new Date();
        resetTime.setHours(resetTime.getHours() + 12);
        updateData.adLimitResetTime = resetTime;
      }
      await storage.updateUser(userId, updateData);
      res.json({ message: "Ad watched", reward: adSettings.pointsPerView });
    } catch (error) {
      res.status(500).json({ message: "Failed to watch ad" });
    }
  });
  app2.post("/api/ads/reset-daily-limit", async (req, res) => {
    try {
      const { userId } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      await storage.updateUser(userId, {
        adsWatchedToday: 0,
        adLimitResetTime: null
      });
      res.json({ message: "Daily ads limit reset successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to reset daily limit" });
    }
  });
  app2.get("/api/quests", async (req, res) => {
    try {
      const quests2 = await storage.getQuests();
      res.json({ quests: quests2 });
    } catch (error) {
      res.status(500).json({ message: "Failed to get quests" });
    }
  });
  app2.get("/api/quests/progress/:userId", async (req, res) => {
    try {
      const progress = await storage.getUserQuestProgress(parseInt(req.params.userId));
      res.json({ progress });
    } catch (error) {
      res.status(500).json({ message: "Failed to get quest progress" });
    }
  });
  app2.post("/api/quests/claim", async (req, res) => {
    try {
      const { userId, questId } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const quests2 = await storage.getQuests();
      const quest = quests2.find((q) => q.id === questId);
      if (!quest) {
        return res.status(404).json({ message: "Quest not found" });
      }
      let actualProgress = 0;
      switch (quest.type) {
        case "watch_ads":
          actualProgress = user.adsWatchedToday || 0;
          break;
        case "invite_friends":
          try {
            const referrals3 = await storage.getUserReferrals(userId);
            actualProgress = referrals3.length;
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
      const progress = await storage.getUserQuestProgress(userId);
      const questProgress2 = progress.find((p) => p.questId === questId);
      if (questProgress2?.isCompleted) {
        return res.status(400).json({ message: "Quest reward already claimed" });
      }
      if (questProgress2) {
        await storage.updateQuestProgress(userId, questId, actualProgress);
        await storage.updateQuestProgressCompletion(userId, questId, true);
      } else {
        await storage.createQuestProgressWithCompletion(userId, questId, actualProgress, true);
      }
      await storage.updateUser(userId, { points: user.points + quest.reward });
      res.json({ message: "Quest reward claimed", reward: quest.reward });
    } catch (error) {
      console.error("Quest claim error:", error);
      res.status(500).json({ message: "Failed to claim quest reward" });
    }
  });
  app2.get("/api/admin/users", async (req, res) => {
    try {
      const users2 = await storage.getAllUsers();
      res.json({ users: users2 });
    } catch (error) {
      res.status(500).json({ message: "Failed to get users" });
    }
  });
  app2.get("/api/admin/all-referrals", async (req, res) => {
    try {
      const allReferrals = await storage.getAllReferrals();
      res.json({ referrals: allReferrals });
    } catch (error) {
      console.error("Failed to get all referrals:", error);
      res.status(500).json({ message: "Failed to get referrals" });
    }
  });
  app2.get("/api/referrals/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      console.log(`Getting referrals for user ${userId}`);
      const referrals3 = await storage.getUserReferrals(userId);
      console.log(`Found ${referrals3.length} referrals for user ${userId}`);
      const referralsWithUsers = await Promise.all(
        referrals3.map(async (referral) => {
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
  app2.post("/api/referrals/create", async (req, res) => {
    try {
      const { referrerId, referredId } = req.body;
      const existingReferrals = await storage.getUserReferrals(referrerId);
      const alreadyReferred = existingReferrals.find((r) => r.referredId === referredId);
      if (alreadyReferred) {
        return res.status(400).json({ message: "User already referred" });
      }
      const referral = await storage.createReferral(referrerId, referredId);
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
  app2.get("/api/exchange-rates", async (req, res) => {
    try {
      const rates = await storage.getExchangeRates();
      if (rates.length === 0) {
        const defaultRates = [
          { id: 1, fromCurrency: "points", toCurrency: "usd", rate: "0.0001", isActive: true },
          // 10000 points = $1
          { id: 2, fromCurrency: "points", toCurrency: "egp", rate: "0.005", isActive: true }
          // 200 points = £1 EGP
        ];
        res.json({ rates: defaultRates });
      } else {
        res.json({ rates });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get exchange rates" });
    }
  });
  app2.post("/api/exchange", async (req, res) => {
    try {
      const { userId, points, currency } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      if (user.points < points) {
        return res.status(400).json({ message: "Insufficient points" });
      }
      const rates = await storage.getExchangeRates();
      let exchangeRate = null;
      for (const rate of rates) {
        if (rate.fromCurrency === "points" && rate.toCurrency === currency && rate.isActive) {
          exchangeRate = rate;
          break;
        }
      }
      let amount = 0;
      if (currency === "usd") {
        const rate = exchangeRate ? parseFloat(exchangeRate.rate) : 1e-4;
        amount = Math.floor(points * rate * 100);
        await storage.updateUser(userId, {
          points: user.points - points,
          usdBalance: user.usdBalance + amount
        });
      } else if (currency === "egp") {
        const rate = exchangeRate ? parseFloat(exchangeRate.rate) : 5e-3;
        amount = Math.floor(points * rate * 100);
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
  app2.post("/api/withdrawals", withdrawalLimiter, async (req, res) => {
    try {
      const requestData = insertWithdrawalRequestSchema.parse(req.body);
      const user = await storage.getUser(requestData.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      if (requestData.currency === "usd" && user.usdBalance < requestData.amount) {
        return res.status(400).json({ message: "Insufficient USD balance" });
      } else if (requestData.currency === "egp" && user.egpBalance < requestData.amount) {
        return res.status(400).json({ message: "Insufficient EGP balance" });
      }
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
  app2.get("/api/withdrawals", async (req, res) => {
    try {
      const requests = await storage.getWithdrawalRequests();
      res.json({ requests });
    } catch (error) {
      res.status(500).json({ message: "Failed to get withdrawal requests" });
    }
  });
  app2.get("/api/withdrawals/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const requests = await storage.getUserWithdrawalRequests(userId);
      const sortedRequests = requests.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      res.json({ requests: sortedRequests });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user withdrawal requests" });
    }
  });
  async function sendWithdrawalNotification(request, user, method) {
    try {
      const settings = await storage.getWithdrawalChannelSettings();
      if (!settings || !settings.botToken || !settings.channelId) {
        console.log("\u26A0\uFE0F Withdrawal channel settings not configured");
        return;
      }
      const currencySymbol = request.currency === "usd" ? "$" : "E\xA3";
      const amount = (request.amount / 100).toFixed(2);
      const message = `\u2705 Withdrawal Approved

\u{1F464} User: ${user.username || user.firstName}
\u{1F194} Telegram ID: ${user.telegramId}
\u{1F4B0} Amount: ${currencySymbol}${amount}
\u{1F3E6} Method: ${method}
\u{1F517} Request ID: ${request.id}
\u23F0 Time: ${(/* @__PURE__ */ new Date()).toLocaleString()}`;
      console.log("\u{1F4E4} Sending withdrawal notification to channel:", settings.channelId);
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
        console.log("\u2705 Withdrawal notification sent to Telegram channel:", responseText);
      } else {
        console.error("\u274C Failed to send Telegram notification. Status:", response.status);
        console.error("\u274C Error details:", responseText);
        console.error("\u274C Check that:");
        console.error("   1. Bot token is correct");
        console.error("   2. Bot is added to the channel as admin");
        console.error("   3. Channel ID format is correct (e.g., -1002487733684)");
      }
    } catch (error) {
      console.error("\u274C Error sending Telegram notification:", error);
    }
  }
  app2.post("/api/admin/withdrawals/:id/approve", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const request = await storage.getWithdrawalRequestById(id);
      if (!request) {
        return res.status(404).json({ message: "Withdrawal request not found" });
      }
      if (request.status !== "pending") {
        return res.status(400).json({ message: "Request already processed" });
      }
      await storage.updateWithdrawalRequestStatus(id, "approved");
      const user = await storage.getUser(request.userId);
      if (user) {
        await sendWithdrawalNotification(request, user, request.method);
      }
      res.json({ message: "Withdrawal request approved" });
    } catch (error) {
      res.status(500).json({ message: "Failed to approve withdrawal request" });
    }
  });
  app2.post("/api/admin/withdrawals/:id/reject", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const request = await storage.getWithdrawalRequestById(id);
      if (!request) {
        return res.status(404).json({ message: "Withdrawal request not found" });
      }
      if (request.status !== "pending") {
        return res.status(400).json({ message: "Request already processed" });
      }
      const user = await storage.getUser(request.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      if (request.currency === "usd") {
        await storage.updateUser(user.id, {
          usdBalance: user.usdBalance + request.amount
        });
      } else if (request.currency === "egp") {
        await storage.updateUser(user.id, {
          egpBalance: user.egpBalance + request.amount
        });
      }
      await storage.updateWithdrawalRequestStatus(id, "rejected");
      res.json({ message: "Withdrawal request rejected and amount refunded" });
    } catch (error) {
      res.status(500).json({ message: "Failed to reject withdrawal request" });
    }
  });
  app2.post("/api/telegram/webhook", async (req, res) => {
    try {
      const { message, callback_query } = req.body;
      if (message) {
        const telegramId = message.from.id.toString();
        const username = message.from.username || `user_${telegramId}`;
        const firstName = message.from.first_name || "User";
        const lastName = message.from.last_name || null;
        const chatId = message.chat.id;
        if (message.text.startsWith("/start")) {
          const parts = message.text.split(" ");
          let referralCode = null;
          if (parts.length > 1) {
            const param = parts[1];
            if (param.startsWith("ref_")) {
              referralCode = param.substring(4);
            } else if (param.startsWith("r_")) {
              referralCode = param.substring(2);
            } else {
              referralCode = param;
            }
            if (referralCode && !/^[A-Z0-9]{6}$/i.test(referralCode)) {
              console.log("Invalid referral code format:", referralCode);
              referralCode = null;
            }
          }
          console.log(`Start command from ${telegramId}, referralCode: ${referralCode}`);
          let user = await storage.getUserByTelegramId(telegramId);
          if (!user) {
            const userReferralCode = await storage.generateUniqueReferralCode();
            let referredByCode = null;
            let referredById = null;
            let startingPoints = 0;
            if (referralCode && referralCode.length > 0) {
              try {
                let cleanedCode = referralCode;
                if (referralCode.startsWith("r_")) {
                  cleanedCode = referralCode.substring(2);
                } else if (referralCode.startsWith("ref_")) {
                  cleanedCode = referralCode.substring(4);
                }
                console.log("Processing Telegram webhook referral code:", referralCode, "cleaned:", cleanedCode);
                const referrer = await storage.getUserByReferralCode(cleanedCode);
                if (referrer) {
                  console.log(`Found referrer: ${referrer.id} with code: ${referrer.referralCode}`);
                  referredByCode = cleanedCode;
                  referredById = referrer.id;
                  startingPoints = 500;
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
              referredByCode,
              referredById
            });
            console.log(`New user created: ${firstName} (${telegramId}), User ID: ${user.id}, Referral Code:${userReferralCode}`);
            if (referredById) {
              try {
                const referrer = await storage.getUser(referredById);
                if (referrer) {
                  await storage.createReferral(referrer.id, user.id);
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
          const webAppUrl2 = process.env.REPL_URL || `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co}`;
          const response = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: chatId,
              text: `\u{1F389} Welcome ${firstName}!

Start earning points by completing tasks, watching ads, and inviting friends!

\u{1F4B0} Convert your points to real money
\u{1F3AF} Complete daily quests for bonus rewards
\u{1F465} Invite friends and earn together`,
              reply_markup: {
                inline_keyboard: [[
                  {
                    text: "\u{1F680} Start Earning Now",
                    web_app: { url: webAppUrl2 }
                  }
                ]]
              },
              parse_mode: "HTML"
            })
          });
          res.json({ ok: true });
        } else if (message.text === "/help") {
          await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: chatId,
              text: `\u{1F916} <b>Bot Commands:</b>

/start - Open the earning app
/help - Show this help message
/stats - View your earnings stats

\u{1F4A1} <b>Tip:</b> Use the app button to access all features!`,
              parse_mode: "HTML"
            })
          });
          res.json({ ok: true });
        } else if (message.text === "/stats") {
          const user = await storage.getUserByTelegramId(telegramId);
          if (user) {
            await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                chat_id: chatId,
                text: `\u{1F4CA} <b>Your Stats:</b>

\u{1F3AF} Points: ${user.points.toLocaleString()}
\u{1F4B5} USD Balance: $${(user.usdBalance / 100).toFixed(2)}
\u{1F4B0} EGP Balance: \xA3${(user.egpBalance / 100).toFixed(0)}
\u{1F4FA} Ads Watched Today: ${user.adsWatchedToday}`,
                parse_mode: "HTML"
              })
            });
          } else {
            await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                chat_id: chatId,
                text: "Please use /start first to create your account!"
              })
            });
          }
          res.json({ ok: true });
        } else {
          await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: chatId,
              text: "Use /start to open the earning app or /help for commands!"
            })
          });
          res.json({ ok: true });
        }
      } else if (callback_query) {
        const callbackData = callback_query.data;
        const messageId = callback_query.message.message_id;
        const chatId = callback_query.message.chat.id;
        const telegramId = callback_query.from.id.toString();
        if (callbackData === "my_callback_data") {
          const responseText = "You clicked a button!";
          await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/editMessageText`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: chatId,
              message_id: messageId,
              text: responseText
            })
          });
          res.json({ ok: true });
        } else {
          console.log("Unknown callback data:", callbackData);
          res.json({ ok: true });
        }
      } else {
        res.json({ ok: true });
      }
    } catch (error) {
      console.error("Telegram webhook error:", error);
      res.status(500).json({ message: "Webhook processing failed" });
    }
  });
  app2.post("/api/telegram/setup", async (req, res) => {
    try {
      const BOT_TOKEN = process.env.BOT_TOKEN;
      if (!BOT_TOKEN) {
        return res.status(400).json({ message: "Bot token not configured" });
      }
      const webhookUrl = `${req.protocol}://${req.get("host")}/api/telegram/webhook`;
      const webAppUrl2 = `${req.protocol}://${req.get("host")}`;
      const webhookResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/setWebhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: webhookUrl,
          allowed_updates: ["message", "callback_query"]
        })
      });
      const commandsResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/setMyCommands`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commands: [
            { command: "start", description: "\u{1F680} Start earning with TeleEarn" },
            { command: "help", description: "\u{1F4DA} Show help and commands" },
            { command: "stats", description: "\u{1F4CA} View your earnings stats" }
          ]
        })
      });
      const menuResponse = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/setChatMenuButton`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          menu_button: {
            type: "web_app",
            text: "\u{1F4B0} Open TeleEarn",
            web_app: { url: webAppUrl2 }
          }
        })
      });
      const webhookResult = await webhookResponse.json();
      const commandsResult = await commandsResponse.json();
      const menuResult = await menuResponse.json();
      res.json({
        success: true,
        webhook: webhookUrl,
        webApp: webAppUrl2,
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
  app2.get("/api/investments", async (req, res) => {
    try {
      const type = req.query.type;
      const packages = await storage.getInvestmentPackages(type);
      res.json({ packages });
    } catch (error) {
      res.status(500).json({ message: "Failed to get investment packages" });
    }
  });
  app2.post("/api/investments/subscribe", async (req, res) => {
    try {
      const { userId, packageId } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const packages = await storage.getInvestmentPackages();
      const package_ = packages.find((p) => p.id === packageId);
      if (!package_) {
        return res.status(404).json({ message: "Investment package not found" });
      }
      const requiredAmount = package_.price;
      if (package_.type === "points") {
        let updates = {};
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
        let updates = {};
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
      const endDate = /* @__PURE__ */ new Date();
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
  app2.get("/api/user/:userId/investments", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const investments = await storage.getUserInvestments(userId);
      res.json({ investments });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user investments" });
    }
  });
  app2.post("/api/investments/complete-task", async (req, res) => {
    try {
      const { userId, investmentId } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const investments = await storage.getUserInvestments(userId);
      const investment = investments.find((inv) => inv.id === investmentId);
      if (!investment || !investment.isActive) {
        return res.status(404).json({ message: "Investment not found or inactive" });
      }
      if (new Date(investment.endDate) <= /* @__PURE__ */ new Date()) {
        await storage.updateUserInvestment(investmentId, { isActive: false });
        return res.status(400).json({ message: "Investment package has expired" });
      }
      const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      const lastTaskDate = investment.lastTaskDate ? investment.lastTaskDate.toISOString().split("T")[0] : null;
      if (lastTaskDate === today) {
        return res.status(400).json({ message: "Task already completed today" });
      }
      const reward = investment.package.rewardPerTask;
      const currency = investment.package.rewardCurrency;
      let updates = {};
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
      await storage.updateUserInvestment(investmentId, {
        tasksCompletedToday: investment.tasksCompletedToday + 1,
        lastTaskDate: /* @__PURE__ */ new Date()
      });
      res.json({ message: "Task completed and reward granted", reward, currency });
    } catch (error) {
      console.error("Investment task completion error:", error);
      res.status(500).json({ message: "Failed to complete investment task" });
    }
  });
  app2.post("/api/investments/watch-ad", async (req, res) => {
    try {
      const { userId, investmentId, packageData } = req.body;
      console.log("Processing ad watch:", { userId, investmentId, packageData });
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const investments = await storage.getUserInvestments(userId);
      const investment = investments.find((inv) => inv.id === investmentId);
      if (!investment || !investment.isActive) {
        return res.status(404).json({ message: "Investment not found or inactive" });
      }
      if (new Date(investment.endDate) <= /* @__PURE__ */ new Date()) {
        await storage.updateUserInvestment(investmentId, { isActive: false });
        return res.status(400).json({ message: "Investment package has expired" });
      }
      const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      const lastAdDate = investment.lastAdWatch ? investment.lastAdWatch.toISOString().split("T")[0] : null;
      let adsWatchedToday = lastAdDate === today ? investment.adsWatchedToday || 0 : 0;
      console.log("Ad watching status:", { today, lastAdDate, adsWatchedToday });
      if (adsWatchedToday >= 10) {
        return res.status(400).json({ message: "Daily ad limit reached (10/10)" });
      }
      const reward = Math.floor(packageData.rewardPerTask * 0.1);
      const currency = packageData.rewardCurrency;
      console.log("Calculating reward:", { reward, currency, rewardPerTask: packageData.rewardPerTask });
      let updates = {};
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
      await storage.updateUser(userId, updates);
      const newAdsWatchedToday = adsWatchedToday + 1;
      await storage.updateUserInvestment(investmentId, {
        adsWatchedToday: newAdsWatchedToday,
        lastAdWatch: /* @__PURE__ */ new Date()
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
  app2.post("/api/exchange/to-coins", async (req, res) => {
    try {
      const { userId, points } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      if (user.points < points) {
        return res.status(400).json({ message: "Insufficient points" });
      }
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
  app2.post("/api/investment/add-balance", async (req, res) => {
    try {
      const { userId, amount, currency } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      let updates = {};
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
  app2.post("/api/investment/transfer-to-main", async (req, res) => {
    try {
      const { userId, amount, currency } = req.body;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      let updates = {};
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
  app2.post("/api/admin/quests", async (req, res) => {
    try {
      const questData = insertQuestSchema.parse(req.body);
      const quest = await storage.createQuest(questData);
      res.json({ quest });
    } catch (error) {
      res.status(400).json({ message: "Invalid quest data" });
    }
  });
  app2.put("/api/admin/quests/:id", async (req, res) => {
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
  app2.delete("/api/admin/quests/:id", async (req, res) => {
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
  app2.post("/api/admin/quests/fix-broken", async (req, res) => {
    try {
      const quests2 = await storage.getQuests();
      const brokenQuests = quests2.filter((q) => q.target === 0);
      let fixed = 0;
      for (const quest of brokenQuests) {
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
  app2.get("/api/admin/deposit-methods", async (req, res) => {
    try {
      const methods = await storage.getDepositMethods();
      res.json({ methods });
    } catch (error) {
      console.error("Failed to get deposit methods:", error);
      res.status(500).json({ message: "Failed to get deposit methods", error: error.message });
    }
  });
  app2.post("/api/admin/deposit-methods", async (req, res) => {
    try {
      console.log("Received deposit method data:", req.body);
      const methodData = insertDepositMethodSchema.parse(req.body);
      console.log("Validated deposit method data:", methodData);
      const method = await storage.createDepositMethod(methodData);
      res.json({ method });
    } catch (error) {
      console.error("Failed to create deposit method:", error);
      if (error.name === "ZodError") {
        res.status(400).json({ message: "Invalid deposit method data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create deposit method", error: error.message });
      }
    }
  });
  app2.put("/api/admin/deposit-methods/:id", async (req, res) => {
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
  app2.delete("/api/admin/deposit-methods/:id", async (req, res) => {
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
  app2.get("/api/admin/withdrawal-methods", async (req, res) => {
    try {
      const methods = await storage.getWithdrawalMethods();
      res.json({ methods });
    } catch (error) {
      res.status(500).json({ message: "Failed to get withdrawal methods" });
    }
  });
  app2.post("/api/admin/withdrawal-methods", async (req, res) => {
    try {
      const methodData = insertWithdrawalMethodSchema.parse(req.body);
      const method = await storage.createWithdrawalMethod(methodData);
      res.json({ method });
    } catch (error) {
      res.status(400).json({ message: "Invalid withdrawal method data" });
    }
  });
  app2.put("/api/admin/withdrawal-methods/:id", async (req, res) => {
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
  app2.delete("/api/admin/withdrawal-methods/:id", async (req, res) => {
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
  app2.get("/api/admin/exchange-rates", async (req, res) => {
    try {
      const rates = await storage.getExchangeRates();
      res.json({ rates });
    } catch (error) {
      res.status(500).json({ message: "Failed to get exchange rates" });
    }
  });
  app2.post("/api/admin/exchange-rates", async (req, res) => {
    try {
      const rateData = {
        ...req.body,
        rate: req.body.rate.toString()
        // Convert to string
      };
      const validatedData = insertExchangeRateSchema.parse(rateData);
      const rate = await storage.createExchangeRate(validatedData);
      res.json({ rate });
    } catch (error) {
      console.error("Exchange rate creation error:", error);
      res.status(400).json({ message: "Invalid exchange rate data", error: error.message });
    }
  });
  app2.put("/api/admin/exchange-rates/:id", async (req, res) => {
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
  app2.delete("/api/admin/exchange-rates/:id", async (req, res) => {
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
  app2.get("/api/deposit-methods", async (req, res) => {
    try {
      const methods = await storage.getDepositMethods();
      res.json({ methods });
    } catch (error) {
      console.error("Failed to get deposit methods:", error);
      res.status(500).json({ message: "Failed to get deposit methods", error: error.message });
    }
  });
  app2.get("/api/deposits", async (req, res) => {
    try {
      const requests = await storage.getDepositRequests();
      res.json({ requests });
    } catch (error) {
      res.status(500).json({ message: "Failed to get deposit requests" });
    }
  });
  app2.get("/api/deposits/user/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const requests = await storage.getUserDepositRequests(userId);
      res.json({ requests });
    } catch (error) {
      res.status(500).json({ message: "Failed to get user deposit requests" });
    }
  });
  app2.post("/api/deposits", async (req, res) => {
    try {
      const requestData = insertDepositRequestSchema.parse(req.body);
      if (!requestData.depositType) {
        requestData.depositType = "investment";
      }
      const request = await storage.createDepositRequest(requestData);
      res.json({ request });
    } catch (error) {
      res.status(400).json({ message: "Invalid deposit request data" });
    }
  });
  app2.post("/api/admin/deposits/:id/approve", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const request = await storage.getDepositRequestById(id);
      if (!request) {
        return res.status(404).json({ message: "Deposit request not found" });
      }
      if (request.status !== "pending") {
        return res.status(400).json({ message: "Request already processed" });
      }
      const user = await storage.getUser(request.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      let updates = {};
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
      await storage.updateUser(user.id, updates);
      await storage.updateDepositRequestStatus(id, "approved");
      res.json({ message: "Deposit request approved and balance updated" });
    } catch (error) {
      res.status(500).json({ message: "Failed to approve deposit request" });
    }
  });
  app2.post("/api/admin/deposits/:id/reject", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const request = await storage.getDepositRequestById(id);
      if (!request) {
        return res.status(404).json({ message: "Deposit request not found" });
      }
      if (request.status !== "pending") {
        return res.status(400).json({ message: "Request already processed" });
      }
      await storage.updateDepositRequestStatus(id, "rejected");
      res.json({ message: "Deposit request rejected" });
    } catch (error) {
      res.status(500).json({ message: "Failed to reject deposit request" });
    }
  });
  app2.get("/api/admin/investment-packages", async (req, res) => {
    try {
      const packages = await storage.getInvestmentPackages();
      res.json({ packages });
    } catch (error) {
      res.status(500).json({ message: "Failed to get investment packages" });
    }
  });
  app2.post("/api/admin/investment-packages", async (req, res) => {
    try {
      console.log("Creating investment package with data:", req.body);
      const packageData = insertInvestmentPackageSchema.parse(req.body);
      console.log("Validated package data:", packageData);
      const package_ = await storage.createInvestmentPackage(packageData);
      console.log("Created package:", package_);
      res.json({ package: package_ });
    } catch (error) {
      console.error("Investment package creation error:", error);
      if (error.name === "ZodError") {
        res.status(400).json({ message: "Invalid investment package data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create investment package", error: error.message });
      }
    }
  });
  app2.put("/api/admin/investment-packages/:id", async (req, res) => {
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
  app2.delete("/api/admin/investment-packages/:id", async (req, res) => {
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
  app2.get("/api/support-settings", async (req, res) => {
    try {
      const settings = await storage.getSupportSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get support settings" });
    }
  });
  app2.post("/api/admin/support-settings", async (req, res) => {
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
  app2.get("/api/admin/withdrawal-channel-settings", async (req, res) => {
    try {
      const settings = await storage.getWithdrawalChannelSettings();
      res.json({ settings });
    } catch (error) {
      console.error("Withdrawal channel settings error:", error);
      res.status(500).json({ message: "Failed to get withdrawal channel settings" });
    }
  });
  app2.post("/api/admin/withdrawal-channel-settings", async (req, res) => {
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
  app2.get("/api/admin/points-exchange-settings", async (req, res) => {
    try {
      const settings = await storage.getPointsExchangeSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get points exchange settings" });
    }
  });
  app2.post("/api/admin/points-exchange-settings", async (req, res) => {
    try {
      const { minimumPoints, infoMessage } = req.body;
      const settings = await storage.updatePointsExchangeSettings(minimumPoints, infoMessage);
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to update points exchange settings" });
    }
  });
  app2.get("/api/points-exchange-settings", async (req, res) => {
    try {
      const settings = await storage.getPointsExchangeSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get points exchange settings" });
    }
  });
  app2.get("/api/withdrawal-info-settings", async (req, res) => {
    try {
      const settings = await storage.getWithdrawalInfoSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get withdrawal info settings" });
    }
  });
  app2.get("/api/admin/withdrawal-info-settings", async (req, res) => {
    try {
      const settings = await storage.getWithdrawalInfoSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get withdrawal info settings" });
    }
  });
  app2.post("/api/admin/withdrawal-info-settings", async (req, res) => {
    try {
      const { infoText } = req.body;
      const settings = await storage.updateWithdrawalInfoSettings(infoText);
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to update withdrawal info settings" });
    }
  });
  app2.get("/api/exchange-rate-info-settings", async (req, res) => {
    try {
      const settings = await storage.getExchangeRateInfoSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get exchange rate info settings" });
    }
  });
  app2.get("/api/admin/exchange-rate-info-settings", async (req, res) => {
    try {
      const settings = await storage.getExchangeRateInfoSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get exchange rate info settings" });
    }
  });
  app2.post("/api/admin/exchange-rate-info-settings", async (req, res) => {
    try {
      const { infoText } = req.body;
      const settings = await storage.updateExchangeRateInfoSettings(infoText);
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to update exchange rate info settings" });
    }
  });
  app2.get("/api/admin/welcome-message-settings", async (req, res) => {
    try {
      const settings = await storage.getWelcomeMessageSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get welcome message settings" });
    }
  });
  app2.post("/api/admin/welcome-message-settings", async (req, res) => {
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
  app2.post("/api/admin/welcome-message/send-now", async (req, res) => {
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
        const channelIds = settings.channelIds ? settings.channelIds.split(",").map((id) => id.trim()) : [];
        for (const channelId of channelIds) {
          try {
            const buttons = settings.buttons ? JSON.parse(settings.buttons) : [];
            const inlineKeyboard = buttons.length > 0 ? {
              inline_keyboard: [buttons.map((btn) => ({
                text: btn.name,
                url: btn.url
              }))]
            } : void 0;
            await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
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
        const users2 = await storage.getAllUsers();
        for (const user of users2) {
          try {
            const personalizedText = settings.messageText.replace(/<username>/g, user.firstName || user.username);
            const buttons = settings.buttons ? JSON.parse(settings.buttons) : [];
            const inlineKeyboard = buttons.length > 0 ? {
              inline_keyboard: [buttons.map((btn) => ({
                text: btn.name,
                url: btn.url
              }))]
            } : void 0;
            await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                chat_id: user.telegramId,
                text: personalizedText,
                reply_markup: inlineKeyboard,
                parse_mode: "HTML"
              })
            });
            sentCount++;
            await new Promise((resolve2) => setTimeout(resolve2, 50));
          } catch (error) {
            console.error(`Failed to send to user ${user.telegramId}:`, error);
            errorCount++;
          }
        }
      }
      await storage.updateWelcomeMessageSettings({
        ...settings,
        lastSentAt: /* @__PURE__ */ new Date()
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
  app2.get("/api/big-tasks", async (req, res) => {
    try {
      const tasks = await storage.getActiveBigTasks();
      res.json({ tasks });
    } catch (error) {
      console.error("Failed to get big tasks:", error);
      res.status(500).json({ message: "Failed to get big tasks" });
    }
  });
  app2.get("/api/big-tasks/:id", async (req, res) => {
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
  app2.get("/api/big-tasks/user/:userId/submissions", async (req, res) => {
    try {
      const submissions = await storage.getUserBigTaskSubmissions(parseInt(req.params.userId));
      res.json({ submissions });
    } catch (error) {
      console.error("Failed to get user submissions:", error);
      res.status(500).json({ message: "Failed to get submissions" });
    }
  });
  app2.post("/api/big-tasks/:id/submit", async (req, res) => {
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
  app2.get("/api/admin/big-tasks", async (req, res) => {
    try {
      const tasks = await storage.getBigTasks();
      res.json({ tasks });
    } catch (error) {
      console.error("Failed to get big tasks:", error);
      res.status(500).json({ message: "Failed to get big tasks" });
    }
  });
  app2.post("/api/admin/big-tasks", async (req, res) => {
    try {
      const {
        title,
        description,
        instructions,
        icon,
        rewardPoints,
        rewardCurrency,
        rewardCurrencyAmount,
        proofType,
        proofLabel,
        isActive,
        displayOrder,
        maxSubmissionsPerUser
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
  app2.put("/api/admin/big-tasks/:id", async (req, res) => {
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
  app2.delete("/api/admin/big-tasks/:id", async (req, res) => {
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
  app2.get("/api/admin/big-task-submissions", async (req, res) => {
    try {
      const status = req.query.status;
      const submissions = await storage.getBigTaskSubmissions(status);
      res.json({ submissions });
    } catch (error) {
      console.error("Failed to get submissions:", error);
      res.status(500).json({ message: "Failed to get submissions" });
    }
  });
  app2.post("/api/admin/big-task-submissions/:id/approve", async (req, res) => {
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
  app2.post("/api/admin/big-task-submissions/:id/reject", async (req, res) => {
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
  app2.get("/api/free-gift/settings", async (req, res) => {
    try {
      const settings = await storage.getFreeGiftSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get free gift settings" });
    }
  });
  app2.get("/api/free-gift/progress/:userId", async (req, res) => {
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
      const referrals3 = await storage.getUserReferrals(userId);
      const friendsInvited = referrals3.length;
      const canClaim = !progress.hasClaimed && friendsInvited >= (settings?.friendsRequired || 0) && progress.adsWatched >= (settings?.adsRequired || 0);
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
  app2.post("/api/free-gift/watch-ad", async (req, res) => {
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
      await storage.updateFreeGiftProgress(userId, {
        adsWatched: progress.adsWatched + 1
      });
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
  app2.post("/api/free-gift/claim", async (req, res) => {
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
      const referrals3 = await storage.getUserReferrals(userId);
      const friendsInvited = referrals3.length;
      if (friendsInvited < (settings?.friendsRequired || 0)) {
        return res.status(400).json({ message: "Friends requirement not met" });
      }
      if (progress.adsWatched < (settings?.adsRequired || 0)) {
        return res.status(400).json({ message: "Ads requirement not met" });
      }
      await storage.updateFreeGiftProgress(userId, {
        hasClaimed: true,
        claimedAt: /* @__PURE__ */ new Date()
      });
      const reward = settings?.rewardPoints || 5e3;
      await storage.updateUser(userId, {
        points: user.points + reward
      });
      res.json({ message: "Gift claimed successfully", reward });
    } catch (error) {
      console.error("Failed to claim gift:", error);
      res.status(500).json({ message: "Failed to claim gift" });
    }
  });
  app2.get("/api/admin/free-gift/settings", async (req, res) => {
    try {
      const settings = await storage.getFreeGiftSettings();
      res.json({ settings });
    } catch (error) {
      res.status(500).json({ message: "Failed to get free gift settings" });
    }
  });
  app2.post("/api/admin/free-gift/settings", async (req, res) => {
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
  app2.get("/api/admin/free-gift/stats", async (req, res) => {
    try {
      const stats = await storage.getFreeGiftStats();
      res.json({ stats });
    } catch (error) {
      console.error("Failed to get free gift stats:", error);
      res.status(500).json({ message: "Failed to get free gift stats" });
    }
  });
  app2.post("/api/admin/free-gift/reset", async (req, res) => {
    try {
      await storage.resetAllFreeGiftProgress();
      res.json({ message: "All free gift progress has been reset" });
    } catch (error) {
      console.error("Failed to reset free gift progress:", error);
      res.status(500).json({ message: "Failed to reset free gift progress" });
    }
  });
  app2.get("/api/mandatory-channels", async (req, res) => {
    try {
      const channels = await storage.getMandatoryChannels();
      res.json({ channels });
    } catch (error) {
      console.error("Failed to get mandatory channels:", error);
      res.status(500).json({ message: "Failed to get mandatory channels" });
    }
  });
  app2.get("/api/user/:userId/channel-subscription", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const subscription = await storage.getUserChannelSubscription(userId);
      res.json({ subscription });
    } catch (error) {
      res.status(500).json({ message: "Failed to get subscription status" });
    }
  });
  app2.post("/api/user/:userId/verify-channels", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { chatId } = req.body;
      if (!chatId) {
        return res.status(400).json({ verified: false, message: "Chat ID is required" });
      }
      const channels = await storage.getMandatoryChannels();
      if (channels.length === 0) {
        const subscription = await storage.verifyUserChannelSubscription(userId);
        return res.json({ verified: true, subscription });
      }
      let allSubscribed = true;
      const checkResults = [];
      const missingChannels = [];
      for (const channel of channels) {
        try {
          let channelId = channel.channelUsername;
          if (!channelId.startsWith("@")) {
            channelId = `@${channelId}`;
          }
          console.log(`\u{1F50D} Checking subscription for user ${chatId} in channel ${channelId}`);
          const response = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/getChatMember`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: channelId,
              user_id: parseInt(chatId)
            }),
            timeout: 8e3
          });
          const data = await response.json();
          console.log(`Channel ${channelId} response:`, data);
          if (!data.ok) {
            console.log(`\u26A0\uFE0F API error for ${channelId}: ${data.description} - \u062A\u0623\u0643\u062F \u0623\u0646 \u0627\u0644\u0628\u0648\u062A \u0623\u062F\u0645\u0646 \u0641\u064A \u0627\u0644\u0642\u0646\u0627\u0629`);
            checkResults.push({ channel: channelId, subscribed: false, error: data.description });
            allSubscribed = false;
            missingChannels.push(channel.channelName || channelId);
          } else {
            const isMember = ["member", "administrator", "creator", "restricted"].includes(data.result?.status);
            if (isMember) {
              console.log(`\u2705 User ${chatId} is member of ${channelId}`);
              checkResults.push({ channel: channelId, subscribed: true });
            } else {
              console.log(`\u274C User ${chatId} is NOT member of ${channelId} (status: ${data.result?.status})`);
              checkResults.push({ channel: channelId, subscribed: false });
              allSubscribed = false;
              missingChannels.push(channel.channelName || channelId);
            }
          }
        } catch (error) {
          console.error(`\u26A0\uFE0F Error checking channel ${channel.channelUsername}:`, error.message);
          checkResults.push({ channel: channel.channelUsername, subscribed: false, error: error.message });
          allSubscribed = false;
          missingChannels.push(channel.channelName || channel.channelUsername);
        }
      }
      console.log(`\u{1F4CA} Verification results:`, checkResults);
      if (allSubscribed) {
        console.log(`\u2705 User ${userId} verified successfully`);
        const subscription = await storage.verifyUserChannelSubscription(userId);
        return res.json({ verified: true, subscription, message: "\u062A\u0645 \u0627\u0644\u062A\u062D\u0642\u0642 \u0628\u0646\u062C\u0627\u062D! \u0645\u0631\u062D\u0628\u0627\u064B \u0628\u0643" });
      } else {
        console.log(`\u274C User ${userId} not verified. Missing channels: ${missingChannels.join(", ")}`);
        return res.json({
          verified: false,
          message: `\u064A\u0631\u062C\u0649 \u0627\u0644\u0627\u0634\u062A\u0631\u0627\u0643 \u0641\u064A \u0627\u0644\u0642\u0646\u0648\u0627\u062A \u0627\u0644\u062A\u0627\u0644\u064A\u0629 \u0623\u0648\u0644\u0627\u064B: ${missingChannels.join(", ")}`,
          details: checkResults
        });
      }
    } catch (error) {
      console.error("\u274C Failed to verify channels:", error);
      res.status(500).json({
        verified: false,
        message: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u062A\u062D\u0642\u0642. \u064A\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649",
        error: error.message
      });
    }
  });
  app2.get("/api/admin/mandatory-channels", async (req, res) => {
    try {
      const channels = await storage.getMandatoryChannels();
      res.json({ channels });
    } catch (error) {
      console.error("Failed to get mandatory channels:", error);
      res.status(500).json({ message: "Failed to get mandatory channels" });
    }
  });
  app2.post("/api/admin/mandatory-channels", async (req, res) => {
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
  app2.put("/api/admin/mandatory-channels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const channel = await storage.updateMandatoryChannel(id, updates);
      res.json({ channel });
    } catch (error) {
      res.status(500).json({ message: "Failed to update channel" });
    }
  });
  app2.delete("/api/admin/mandatory-channels/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteMandatoryChannel(id);
      res.json({ message: "Channel deleted" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete channel" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { fileURLToPath as fileURLToPath2 } from "url";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve, dirname } from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
import { fileURLToPath } from "url";
var __filename = fileURLToPath(import.meta.url);
var __dirname = dirname(__filename);
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay()
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "client", "src"),
      "@shared": resolve(__dirname, "shared"),
      "@assets": resolve(__dirname, "attached_assets")
    },
    dedupe: ["react", "react-dom", "@tanstack/react-query"]
  },
  optimizeDeps: {
    include: ["react", "react-dom", "@tanstack/react-query"]
  },
  root: resolve(__dirname, "client"),
  build: {
    outDir: resolve(__dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    host: "0.0.0.0",
    port: 5e3,
    allowedHosts: true,
    hmr: {
      clientPort: 443
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var __filename2 = fileURLToPath2(import.meta.url);
var __dirname2 = path2.dirname(__filename2);
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        __dirname2,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(__dirname2, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
import fetch2 from "node-fetch";

// server/scheduled-tasks.ts
async function startScheduledTasks() {
  setInterval(async () => {
    try {
      const settings = await storage.getWelcomeMessageSettings();
      if (!settings || !settings.isScheduled || !settings.isActive) {
        return;
      }
      const now = /* @__PURE__ */ new Date();
      const lastSent = settings.lastSentAt ? new Date(settings.lastSentAt) : null;
      if (!lastSent) {
        await sendWelcomeMessages(settings);
        return;
      }
      const hoursSinceLastSend = (now.getTime() - lastSent.getTime()) / (1e3 * 60 * 60);
      if (hoursSinceLastSend >= settings.scheduleIntervalHours) {
        await sendWelcomeMessages(settings);
      }
    } catch (error) {
      console.error("Error in scheduled welcome message task:", error);
    }
  }, 60 * 60 * 1e3);
  console.log("\u2705 Scheduled tasks started");
}
async function sendWelcomeMessages(settings) {
  const botToken = process.env.BOT_TOKEN;
  if (!botToken) {
    console.error("Bot token not configured for scheduled messages");
    return;
  }
  console.log("\u{1F4E4} Sending scheduled welcome messages...");
  let sentCount = 0;
  let errorCount = 0;
  try {
    if (settings.targetType === "channels") {
      const channelIds = settings.channelIds ? settings.channelIds.split(",").map((id) => id.trim()) : [];
      for (const channelId of channelIds) {
        try {
          const buttons = settings.buttons ? JSON.parse(settings.buttons) : [];
          const inlineKeyboard = buttons.length > 0 ? {
            inline_keyboard: [buttons.map((btn) => ({
              text: btn.name,
              url: btn.url
            }))]
          } : void 0;
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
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
      const users2 = await storage.getAllUsers();
      for (const user of users2) {
        try {
          const personalizedText = settings.messageText.replace(/<username>/g, user.firstName || user.username);
          const buttons = settings.buttons ? JSON.parse(settings.buttons) : [];
          const inlineKeyboard = buttons.length > 0 ? {
            inline_keyboard: [buttons.map((btn) => ({
              text: btn.name,
              url: btn.url
            }))]
          } : void 0;
          await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: user.telegramId,
              text: personalizedText,
              reply_markup: inlineKeyboard,
              parse_mode: "HTML"
            })
          });
          sentCount++;
          await new Promise((resolve2) => setTimeout(resolve2, 50));
        } catch (error) {
          console.error(`Failed to send to user ${user.telegramId}:`, error);
          errorCount++;
        }
      }
    }
    await storage.updateWelcomeMessageSettings({
      ...settings,
      lastSentAt: /* @__PURE__ */ new Date()
    });
    console.log(`\u2705 Scheduled welcome messages sent. Success: ${sentCount}, Errors: ${errorCount}`);
  } catch (error) {
    console.error("Error sending scheduled welcome messages:", error);
  }
}

// server/index.ts
import dotenv from "dotenv";
dotenv.config();
console.log("\u{1F4E6} DATABASE_URL:", process.env.DATABASE_URL);
var app = express2();
app.use(express2.json({ limit: "50mb" }));
app.use(express2.urlencoded({ extended: false, limit: "50mb" }));
var replitDomain = process.env.REPLIT_DEV_DOMAIN || process.env.REPLIT_DOMAINS;
var webAppUrl = replitDomain ? `https://${replitDomain}` : "http://localhost:5000";
setInterval(() => {
  fetch2(webAppUrl).then(() => console.log("\u{1F501} Self-ping successful")).catch((err) => console.error("\u26A0\uFE0F Self-ping failed:", err));
}, 1e3 * 60 * 5);
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  console.log("\u{1F50D} Environment check:");
  console.log("NODE_ENV:", process.env.NODE_ENV);
  console.log("BOT_TOKEN present:", !!process.env.BOT_TOKEN);
  const botToken = process.env.BOT_TOKEN;
  if (!botToken) {
    console.warn("\u26A0\uFE0F TELEGRAM_BOT_TOKEN not found");
    console.log("\u{1F4DD} Telegram bot features will be disabled");
  } else {
    console.log("\u2705 Telegram bot token loaded");
    console.log("\u{1F916} Starts with:", botToken.substring(0, 10) + "...");
  }
  const server = await registerRoutes(app);
  if (botToken) {
    try {
      const webhookUrl = `${webAppUrl}/api/telegram/webhook`;
      console.log("\u{1F504} Setting up Telegram bot...");
      const webhookResponse = await fetch2(`https://api.telegram.org/bot${botToken}/setWebhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: webhookUrl,
          allowed_updates: ["message", "callback_query"]
        })
      });
      await fetch2(`https://api.telegram.org/bot${botToken}/setMyCommands`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commands: [
            { command: "start", description: "\u{1F680} Start earning with TeleEarn" },
            { command: "help", description: "\u{1F4DA} Show help and commands" },
            { command: "stats", description: "\u{1F4CA} View your earnings stats" }
          ]
        })
      });
      await fetch2(`https://api.telegram.org/bot${botToken}/setChatMenuButton`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          menu_button: {
            type: "web_app",
            text: "\u{1F4B0} Open TeleEarn",
            web_app: { url: webAppUrl }
          }
        })
      });
      const webhookResult = await webhookResponse.json();
      if (webhookResult.ok) {
        console.log("\u2705 Bot webhook set");
        console.log("\u{1F310} Webhook URL:", webhookUrl);
        console.log("\u{1F4F1} Web App URL:", webAppUrl);
      } else {
        console.error("\u274C Webhook error:", webhookResult.description);
      }
    } catch (error) {
      console.error("\u274C Telegram bot setup error:", error);
    }
  }
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = process.env.PORT || 5e3;
  server.listen({ port, host: "0.0.0.0", reusePort: true }, () => {
    log(`\u{1F680} Server running on port ${port}`);
    startScheduledTasks();
  });
})();
