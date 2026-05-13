import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, investorsTable } from "@workspace/db";
import {
  CreateInvestorBody,
  UpdateInvestorBody,
  UpdateInvestorParams,
  GetInvestorParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/investors", async (req, res): Promise<void> => {
  const investors = await db
    .select()
    .from(investorsTable)
    .orderBy(investorsTable.createdAt);
  res.json(
    investors.map((i) => ({
      ...i,
      totalInvested: Number(i.totalInvested),
      createdAt: i.createdAt.toISOString(),
    }))
  );
});

router.post("/investors", async (req, res): Promise<void> => {
  const parsed = CreateInvestorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [investor] = await db
    .insert(investorsTable)
    .values({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? null,
      idNumber: parsed.data.idNumber ?? null,
      bankAccount: parsed.data.bankAccount ?? null,
    })
    .returning();
  res.status(201).json({
    ...investor,
    totalInvested: Number(investor.totalInvested),
    createdAt: investor.createdAt.toISOString(),
  });
});

router.get("/investors/:id", async (req, res): Promise<void> => {
  const params = GetInvestorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [investor] = await db
    .select()
    .from(investorsTable)
    .where(eq(investorsTable.id, params.data.id));
  if (!investor) {
    res.status(404).json({ error: "Investor not found" });
    return;
  }
  res.json({
    ...investor,
    totalInvested: Number(investor.totalInvested),
    createdAt: investor.createdAt.toISOString(),
  });
});

router.patch("/investors/:id", async (req, res): Promise<void> => {
  const params = UpdateInvestorParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateInvestorBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updates: Record<string, unknown> = {};
  if (parsed.data.name != null) updates.name = parsed.data.name;
  if (parsed.data.email != null) updates.email = parsed.data.email;
  if (parsed.data.phone != null) updates.phone = parsed.data.phone;
  if (parsed.data.idNumber != null) updates.idNumber = parsed.data.idNumber;
  if (parsed.data.bankAccount != null) updates.bankAccount = parsed.data.bankAccount;
  if (parsed.data.status != null) updates.status = parsed.data.status;

  const [investor] = await db
    .update(investorsTable)
    .set(updates)
    .where(eq(investorsTable.id, params.data.id))
    .returning();
  if (!investor) {
    res.status(404).json({ error: "Investor not found" });
    return;
  }
  res.json({
    ...investor,
    totalInvested: Number(investor.totalInvested),
    createdAt: investor.createdAt.toISOString(),
  });
});

export default router;
