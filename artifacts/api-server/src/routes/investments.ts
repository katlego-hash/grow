import { Router, type IRouter } from "express";
import { eq, sql } from "drizzle-orm";
import { db, investmentsTable, investorsTable, propertiesTable } from "@workspace/db";
import {
  CreateInvestmentBody,
  UpdateInvestmentBody,
  UpdateInvestmentParams,
  GetInvestmentParams,
  ListInvestmentsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/investments", async (req, res): Promise<void> => {
  const queryParams = ListInvestmentsQueryParams.safeParse(req.query);
  if (!queryParams.success) {
    res.status(400).json({ error: queryParams.error.message });
    return;
  }

  const rows = await db
    .select({
      id: investmentsTable.id,
      investorId: investmentsTable.investorId,
      investorName: investorsTable.name,
      propertyId: investmentsTable.propertyId,
      propertyName: propertiesTable.name,
      amount: investmentsTable.amount,
      status: investmentsTable.status,
      notes: investmentsTable.notes,
      createdAt: investmentsTable.createdAt,
    })
    .from(investmentsTable)
    .leftJoin(investorsTable, eq(investmentsTable.investorId, investorsTable.id))
    .leftJoin(propertiesTable, eq(investmentsTable.propertyId, propertiesTable.id))
    .orderBy(investmentsTable.createdAt);

  let filtered = rows;
  if (queryParams.data.propertyId != null) {
    filtered = filtered.filter((r) => r.propertyId === queryParams.data.propertyId);
  }
  if (queryParams.data.investorId != null) {
    filtered = filtered.filter((r) => r.investorId === queryParams.data.investorId);
  }

  res.json(
    filtered.map((r) => ({
      ...r,
      amount: Number(r.amount),
      createdAt: r.createdAt.toISOString(),
    }))
  );
});

router.post("/investments", async (req, res): Promise<void> => {
  const parsed = CreateInvestmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [investment] = await db
    .insert(investmentsTable)
    .values({
      investorId: parsed.data.investorId,
      propertyId: parsed.data.propertyId,
      amount: String(parsed.data.amount),
      notes: parsed.data.notes ?? null,
    })
    .returning();

  // Update investor totalInvested and property raisedAmount
  await Promise.all([
    db.execute(
      sql`UPDATE investors SET total_invested = total_invested + ${parsed.data.amount} WHERE id = ${parsed.data.investorId}`
    ),
    db.execute(
      sql`UPDATE properties SET raised_amount = raised_amount + ${parsed.data.amount} WHERE id = ${parsed.data.propertyId}`
    ),
  ]);

  const [row] = await db
    .select({
      id: investmentsTable.id,
      investorId: investmentsTable.investorId,
      investorName: investorsTable.name,
      propertyId: investmentsTable.propertyId,
      propertyName: propertiesTable.name,
      amount: investmentsTable.amount,
      status: investmentsTable.status,
      notes: investmentsTable.notes,
      createdAt: investmentsTable.createdAt,
    })
    .from(investmentsTable)
    .leftJoin(investorsTable, eq(investmentsTable.investorId, investorsTable.id))
    .leftJoin(propertiesTable, eq(investmentsTable.propertyId, propertiesTable.id))
    .where(eq(investmentsTable.id, investment.id));

  res.status(201).json({
    ...row,
    amount: Number(row!.amount),
    createdAt: row!.createdAt.toISOString(),
  });
});

router.get("/investments/:id", async (req, res): Promise<void> => {
  const params = GetInvestmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({
      id: investmentsTable.id,
      investorId: investmentsTable.investorId,
      investorName: investorsTable.name,
      propertyId: investmentsTable.propertyId,
      propertyName: propertiesTable.name,
      amount: investmentsTable.amount,
      status: investmentsTable.status,
      notes: investmentsTable.notes,
      createdAt: investmentsTable.createdAt,
    })
    .from(investmentsTable)
    .leftJoin(investorsTable, eq(investmentsTable.investorId, investorsTable.id))
    .leftJoin(propertiesTable, eq(investmentsTable.propertyId, propertiesTable.id))
    .where(eq(investmentsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Investment not found" });
    return;
  }
  res.json({ ...row, amount: Number(row.amount), createdAt: row.createdAt.toISOString() });
});

router.patch("/investments/:id", async (req, res): Promise<void> => {
  const params = UpdateInvestmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateInvestmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updates: Record<string, unknown> = {};
  if (parsed.data.amount != null) updates.amount = String(parsed.data.amount);
  if (parsed.data.status != null) updates.status = parsed.data.status;
  if (parsed.data.notes != null) updates.notes = parsed.data.notes;

  const [investment] = await db
    .update(investmentsTable)
    .set(updates)
    .where(eq(investmentsTable.id, params.data.id))
    .returning();
  if (!investment) {
    res.status(404).json({ error: "Investment not found" });
    return;
  }

  const [row] = await db
    .select({
      id: investmentsTable.id,
      investorId: investmentsTable.investorId,
      investorName: investorsTable.name,
      propertyId: investmentsTable.propertyId,
      propertyName: propertiesTable.name,
      amount: investmentsTable.amount,
      status: investmentsTable.status,
      notes: investmentsTable.notes,
      createdAt: investmentsTable.createdAt,
    })
    .from(investmentsTable)
    .leftJoin(investorsTable, eq(investmentsTable.investorId, investorsTable.id))
    .leftJoin(propertiesTable, eq(investmentsTable.propertyId, propertiesTable.id))
    .where(eq(investmentsTable.id, investment.id));

  res.json({ ...row, amount: Number(row!.amount), createdAt: row!.createdAt.toISOString() });
});

export default router;
