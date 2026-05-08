import { logger } from "./logger";

let cachedRate: { usd: number; updatedAt: string } | null = null;
let lastFetch = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export async function getBtcRate(): Promise<{ usd: number; updatedAt: string }> {
  const now = Date.now();
  if (cachedRate && now - lastFetch < CACHE_TTL) {
    return cachedRate;
  }
  try {
    const res = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd");
    const data = (await res.json()) as { bitcoin?: { usd?: number } };
    const usd = data?.bitcoin?.usd ?? 65000;
    cachedRate = { usd, updatedAt: new Date().toISOString() };
    lastFetch = now;
    return cachedRate;
  } catch (err) {
    logger.warn({ err }, "Failed to fetch BTC rate, using fallback");
    if (cachedRate) return cachedRate;
    return { usd: 65000, updatedAt: new Date().toISOString() };
  }
}

export function getDailyBtcEarnings(depositAmountUsd: number): number {
  if (depositAmountUsd >= 1000) return 0.01;
  if (depositAmountUsd >= 900) return 0.009;
  if (depositAmountUsd >= 800) return 0.008;
  if (depositAmountUsd >= 700) return 0.007;
  if (depositAmountUsd >= 600) return 0.006;
  if (depositAmountUsd >= 500) return 0.005;
  if (depositAmountUsd >= 400) return 0.004;
  if (depositAmountUsd >= 300) return 0.003;
  if (depositAmountUsd >= 200) return 0.002;
  if (depositAmountUsd >= 100) return 0.001;
  if (depositAmountUsd >= 50) return 0.0005;
  return 0;
}
