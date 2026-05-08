import { Router, type IRouter } from "express";
import { db, usersTable, transactionsTable } from "@workspace/db";
import { eq, desc, sum } from "drizzle-orm";
import { CreateDepositBody, CreateWithdrawalBody } from "@workspace/api-zod";
import { getBtcRate, getDailyBtcEarnings } from "../lib/btcRate";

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

  // Sum all approved deposits for this user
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

router.get("/rates/btc", async (_req, res): Promise<void> => {
  const rate = await getBtcRate();
  res.json(rate);
});

export default router;
