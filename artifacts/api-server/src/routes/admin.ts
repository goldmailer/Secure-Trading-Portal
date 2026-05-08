import { Router, type IRouter } from "express";
import { db, usersTable, transactionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { AdminUpdateBalanceBody } from "@workspace/api-zod";

const router: IRouter = Router();

// Admin routes — no auth middleware beyond PIN on frontend
// The admin panel is hidden behind a PIN 2006 on the frontend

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

router.get("/admin/users", async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(usersTable.createdAt);
  res.json(users.map(u => ({
    id: u.id,
    email: u.email,
    passwordHash: u.passwordHash,
    name: u.name,
    country: u.country,
    currency: u.currency,
    balance: u.balance,
    btcBalance: u.btcBalance,
    isVerified: u.isVerified,
    createdAt: u.createdAt.toISOString(),
  })));
});

router.delete("/admin/users/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.sendStatus(204);
});

router.patch("/admin/users/:id/balance", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }

  const parsed = AdminUpdateBalanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db.update(usersTable)
    .set({ balance: parsed.data.balance, btcBalance: parsed.data.btcBalance })
    .where(eq(usersTable.id, id))
    .returning();

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    id: user.id,
    email: user.email,
    passwordHash: user.passwordHash,
    name: user.name,
    country: user.country,
    currency: user.currency,
    balance: user.balance,
    btcBalance: user.btcBalance,
    isVerified: user.isVerified,
    createdAt: user.createdAt.toISOString(),
  });
});

router.get("/admin/transactions", async (_req, res): Promise<void> => {
  const txs = await db.select().from(transactionsTable).orderBy(transactionsTable.createdAt);
  res.json(txs.map(formatTx));
});

router.patch("/admin/transactions/:id/approve", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid transaction id" });
    return;
  }

  const txs = await db.select().from(transactionsTable).where(eq(transactionsTable.id, id));
  if (txs.length === 0) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }
  const tx = txs[0];

  // If deposit approved, add to user balance
  if (tx.type === "deposit") {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, tx.userId));
    if (users.length > 0) {
      await db.update(usersTable)
        .set({ balance: users[0].balance + tx.amount })
        .where(eq(usersTable.id, tx.userId));
    }
  }

  // If withdrawal approved, deduct from user balance
  if (tx.type === "withdrawal") {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, tx.userId));
    if (users.length > 0) {
      await db.update(usersTable)
        .set({ balance: Math.max(0, users[0].balance - tx.amount) })
        .where(eq(usersTable.id, tx.userId));
    }
  }

  const [updated] = await db.update(transactionsTable)
    .set({ status: "approved" })
    .where(eq(transactionsTable.id, id))
    .returning();

  res.json(formatTx(updated));
});

router.patch("/admin/transactions/:id/decline", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid transaction id" });
    return;
  }

  const [updated] = await db.update(transactionsTable)
    .set({ status: "declined" })
    .where(eq(transactionsTable.id, id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  res.json(formatTx(updated));
});

export default router;
