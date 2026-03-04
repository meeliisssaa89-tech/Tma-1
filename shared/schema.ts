import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  telegramId: text("telegram_id").notNull().unique(),
  username: text("username").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name"),
  points: integer("points").notNull().default(0),
  coinBalance: integer("coin_balance").notNull().default(0), // converted coins
  usdBalance: integer("usd_balance").notNull().default(0), // in cents
  egpBalance: integer("egp_balance").notNull().default(0), // in piastres
  // Separate investment balances for Points Investment section
  investmentUsdBalance: integer("investment_usd_balance").notNull().default(0), // in cents
  investmentEgpBalance: integer("investment_egp_balance").notNull().default(0), // in piastres
  adsWatchedToday: integer("ads_watched_today").notNull().default(0),
  lastAdWatch: timestamp("last_ad_watch"),
  adLimitResetTime: timestamp("ad_limit_reset_time"),
  referralCode: text("referral_code").notNull().unique(), // User's own 6-digit referral code
  referredByCode: text("referred_by_code"), // The referral code that invited this user
  referredById: integer("referred_by_id"), // ID of the user who invited this user
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const adTasks = pgTable("ad_tasks", {
  id: serial("id").primaryKey(),
  pointsPerView: integer("points_per_view").notNull().default(250),
  dailyLimit: integer("daily_limit").notNull().default(15),
  cooldownSeconds: integer("cooldown_seconds").notNull().default(10),
  cooldownMinutes: integer("cooldown_minutes").notNull().default(0.25),
  isActive: boolean("is_active").notNull().default(true),
});

export const appTasks = pgTable("app_tasks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  url: text("url").notNull(),
  reward: integer("reward").notNull(),
  logoUrl: text("logo_url"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const linkTasks = pgTable("link_tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  url: text("url").notNull(),
  reward: integer("reward").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const taskCompletions = pgTable("task_completions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  taskType: text("task_type").notNull(), // "app" | "link"
  taskId: integer("task_id").notNull(),
  completedAt: timestamp("completed_at").notNull().defaultNow(),
});

export const quests = pgTable("quests", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // "invite_friends" | "watch_ads" | "complete_tasks"
  target: integer("target").notNull(),
  reward: integer("reward").notNull(),
  icon: text("icon").notNull(),
  isActive: boolean("is_active").notNull().default(true),
});

export const questProgress = pgTable("quest_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  questId: integer("quest_id").notNull(),
  progress: integer("progress").notNull().default(0),
  isCompleted: boolean("is_completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
});

export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: integer("referrer_id").notNull(),
  referredId: integer("referred_id").notNull(),
  pointsEarned: integer("points_earned").notNull().default(1000),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const withdrawalRequests = pgTable("withdrawal_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull(), // "usd" | "egp"
  method: text("method").notNull(),
  accountDetails: text("account_details"),
  status: text("status").notNull().default("pending"), // "pending" | "approved" | "rejected"
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// New tables for admin settings
export const depositMethods = pgTable("deposit_methods", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  image: text("image"),
  extraFieldType: text("extra_field_type"), // "text", "email", "file"
  extraFieldLabel: text("extra_field_label"),
  isActive: boolean("is_active").notNull().default(true),
  minAmount: integer("min_amount").notNull().default(0),
  maxAmount: integer("max_amount").notNull().default(1000000),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const withdrawalMethods = pgTable("withdrawal_methods", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  currency: text("currency").notNull().default("USD"), // e.g., "USD", "EGP", "USDT (TRC20)"
  isActive: boolean("is_active").notNull().default(true),
  minAmount: text("min_amount").notNull().default("0"), // Support decimals like "0.1", "0.5"
  maxAmount: text("max_amount").notNull().default("1000000"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const withdrawalInfoSettings = pgTable("withdrawal_info_settings", {
  id: serial("id").primaryKey(),
  infoText: text("info_text").notNull().default("Minimum withdrawal: $1 USD | £50 EGP | Processing time: 1–3 business days"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const exchangeRateInfoSettings = pgTable("exchange_rate_info_settings", {
  id: serial("id").primaryKey(),
  infoText: text("info_text").notNull().default("20000 AD points = $2 USD | 200 points = £100 EGP"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const welcomeMessageSettings = pgTable("welcome_message_settings", {
  id: serial("id").primaryKey(),
  messageText: text("message_text").notNull().default("Welcome <username>! 🎉"),
  targetType: text("target_type").notNull().default("users"), // "users" | "channels"
  channelIds: text("channel_ids"), // Comma-separated channel IDs
  isScheduled: boolean("is_scheduled").notNull().default(false),
  scheduleIntervalHours: integer("schedule_interval_hours").notNull().default(24),
  lastSentAt: timestamp("last_sent_at"),
  buttons: text("buttons"), // JSON array of {name, url}
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const exchangeRates = pgTable("exchange_rates", {
  id: serial("id").primaryKey(),
  fromCurrency: text("from_currency").notNull(), // "points"
  toCurrency: text("to_currency").notNull(), // "usd" | "egp"
  rate: text("rate").notNull(), // decimal rate as string to preserve precision
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const investmentPackages = pgTable("investment_packages", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull(), // "own" | "points"
  price: integer("price").notNull(),
  numberOfDays: integer("number_of_days").notNull(),
  rewardPerTask: integer("reward_per_task").notNull(),
  rewardCurrency: text("reward_currency").notNull(), // "points" | "coin" | "usd" | "egp"
  adRewardPercentage: integer("ad_reward_percentage").notNull().default(10), // Percentage of daily reward for watching ads
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userInvestments = pgTable("user_investments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  packageId: integer("package_id").notNull().references(() => investmentPackages.id, { onDelete: 'cascade' }),
  startDate: timestamp("start_date").notNull().defaultNow(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  tasksCompletedToday: integer("tasks_completed_today").notNull().default(0),
  lastTaskDate: timestamp("last_task_date"),
  adsWatchedToday: integer("ads_watched_today").notNull().default(0),
  lastAdWatch: timestamp("last_ad_watch"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const depositRequests = pgTable("deposit_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  amount: integer("amount").notNull(),
  currency: text("currency").notNull(), // "usd" | "egp"
  method: text("method").notNull(),
  depositType: text("deposit_type").notNull(), // "main" | "investment"
  accountDetails: text("account_details"),
  transactionProof: text("transaction_proof"),
  status: text("status").notNull().default("pending"), // "pending" | "approved" | "rejected"
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const supportSettings = pgTable("support_settings", {
  id: serial("id").primaryKey(),
  telegramUsername: text("telegram_username").notNull(), // e.g., "@support_bot"
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const withdrawalChannelSettings = pgTable("withdrawal_channel_settings", {
  id: serial("id").primaryKey(),
  botToken: text("bot_token").notNull(),
  channelId: text("channel_id").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const pointsExchangeSettings = pgTable("points_exchange_settings", {
  id: serial("id").primaryKey(),
  minimumPoints: integer("minimum_points").notNull().default(5000),
  infoMessage: text("info_message").notNull().default("You must have at least 5,000 points to exchange."),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const bigTasks = pgTable("big_tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  instructions: text("instructions"),
  icon: text("icon").notNull().default("ClipboardCheck"),
  iconUrl: text("icon_url"), // Custom icon URL
  taskUrl: text("task_url"), // URL to complete the task
  rewardPoints: integer("reward_points").notNull().default(0),
  rewardCurrency: text("reward_currency"),
  rewardCurrencyAmount: integer("reward_currency_amount").notNull().default(0),
  proofType: text("proof_type").notNull().default("screenshot"),
  proofLabel: text("proof_label").notNull().default("Upload Screenshot"),
  isActive: boolean("is_active").notNull().default(true),
  displayOrder: integer("display_order").notNull().default(0),
  maxSubmissionsPerUser: integer("max_submissions_per_user").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const bigTaskSubmissions = pgTable("big_task_submissions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  taskId: integer("task_id").notNull().references(() => bigTasks.id, { onDelete: 'cascade' }),
  proofData: text("proof_data").notNull(),
  proofType: text("proof_type").notNull(),
  status: text("status").notNull().default("pending"),
  reviewNotes: text("review_notes"),
  reviewerId: integer("reviewer_id"),
  rewardPointsAwarded: integer("reward_points_awarded").notNull().default(0),
  rewardCurrencyAwarded: integer("reward_currency_awarded").notNull().default(0),
  rewardCurrencyType: text("reward_currency_type"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
});

// Relations
export const userRelations = relations(users, ({ many }) => ({
  taskCompletions: many(taskCompletions),
  questProgress: many(questProgress),
  referrals: many(referrals),
  withdrawalRequests: many(withdrawalRequests),
}));

export const taskCompletionRelations = relations(taskCompletions, ({ one }) => ({
  user: one(users, {
    fields: [taskCompletions.userId],
    references: [users.id],
  }),
}));

export const questProgressRelations = relations(questProgress, ({ one }) => ({
  user: one(users, {
    fields: [questProgress.userId],
    references: [users.id],
  }),
  quest: one(quests, {
    fields: [questProgress.questId],
    references: [quests.id],
  }),
}));

export const referralRelations = relations(referrals, ({ one }) => ({
  referrer: one(users, {
    fields: [referrals.referrerId],
    references: [users.id],
  }),
  referred: one(users, {
    fields: [referrals.referredId],
    references: [users.id],
  }),
}));

export const withdrawalRequestRelations = relations(withdrawalRequests, ({ one }) => ({
  user: one(users, {
    fields: [withdrawalRequests.userId],
    references: [users.id],
  }),
}));

export const investmentPackageRelations = relations(investmentPackages, ({ many }) => ({
  userInvestments: many(userInvestments),
}));

export const userInvestmentRelations = relations(userInvestments, ({ one }) => ({
  user: one(users, {
    fields: [userInvestments.userId],
    references: [users.id],
  }),
  package: one(investmentPackages, {
    fields: [userInvestments.packageId],
    references: [investmentPackages.id],
  }),
}));

export const depositRequestRelations = relations(depositRequests, ({ one }) => ({
  user: one(users, {
    fields: [depositRequests.userId],
    references: [users.id],
  }),
}));

export const bigTaskRelations = relations(bigTasks, ({ many }) => ({
  submissions: many(bigTaskSubmissions),
}));

export const bigTaskSubmissionRelations = relations(bigTaskSubmissions, ({ one }) => ({
  user: one(users, {
    fields: [bigTaskSubmissions.userId],
    references: [users.id],
  }),
  task: one(bigTasks, {
    fields: [bigTaskSubmissions.taskId],
    references: [bigTasks.id],
  }),
}));

export const freeGiftSettings = pgTable("free_gift_settings", {
  id: serial("id").primaryKey(),
  rewardPoints: integer("reward_points").notNull().default(5000),
  friendsRequired: integer("friends_required").notNull().default(0),
  adsRequired: integer("ads_required").notNull().default(0),
  adRewardPoints: integer("ad_reward_points").notNull().default(100),
  isActive: boolean("is_active").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const freeGiftProgress = pgTable("free_gift_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  adsWatched: integer("ads_watched").notNull().default(0),
  hasClaimed: boolean("has_claimed").notNull().default(false),
  claimedAt: timestamp("claimed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const mandatoryChannels = pgTable("mandatory_channels", {
  id: serial("id").primaryKey(),
  channelUsername: text("channel_username").notNull(), // @channel_name
  channelName: text("channel_name").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  displayOrder: integer("display_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const userChannelSubscriptions = pgTable("user_channel_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  hasVerified: boolean("has_verified").notNull().default(false),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertSupportSettingsSchema = createInsertSchema(supportSettings).omit({
  id: true,
  updatedAt: true,
});

export const insertWithdrawalChannelSettingsSchema = createInsertSchema(withdrawalChannelSettings).omit({
  id: true,
  updatedAt: true,
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertAppTaskSchema = createInsertSchema(appTasks).omit({
  id: true,
  createdAt: true,
});

export const insertLinkTaskSchema = createInsertSchema(linkTasks).omit({
  id: true,
  createdAt: true,
});

export const insertQuestSchema = createInsertSchema(quests).omit({
  id: true,
});

export const insertWithdrawalRequestSchema = createInsertSchema(withdrawalRequests).omit({
  id: true,
  createdAt: true,
});

export const insertDepositMethodSchema = createInsertSchema(depositMethods).omit({
  id: true,
  createdAt: true,
});

export const insertWithdrawalMethodSchema = createInsertSchema(withdrawalMethods).omit({
  id: true,
  createdAt: true,
});

export const insertExchangeRateSchema = createInsertSchema(exchangeRates).omit({
  id: true,
  updatedAt: true,
});

export const insertInvestmentPackageSchema = createInsertSchema(investmentPackages).omit({
  id: true,
  createdAt: true,
});

export const insertUserInvestmentSchema = createInsertSchema(userInvestments).omit({
  id: true,
  createdAt: true,
});

export const insertDepositRequestSchema = createInsertSchema(depositRequests).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type AppTask = typeof appTasks.$inferSelect;
export type InsertAppTask = z.infer<typeof insertAppTaskSchema>;
export type LinkTask = typeof linkTasks.$inferSelect;
export type InsertLinkTask = z.infer<typeof insertLinkTaskSchema>;
export type Quest = typeof quests.$inferSelect;
export type InsertQuest = z.infer<typeof insertQuestSchema>;
export type TaskCompletion = typeof taskCompletions.$inferSelect;
export type QuestProgress = typeof questProgress.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type WithdrawalRequest = typeof withdrawalRequests.$inferSelect;
export type InsertWithdrawalRequest = z.infer<typeof insertWithdrawalRequestSchema>;
export type AdTask = typeof adTasks.$inferSelect;
export type DepositMethod = typeof depositMethods.$inferSelect;
export type InsertDepositMethod = z.infer<typeof insertDepositMethodSchema>;
export type WithdrawalMethod = typeof withdrawalMethods.$inferSelect;
export type InsertWithdrawalMethod = z.infer<typeof insertWithdrawalMethodSchema>;
export type ExchangeRate = typeof exchangeRates.$inferSelect;
export type InsertExchangeRate = z.infer<typeof insertExchangeRateSchema>;
export type InvestmentPackage = typeof investmentPackages.$inferSelect;
export type InsertInvestmentPackage = z.infer<typeof insertInvestmentPackageSchema>;
export type UserInvestment = typeof userInvestments.$inferSelect;
export type InsertUserInvestment = z.infer<typeof insertUserInvestmentSchema>;
export type DepositRequest = typeof depositRequests.$inferSelect;
export type InsertDepositRequest = z.infer<typeof insertDepositRequestSchema>;
export type SupportSettings = typeof supportSettings.$inferSelect;
export type InsertSupportSettings = z.infer<typeof insertSupportSettingsSchema>;
export type WithdrawalChannelSettings = typeof withdrawalChannelSettings.$inferSelect;
export type InsertWithdrawalChannelSettings = z.infer<typeof insertWithdrawalChannelSettingsSchema>;

export const insertPointsExchangeSettingsSchema = createInsertSchema(pointsExchangeSettings).omit({
  id: true,
  updatedAt: true,
});

export type PointsExchangeSettings = typeof pointsExchangeSettings.$inferSelect;
export type InsertPointsExchangeSettings = z.infer<typeof insertPointsExchangeSettingsSchema>;

export const insertWithdrawalInfoSettingsSchema = createInsertSchema(withdrawalInfoSettings).omit({
  id: true,
  updatedAt: true,
});

export type WithdrawalInfoSettings = typeof withdrawalInfoSettings.$inferSelect;
export type InsertWithdrawalInfoSettings = z.infer<typeof insertWithdrawalInfoSettingsSchema>;

export const insertExchangeRateInfoSettingsSchema = createInsertSchema(exchangeRateInfoSettings).omit({
  id: true,
  updatedAt: true,
});

export type ExchangeRateInfoSettings = typeof exchangeRateInfoSettings.$inferSelect;
export type InsertExchangeRateInfoSettings = z.infer<typeof insertExchangeRateInfoSettingsSchema>;

export const insertWelcomeMessageSettingsSchema = createInsertSchema(welcomeMessageSettings).omit({
  id: true,
  updatedAt: true,
});

export type WelcomeMessageSettings = typeof welcomeMessageSettings.$inferSelect;
export type InsertWelcomeMessageSettings = z.infer<typeof insertWelcomeMessageSettingsSchema>;

export const insertBigTaskSchema = createInsertSchema(bigTasks).omit({
  id: true,
  createdAt: true,
});

export const insertBigTaskSubmissionSchema = createInsertSchema(bigTaskSubmissions).omit({
  id: true,
  createdAt: true,
  reviewedAt: true,
});

export type BigTask = typeof bigTasks.$inferSelect;
export type InsertBigTask = z.infer<typeof insertBigTaskSchema>;
export type BigTaskSubmission = typeof bigTaskSubmissions.$inferSelect;
export type InsertBigTaskSubmission = z.infer<typeof insertBigTaskSubmissionSchema>;

export const insertFreeGiftSettingsSchema = createInsertSchema(freeGiftSettings).omit({
  id: true,
  updatedAt: true,
});

export type FreeGiftSettings = typeof freeGiftSettings.$inferSelect;
export type InsertFreeGiftSettings = z.infer<typeof insertFreeGiftSettingsSchema>;
export type FreeGiftProgress = typeof freeGiftProgress.$inferSelect;

export const insertMandatoryChannelSchema = createInsertSchema(mandatoryChannels).omit({
  id: true,
  createdAt: true,
});

export type MandatoryChannel = typeof mandatoryChannels.$inferSelect;
export type InsertMandatoryChannel = z.infer<typeof insertMandatoryChannelSchema>;
export type UserChannelSubscription = typeof userChannelSubscriptions.$inferSelect;

// Admin Users table for secure dashboard access
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  twoFactorSecret: text("two_factor_secret"),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  lastLogin: timestamp("last_login"),
  failedLoginAttempts: integer("failed_login_attempts").notNull().default(0),
  lockedUntil: timestamp("locked_until"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Admin sessions table for session management
export const adminSessions = pgTable("admin_sessions", {
  id: serial("id").primaryKey(),
  adminId: integer("admin_id").notNull().references(() => adminUsers.id, { onDelete: 'cascade' }),
  sessionToken: text("session_token").notNull().unique(),
  twoFactorVerified: boolean("two_factor_verified").notNull().default(false),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertAdminUserSchema = createInsertSchema(adminUsers).omit({
  id: true,
  createdAt: true,
  lastLogin: true,
  failedLoginAttempts: true,
  lockedUntil: true,
});

export type AdminUser = typeof adminUsers.$inferSelect;
export type InsertAdminUser = z.infer<typeof insertAdminUserSchema>;
export type AdminSession = typeof adminSessions.$inferSelect;