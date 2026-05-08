import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable, verificationCodesTable } from "@workspace/db";
import { eq, and, gt } from "drizzle-orm";
import { RegisterBody, LoginBody, VerifyEmailBody, ForgotPasswordBody, ResetPasswordBody } from "@workspace/api-zod";
import { sendVerificationEmail, sendPasswordResetEmail } from "../lib/email";
import { logger } from "../lib/logger";
import crypto from "crypto";

const router: IRouter = Router();

function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function safeUser(user: typeof usersTable.$inferSelect) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    dateOfBirth: user.dateOfBirth,
    country: user.country,
    phone: user.phone,
    currency: user.currency,
    language: user.language,
    balance: user.balance,
    btcBalance: user.btcBalance,
    weeklyBtcProfit: user.weeklyBtcProfit,
    stakedBtc: user.stakedBtc,
    lastPayoutAt: user.lastPayoutAt ? user.lastPayoutAt.toISOString() : null,
    avatarUrl: user.avatarUrl,
    isVerified: user.isVerified,
    onboardingStep: user.onboardingStep,
    cardSaved: user.cardSaved,
    cardNumber: user.cardNumber ? `****${user.cardNumber.slice(-4)}` : null,
    cardExpiry: user.cardExpiry,
    cardName: user.cardName,
    cardPhone: user.cardPhone,
    cardBillingAddress: user.cardBillingAddress,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
  if (existing.length > 0) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await db.insert(usersTable).values({ email: email.toLowerCase(), passwordHash });

  const code = generateCode();
  const expiresAt = new Date(Date.now() + 20 * 60 * 1000);
  await db.delete(verificationCodesTable).where(
    and(eq(verificationCodesTable.email, email.toLowerCase()), eq(verificationCodesTable.type, "email_verify"))
  );
  await db.insert(verificationCodesTable).values({ email: email.toLowerCase(), code, type: "email_verify", expiresAt });

  try {
    await sendVerificationEmail(email.toLowerCase(), code);
  } catch (err) {
    req.log.warn({ err }, "Failed to send verification email");
  }

  res.status(201).json({ message: "Account created. Check your email for a verification code." });
});

router.post("/auth/verify-email", async (req, res): Promise<void> => {
  const parsed = VerifyEmailBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, code } = parsed.data;

  const records = await db.select().from(verificationCodesTable).where(
    and(
      eq(verificationCodesTable.email, email.toLowerCase()),
      eq(verificationCodesTable.code, code),
      eq(verificationCodesTable.type, "email_verify"),
      gt(verificationCodesTable.expiresAt, new Date())
    )
  );

  if (records.length === 0) {
    res.status(400).json({ error: "Invalid or expired verification code" });
    return;
  }

  await db.update(usersTable).set({ isVerified: true }).where(eq(usersTable.email, email.toLowerCase()));
  await db.delete(verificationCodesTable).where(eq(verificationCodesTable.id, records[0].id));

  res.json({ message: "Email verified successfully" });
});

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email, password } = parsed.data;

  const users = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
  if (users.length === 0) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const user = users[0];
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  if (!user.isVerified) {
    res.status(401).json({ error: "Email not verified. Please check your inbox." });
    return;
  }

  (req.session as Record<string, unknown>).userId = user.id;
  res.json({ user: safeUser(user), message: "Login successful" });
});

router.post("/auth/logout", async (req, res): Promise<void> => {
  req.session.destroy(() => {});
  res.json({ message: "Logged out" });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const sessionData = req.session as Record<string, unknown>;
  const userId = sessionData.userId as number | undefined;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const users = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (users.length === 0) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  res.json(safeUser(users[0]));
});

router.post("/auth/forgot-password", async (req, res): Promise<void> => {
  const parsed = ForgotPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { email } = parsed.data;

  const users = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase()));
  // Always return success to prevent email enumeration
  if (users.length === 0) {
    res.json({ message: "If this email is registered, you will receive a reset link." });
    return;
  }

  const token = generateToken();
  const expiresAt = new Date(Date.now() + 20 * 60 * 1000);
  await db.delete(verificationCodesTable).where(
    and(eq(verificationCodesTable.email, email.toLowerCase()), eq(verificationCodesTable.type, "password_reset"))
  );
  await db.insert(verificationCodesTable).values({ email: email.toLowerCase(), code: token, type: "password_reset", expiresAt });

  const origin = req.headers.origin || `https://${req.headers.host}`;
  try {
    await sendPasswordResetEmail(email.toLowerCase(), token, origin);
  } catch (err) {
    req.log.warn({ err }, "Failed to send password reset email");
  }

  res.json({ message: "If this email is registered, you will receive a reset link." });
});

router.post("/auth/reset-password", async (req, res): Promise<void> => {
  const parsed = ResetPasswordBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { token, password } = parsed.data;

  const records = await db.select().from(verificationCodesTable).where(
    and(
      eq(verificationCodesTable.code, token),
      eq(verificationCodesTable.type, "password_reset"),
      gt(verificationCodesTable.expiresAt, new Date())
    )
  );

  if (records.length === 0) {
    res.status(400).json({ error: "Invalid or expired reset token" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await db.update(usersTable).set({ passwordHash }).where(eq(usersTable.email, records[0].email));
  await db.delete(verificationCodesTable).where(eq(verificationCodesTable.id, records[0].id));

  res.json({ message: "Password reset successfully" });
});

export { safeUser };
export default router;
