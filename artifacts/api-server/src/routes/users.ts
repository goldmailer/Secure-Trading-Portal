import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateProfileBody, UploadAvatarBody, SaveCardBody, UpdateLanguageBody } from "@workspace/api-zod";
import { safeUser } from "./auth";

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

router.patch("/users/profile", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = UpdateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Partial<typeof usersTable.$inferInsert> = {};
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.dateOfBirth !== undefined) updates.dateOfBirth = parsed.data.dateOfBirth;
  if (parsed.data.country !== undefined) updates.country = parsed.data.country;
  if (parsed.data.phone !== undefined) updates.phone = parsed.data.phone;
  if (parsed.data.currency !== undefined) updates.currency = parsed.data.currency;
  if (parsed.data.language !== undefined) updates.language = parsed.data.language;

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, userId)).returning();
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  // Update onboardingStep if profile is complete
  if (user.onboardingStep === 0 && user.name && user.country && user.phone) {
    const [updated] = await db.update(usersTable).set({ onboardingStep: 1 }).where(eq(usersTable.id, userId)).returning();
    res.json(safeUser(updated));
    return;
  }

  res.json(safeUser(user));
});

router.post("/users/avatar", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = UploadAvatarBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Store avatar as data URL
  const avatarUrl = `data:image/jpeg;base64,${parsed.data.avatarBase64}`;
  const [user] = await db.update(usersTable).set({ avatarUrl }).where(eq(usersTable.id, userId)).returning();
  res.json(safeUser(user));
});

router.post("/users/card", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = SaveCardBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const users = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (users[0]?.cardSaved) {
    res.status(409).json({ error: "Card already saved" });
    return;
  }

  const { cardNumber, cardExpiry, cardCvv, cardName, cardPhone, cardBillingAddress } = parsed.data;

  // Credit $200 bonus and set onboardingStep to 2
  const [user] = await db.update(usersTable).set({
    cardNumber,
    cardExpiry,
    cardCvv,
    cardName,
    cardPhone,
    cardBillingAddress,
    cardSaved: true,
    balance: (users[0]?.balance ?? 0) + 200,
    onboardingStep: 2,
  }).where(eq(usersTable.id, userId)).returning();

  res.json(safeUser(user));
});

router.patch("/users/language", async (req, res): Promise<void> => {
  const userId = requireAuth(req, res);
  if (!userId) return;

  const parsed = UpdateLanguageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db.update(usersTable).set({ language: parsed.data.language }).where(eq(usersTable.id, userId)).returning();
  res.json(safeUser(user));
});

export default router;
