import bcrypt from "bcryptjs";
import { authenticator } from "otplib";
import QRCode from "qrcode";
import crypto from "crypto";
import { db } from "./db";
import { adminUsers, adminSessions } from "@shared/schema";
import { eq, and, gt } from "drizzle-orm";

const APP_NAME = "DarkCode Admin";

/* =========================
   Utils
========================= */
const normalizeEmail = (email: string) =>
  email.trim().toLowerCase();

/* =========================
   Admin Initialization
========================= */
export async function initializeAdminUser() {
  try {
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      console.warn("⚠️ ADMIN_EMAIL أو ADMIN_PASSWORD غير موجودين في env");
      return;
    }

    const email = normalizeEmail(ADMIN_EMAIL);
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const [existing] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email));

    if (!existing) {
      await db.insert(adminUsers).values({
        email,
        passwordHash,
        twoFactorEnabled: false,
        failedLoginAttempts: 0,
        lockedUntil: null,
      });
      console.log("✅ Admin user created successfully");
    } else {
      await db.update(adminUsers)
        .set({ passwordHash })
        .where(eq(adminUsers.id, existing.id));
      console.log("🔁 Admin password updated");
    }
  } catch (error) {
    console.error("❌ Failed to initialize admin user:", error);
  }
}

/* =========================
   Login Validation
========================= */
export async function validateAdminLogin(
  email: string,
  password: string
): Promise<{
  success: boolean;
  admin?: any;
  error?: string;
  requiresTwoFactor?: boolean;
}> {
  try {
    const normalizedEmail = normalizeEmail(email);

    const [admin] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, normalizedEmail));

    if (!admin) {
      return { success: false, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" };
    }

    if (admin.lockedUntil && new Date(admin.lockedUntil) > new Date()) {
      const remainingMinutes = Math.ceil(
        (new Date(admin.lockedUntil).getTime() - Date.now()) / 60000
      );
      return {
        success: false,
        error: `الحساب مغلق. حاول مرة أخرى بعد ${remainingMinutes} دقيقة`,
      };
    }

    const isValidPassword = await bcrypt.compare(password, admin.passwordHash);

    if (!isValidPassword) {
      const attempts = (admin.failedLoginAttempts ?? 0) + 1;

      const updates: any = { failedLoginAttempts: attempts };

      if (attempts >= 5) {
        updates.lockedUntil = new Date(Date.now() + 30 * 60 * 1000);
      }

      await db.update(adminUsers)
        .set(updates)
        .where(eq(adminUsers.id, admin.id));

      return { success: false, error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" };
    }

    await db.update(adminUsers)
      .set({
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLogin: new Date(),
      })
      .where(eq(adminUsers.id, admin.id));

    if (admin.twoFactorEnabled) {
      return { success: true, admin, requiresTwoFactor: true };
    }

    return { success: true, admin };
  } catch (error) {
    console.error("❌ Admin login error:", error);
    return { success: false, error: "حدث خطأ في النظام" };
  }
}

/* =========================
   Sessions
========================= */
export async function createAdminSession(
  adminId: number,
  twoFactorVerified = false
): Promise<string> {
  const sessionToken = crypto.randomBytes(64).toString("hex");
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await db.delete(adminSessions)
    .where(eq(adminSessions.adminId, adminId));

  await db.insert(adminSessions).values({
    adminId,
    sessionToken,
    twoFactorVerified,
    expiresAt,
  });

  return sessionToken;
}

export async function validateAdminSession(sessionToken: string): Promise<{
  valid: boolean;
  admin?: any;
  session?: any;
}> {
  try {
    const [session] = await db.select()
      .from(adminSessions)
      .where(and(
        eq(adminSessions.sessionToken, sessionToken),
        gt(adminSessions.expiresAt, new Date())
      ));

    if (!session) return { valid: false };

    const [admin] = await db.select()
      .from(adminUsers)
      .where(eq(adminUsers.id, session.adminId));

    if (!admin) return { valid: false };

    return { valid: true, admin, session };
  } catch (error) {
    console.error("❌ Session validation error:", error);
    return { valid: false };
  }
}

/* =========================
   2FA
========================= */
export async function setup2FA(adminId: number) {
  const secret = authenticator.generateSecret();
  const [admin] = await db.select()
    .from(adminUsers)
    .where(eq(adminUsers.id, adminId));

  const otpauthUrl = authenticator.keyuri(
    admin.email,
    APP_NAME,
    secret
  );

  const qrCode = await QRCode.toDataURL(otpauthUrl);

  await db.update(adminUsers)
    .set({ twoFactorSecret: secret })
    .where(eq(adminUsers.id, adminId));

  return { secret, qrCode };
}

export async function verify2FACode(adminId: number, code: string) {
  const [admin] = await db.select()
    .from(adminUsers)
    .where(eq(adminUsers.id, adminId));

  if (!admin?.twoFactorSecret) return false;

  return authenticator.verify({
    token: code,
    secret: admin.twoFactorSecret,
  });
}

export async function enable2FA(adminId: number, code: string) {
  const valid = await verify2FACode(adminId, code);

  if (!valid) return false;

  await db.update(adminUsers)
    .set({ twoFactorEnabled: true })
    .where(eq(adminUsers.id, adminId));

  return true;
}

export async function verify2FASession(
  sessionToken: string,
  code: string
) {
  const { valid, admin } = await validateAdminSession(sessionToken);
  if (!valid || !admin) return false;

  const verified = await verify2FACode(admin.id, code);
  if (!verified) return false;

  await db.update(adminSessions)
    .set({ twoFactorVerified: true })
    .where(eq(adminSessions.sessionToken, sessionToken));

  return true;
}

/* =========================
   Authorization
========================= */
export async function requiresFullAuth(sessionToken: string) {
  const { valid, admin, session } = await validateAdminSession(sessionToken);

  if (!valid) {
    return { authenticated: false, requires2FA: false };
  }

  if (admin.twoFactorEnabled && !session.twoFactorVerified) {
    return { authenticated: true, requires2FA: true, admin };
  }

  return { authenticated: true, requires2FA: false, admin };
}

export async function destroyAdminSession(sessionToken: string) {
  await db.delete(adminSessions)
    .where(eq(adminSessions.sessionToken, sessionToken));
}