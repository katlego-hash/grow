import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, distributionsTable, investorsTable, propertiesTable } from "@workspace/db";
import {
  CreateDistributionBody,
  UpdateDistributionBody,
  UpdateDistributionParams,
  GetDistributionParams,
  ListDistributionsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const withJoins = () =>
  db
    .select({
      id: distributionsTable.id,
      investorId: distributionsTable.investorId,
      investorName: investorsTable.name,
      propertyId: distributionsTable.propertyId,
      propertyName: propertiesTable.name,
      amount: distributionsTable.amount,
      type: distributionsTable.type,
      status: distributionsTable.status,
      scheduledDate: distributionsTable.scheduledDate,
      paidDate: distributionsTable.paidDate,
      notes: distributionsTable.notes,
      createdAt: distributionsTable.createdAt,
    })
    .from(distributionsTable)
    .leftJoin(investorsTable, eq(distributionsTable.investorId, investorsTable.id))
    .leftJoin(propertiesTable, eq(distributionsTable.propertyId, propertiesTable.id));

const formatRow = (r: Awaited<ReturnType<typeof withJoins>>[number]) => ({
  ...r,
  amount: Number(r.amount),
  createdAt: r.createdAt.toISOString(),
});

router.get("/distributions", async (req, res): Promise<void> => {
  const queryParams = ListDistributionsQueryParams.safeParse(req.query);
  if (!queryParams.success) {
    res.status(400).json({ error: queryParams.error.message });
    return;
  }

  let rows = await withJoins().orderBy(distributionsTable.createdAt);

  if (queryParams.data.propertyId != null) {
    rows = rows.filter((r) => r.propertyId === queryParams.data.propertyId);
  }
  if (queryParams.data.investorId != null) {
    rows = rows.filter((r) => r.investorId === queryParams.data.investorId);
  }

  res.json(rows.map(formatRow));
});

router.post("/distributions", async (req, res): Promise<void> => {
  const parsed = CreateDistributionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [dist] = await db
    .insert(distributionsTable)
    .values({
      investorId: parsed.data.investorId,
      propertyId: parsed.data.propertyId,
      amount: String(parsed.data.amount),
      type: parsed.data.type,
      scheduledDate: parsed.data.scheduledDate ?? null,
      notes: parsed.data.notes ?? null,
    })
    .returning();

  const rows = await withJoins().where(eq(distributionsTable.id, dist.id));
  res.status(201).json(formatRow(rows[0]));
});

router.get("/distributions/:id", async (req, res): Promise<void> => {
  const params = GetDistributionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = await withJoins().where(eq(distributionsTable.id, params.data.id));
  if (!rows[0]) {
    res.status(404).json({ error: "Distribution not found" });
    return;
  }
  res.json(formatRow(rows[0]));
});

router.patch("/distributions/:id", async (req, res): Promise<void> => {
  const params = UpdateDistributionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateDistributionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.amount != null) updates.amount = String(parsed.data.amount);
  if (parsed.data.status != null) updates.status = parsed.data.status;
  if (parsed.data.scheduledDate != null) updates.scheduledDate = parsed.data.scheduledDate;
  if (parsed.data.paidDate != null) updates.paidDate = parsed.data.paidDate;
  if (parsed.data.notes != null) updates.notes = parsed.data.notes;

  const [dist] = await db
    .update(distributionsTable)
    .set(updates)
    .where(eq(distributionsTable.id, params.data.id))
    .returning();
  if (!dist) {
    res.status(404).json({ error: "Distribution not found" });
    return;
  }

  const rows = await withJoins().where(eq(distributionsTable.id, dist.id));
  res.json(formatRow(rows[0]));
});

export default router;
