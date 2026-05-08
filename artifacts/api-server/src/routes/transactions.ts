import { Router, type IRouter } from "express";
import { db, usersTable, transactionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateDepositBody, CreateWithdrawalBody, RestakeProfitsBody } from "@workspace/api-zod";
import { getBtcRate, getDailyBtcEarnings } from "../lib/btcRate";
import { getNextSaturdayInfo } from "../lib/scheduler";

const router: IRouter = Router();

function requireAuth(req: any, res: any): number | null {
  const sessionData = req.session as Record<string, unknown>;
  const userId = sessionData.userId as number | undefined;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return null;
  }
  return userId;
}

function formatTx(tx: typeof transactionsTable.$inferSelect) {
  return {
    id: tx.id,
    userId: tx.userId,
    type: tx.type,
    amount: tx.amount,
    currency: tx.currency,
    status: tx.status,
    transactionId: tx.transactionId,
    paypalEmail: tx.paypalEmail,
    paypalName: tx.paypalName,
    createdAt: tx.createdAt.toISOString(),
    updatedAt: tx.updatedAt.toISOString(),
  };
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

router.post("/transactions/deposit", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = CreateDepositBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tx] = await db.insert(transactionsTable).values({
    userId,
    type: "deposit",
    amount: parsed.data.amount,
    currency: parsed.data.currency,
    status: "pending",
    transactionId: parsed.data.transactionId,
  }).returning();

  res.status(201).json(formatTx(tx));
});

router.post("/transactions/withdraw", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  // Only allow withdrawals on the 28th of the month
  const today = new Date();
  const dayOfMonth = today.getDate();
  if (dayOfMonth !== 28) {
    const nextWithdrawDate = new Date(today);
    if (dayOfMonth > 28) {
      nextWithdrawDate.setMonth(nextWithdrawDate.getMonth() + 1);
    }
    nextWithdrawDate.setDate(28);
    nextWithdrawDate.setHours(0, 0, 0, 0);
    const daysLeft = Math.ceil((nextWithdrawDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    res.status(403).json({
      error: `Withdrawals from main balance are only available on the 28th of each month. Next withdrawal window opens in ${daysLeft} day${daysLeft !== 1 ? "s" : ""}.`,
      nextWithdrawDate: nextWithdrawDate.toISOString(),
      daysUntilWithdrawal: daysLeft,
    });
    return;
  }

  const parsed = CreateWithdrawalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tx] = await db.insert(transactionsTable).values({
    userId,
    type: "withdrawal",
    amount: parsed.data.amount,
    currency: parsed.data.currency,
    status: "pending",
    paypalEmail: parsed.data.paypalEmail,
    paypalName: parsed.data.paypalName,
  }).returning();

  res.status(201).json(formatTx(tx));
});

router.get("/transactions/my", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const txs = await db.select().from(transactionsTable)
    .where(eq(transactionsTable.userId, userId))
    .orderBy(desc(transactionsTable.createdAt));

  res.json(txs.map(formatTx));
});

router.get("/transactions/daily-earnings", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const rate = await getBtcRate();

  const deposits = await db.select().from(transactionsTable)
    .where(eq(transactionsTable.userId, userId));

  const approvedDepositUsd = deposits
    .filter(t => t.type === "deposit" && t.status === "approved")
    .reduce((acc, t) => acc + t.amount, 0);

  const btcEarningsPerDay = getDailyBtcEarnings(approvedDepositUsd);

  res.json({
    btcEarningsPerDay,
    depositAmountUsd: approvedDepositUsd,
    btcRateUsd: rate.usd,
    lastCredited: null,
  });
});

router.get("/transactions/profits", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const users = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const user = users[0];
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const { nextDate, hoursUntil, isToday } = getNextSaturdayInfo();

  res.json({
    weeklyBtcProfit: user.weeklyBtcProfit,
    stakedBtc: user.stakedBtc,
    btcBalance: user.btcBalance,
    nextPayoutDate: nextDate.toISOString(),
    hoursUntilPayout: Math.round(hoursUntil * 10) / 10,
    isPayoutDay: isToday,
    lastPayoutAt: user.lastPayoutAt ? user.lastPayoutAt.toISOString() : null,
  });
});

router.post("/transactions/restake", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = RestakeProfitsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const users = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  const user = users[0];
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const amount = parsed.data.amount;
  if (amount <= 0) {
    res.status(400).json({ error: "Amount must be greater than 0" });
    return;
  }
  if (amount > user.btcBalance) {
    res.status(400).json({ error: "Insufficient BTC balance to re-stake" });
    return;
  }

  const [updated] = await db.update(usersTable).set({
    btcBalance: user.btcBalance - amount,
    stakedBtc: user.stakedBtc + amount,
  }).where(eq(usersTable.id, userId)).returning();

  res.json(safeUser(updated));
});

router.get("/rates/btc", async (_req, res): Promise<void> => {
  const rate = await getBtcRate();
  res.json(rate);
});

export default router;
