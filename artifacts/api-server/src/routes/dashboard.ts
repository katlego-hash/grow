import { Router, type IRouter } from "express";
import { eq, sql, desc } from "drizzle-orm";
import { db, propertiesTable, investorsTable, investmentsTable, distributionsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res): Promise<void> => {
  const [propStats] = await db
    .select({
      totalProperties: sql<number>`count(*)::int`,
      activeDeals: sql<number>`count(*) filter (where status in ('fundraising','active'))::int`,
      totalRaised: sql<number>`coalesce(sum(raised_amount), 0)::float`,
    })
    .from(propertiesTable);

  const [invStats] = await db
    .select({
      totalInvestors: sql<number>`count(*)::int`,
    })
    .from(investorsTable);

  const [distStats] = await db
    .select({
      totalDistributed: sql<number>`coalesce(sum(amount) filter (where status = 'paid'), 0)::float`,
      pendingDistributions: sql<number>`coalesce(sum(amount) filter (where status in ('scheduled','processing')), 0)::float`,
    })
    .from(distributionsTable);

  res.json({
    totalProperties: propStats.totalProperties,
    totalInvestors: invStats.totalInvestors,
    totalRaised: Number(propStats.totalRaised),
    totalDistributed: Number(distStats.totalDistributed),
    activeDeals: propStats.activeDeals,
    pendingDistributions: Number(distStats.pendingDistributions),
  });
});

router.get("/dashboard/activity", async (_req, res): Promise<void> => {
  const investments = await db
    .select({
      id: investmentsTable.id,
      investorName: investorsTable.name,
      propertyName: propertiesTable.name,
      amount: investmentsTable.amount,
      status: investmentsTable.status,
      createdAt: investmentsTable.createdAt,
    })
    .from(investmentsTable)
    .leftJoin(investorsTable, eq(investmentsTable.investorId, investorsTable.id))
    .leftJoin(propertiesTable, eq(investmentsTable.propertyId, propertiesTable.id))
    .orderBy(desc(investmentsTable.createdAt))
    .limit(10);

  const distributions = await db
    .select({
      id: distributionsTable.id,
      investorName: investorsTable.name,
      propertyName: propertiesTable.name,
      amount: distributionsTable.amount,
      status: distributionsTable.status,
      createdAt: distributionsTable.createdAt,
    })
    .from(distributionsTable)
    .leftJoin(investorsTable, eq(distributionsTable.investorId, investorsTable.id))
    .leftJoin(propertiesTable, eq(distributionsTable.propertyId, propertiesTable.id))
    .orderBy(desc(distributionsTable.createdAt))
    .limit(10);

  const activity = [
    ...investments.map((i) => ({
      id: `inv-${i.id}`,
      type: "investment" as const,
      description: `${i.investorName ?? "Unknown"} invested in ${i.propertyName ?? "Unknown"}`,
      amount: Number(i.amount),
      investorName: i.investorName,
      propertyName: i.propertyName,
      status: i.status,
      createdAt: i.createdAt.toISOString(),
    })),
    ...distributions.map((d) => ({
      id: `dist-${d.id}`,
      type: "distribution" as const,
      description: `Return paid to ${d.investorName ?? "Unknown"} from ${d.propertyName ?? "Unknown"}`,
      amount: Number(d.amount),
      investorName: d.investorName,
      propertyName: d.propertyName,
      status: d.status,
      createdAt: d.createdAt.toISOString(),
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 15);

  res.json(activity);
});

router.get("/dashboard/property-breakdown", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      propertyId: propertiesTable.id,
      propertyName: propertiesTable.name,
      totalInvested: propertiesTable.raisedAmount,
      status: propertiesTable.status,
      investorCount: sql<number>`count(distinct ${investmentsTable.investorId})::int`,
      distributed: sql<number>`coalesce(sum(${distributionsTable.amount}) filter (where ${distributionsTable.status} = 'paid'), 0)::float`,
    })
    .from(propertiesTable)
    .leftJoin(investmentsTable, eq(investmentsTable.propertyId, propertiesTable.id))
    .leftJoin(distributionsTable, eq(distributionsTable.propertyId, propertiesTable.id))
    .groupBy(propertiesTable.id)
    .orderBy(propertiesTable.createdAt);

  res.json(
    rows.map((r) => ({
      propertyId: r.propertyId,
      propertyName: r.propertyName,
      totalInvested: Number(r.totalInvested),
      investorCount: r.investorCount,
      distributed: Number(r.distributed),
      status: r.status,
    }))
  );
});

export default router;
