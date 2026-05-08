import { db, usersTable, transactionsTable } from "@workspace/db";
import { gt, eq } from "drizzle-orm";
import { getDailyBtcEarnings } from "./btcRate";
import { logger } from "./logger";

function getNextSaturday(): Date {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 6=Sat
  const daysUntilSaturday = day === 6 ? 7 : 6 - day;
  const next = new Date(now);
  next.setDate(now.getDate() + daysUntilSaturday);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function getNextSaturdayInfo(): { nextDate: Date; hoursUntil: number; isToday: boolean } {
  const now = new Date();
  const day = now.getDay();
  const isToday = day === 6;
  const daysUntilSaturday = isToday ? 0 : 6 - day;
  const next = new Date(now);
  next.setDate(now.getDate() + daysUntilSaturday);
  next.setHours(23, 59, 59, 0);
  const hoursUntil = Math.max(0, (next.getTime() - now.getTime()) / (1000 * 60 * 60));
  return { nextDate: next, hoursUntil, isToday };
}

async function accrueUserDailyEarnings(user: typeof usersTable.$inferSelect, approvedDepositUsd: number): Promise<void> {
  const btcPerDay = getDailyBtcEarnings(approvedDepositUsd);
  if (btcPerDay === 0) return;

  // Total earning amount includes staked BTC value
  const totalEarningBase = approvedDepositUsd;
  const earnedBtc = getDailyBtcEarnings(totalEarningBase);

  await db.update(usersTable).set({
    weeklyBtcProfit: user.weeklyBtcProfit + earnedBtc,
    lastDailyAccrualAt: new Date(),
  }).where(eq(usersTable.id, user.id));

  logger.info({ userId: user.id, earnedBtc }, "Daily BTC earnings accrued");
}

async function processSaturdayPayouts(): Promise<void> {
  const now = new Date();
  const users = await db.select().from(usersTable);

  for (const user of users) {
    if (user.weeklyBtcProfit <= 0) continue;

    // Only pay out if we haven't already done it this Saturday
    const lastPayout = user.lastPayoutAt;
    const lastSaturday = new Date(now);
    lastSaturday.setDate(now.getDate() - ((now.getDay() + 1) % 7));
    lastSaturday.setHours(0, 0, 0, 0);

    if (lastPayout && lastPayout >= lastSaturday) continue;

    const payoutAmount = user.weeklyBtcProfit;

    await db.update(usersTable).set({
      btcBalance: user.btcBalance + payoutAmount,
      weeklyBtcProfit: 0,
      lastPayoutAt: now,
    }).where(eq(usersTable.id, user.id));

    logger.info({ userId: user.id, payoutAmount }, "Saturday BTC profit payout processed");
  }
}

async function runDailyAccrual(): Promise<void> {
  const now = new Date();
  const cutoff = new Date(now.getTime() - 20 * 60 * 60 * 1000); // 20h ago

  const users = await db.select().from(usersTable);
  const transactions = await db.select().from(transactionsTable);

  for (const user of users) {
    // Skip if already accrued today (within 20h)
    if (user.lastDailyAccrualAt && user.lastDailyAccrualAt > cutoff) continue;

    const approvedDepositUsd = transactions
      .filter(t => t.userId === user.id && t.type === "deposit" && t.status === "approved")
      .reduce((sum, t) => sum + t.amount, 0);

    if (approvedDepositUsd === 0) continue;

    await accrueUserDailyEarnings(user, approvedDepositUsd);
  }
}

export function startScheduler(): void {
  logger.info("Earnings scheduler started");

  // Run immediately on start
  runDailyAccrual().catch(err => logger.error({ err }, "Daily accrual error"));

  // Run every hour
  setInterval(async () => {
    try {
      await runDailyAccrual();

      // Saturday payout check
      const now = new Date();
      if (now.getDay() === 6) {
        await processSaturdayPayouts();
      }
    } catch (err) {
      logger.error({ err }, "Scheduler error");
    }
  }, 60 * 60 * 1000);
}
