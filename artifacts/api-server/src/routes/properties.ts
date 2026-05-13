import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, propertiesTable } from "@workspace/db";
import {
  CreatePropertyBody,
  UpdatePropertyBody,
  UpdatePropertyParams,
  GetPropertyParams,
  DeletePropertyParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/properties", async (req, res): Promise<void> => {
  const properties = await db
    .select()
    .from(propertiesTable)
    .orderBy(propertiesTable.createdAt);
  res.json(
    properties.map((p) => ({
      ...p,
      targetAmount: Number(p.targetAmount),
      raisedAmount: Number(p.raisedAmount),
      expectedReturn: Number(p.expectedReturn),
      actualReturn: p.actualReturn != null ? Number(p.actualReturn) : null,
      createdAt: p.createdAt.toISOString(),
    }))
  );
});

router.post("/properties", async (req, res): Promise<void> => {
  const parsed = CreatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [prop] = await db
    .insert(propertiesTable)
    .values({
      name: parsed.data.name,
      location: parsed.data.location,
      description: parsed.data.description ?? null,
      imageUrl: parsed.data.imageUrl ?? null,
      targetAmount: String(parsed.data.targetAmount),
      expectedReturn: String(parsed.data.expectedReturn),
      startDate: parsed.data.startDate ?? null,
      endDate: parsed.data.endDate ?? null,
    })
    .returning();
  res.status(201).json({
    ...prop,
    targetAmount: Number(prop.targetAmount),
    raisedAmount: Number(prop.raisedAmount),
    expectedReturn: Number(prop.expectedReturn),
    actualReturn: prop.actualReturn != null ? Number(prop.actualReturn) : null,
    createdAt: prop.createdAt.toISOString(),
  });
});

router.get("/properties/:id", async (req, res): Promise<void> => {
  const params = GetPropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [prop] = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.id, params.data.id));
  if (!prop) {
    res.status(404).json({ error: "Property not found" });
    return;
  }
  res.json({
    ...prop,
    targetAmount: Number(prop.targetAmount),
    raisedAmount: Number(prop.raisedAmount),
    expectedReturn: Number(prop.expectedReturn),
    actualReturn: prop.actualReturn != null ? Number(prop.actualReturn) : null,
    createdAt: prop.createdAt.toISOString(),
  });
});

router.patch("/properties/:id", async (req, res): Promise<void> => {
  const params = UpdatePropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updates: Record<string, unknown> = {};
  if (parsed.data.name != null) updates.name = parsed.data.name;
  if (parsed.data.location != null) updates.location = parsed.data.location;
  if (parsed.data.description != null) updates.description = parsed.data.description;
  if (parsed.data.imageUrl != null) updates.imageUrl = parsed.data.imageUrl;
  if (parsed.data.targetAmount != null) updates.targetAmount = String(parsed.data.targetAmount);
  if (parsed.data.raisedAmount != null) updates.raisedAmount = String(parsed.data.raisedAmount);
  if (parsed.data.status != null) updates.status = parsed.data.status;
  if (parsed.data.expectedReturn != null) updates.expectedReturn = String(parsed.data.expectedReturn);
  if (parsed.data.actualReturn != null) updates.actualReturn = String(parsed.data.actualReturn);
  if (parsed.data.startDate != null) updates.startDate = parsed.data.startDate;
  if (parsed.data.endDate != null) updates.endDate = parsed.data.endDate;

  const [prop] = await db
    .update(propertiesTable)
    .set(updates)
    .where(eq(propertiesTable.id, params.data.id))
    .returning();
  if (!prop) {
    res.status(404).json({ error: "Property not found" });
    return;
  }
  res.json({
    ...prop,
    targetAmount: Number(prop.targetAmount),
    raisedAmount: Number(prop.raisedAmount),
    expectedReturn: Number(prop.expectedReturn),
    actualReturn: prop.actualReturn != null ? Number(prop.actualReturn) : null,
    createdAt: prop.createdAt.toISOString(),
  });
});

router.delete("/properties/:id", async (req, res): Promise<void> => {
  const params = DeletePropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [prop] = await db
    .delete(propertiesTable)
    .where(eq(propertiesTable.id, params.data.id))
    .returning();
  if (!prop) {
    res.status(404).json({ error: "Property not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
