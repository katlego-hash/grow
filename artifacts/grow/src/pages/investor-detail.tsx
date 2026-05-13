import { useParams, Link } from "wouter";
import {
  useGetInvestor,
  useListInvestments,
  useListDistributions,
  getGetInvestorQueryKey,
  getListInvestmentsQueryKey,
  getListDistributionsQueryKey,
} from "@workspace/api-client-react";
import { formatZAR, formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from "@/components/ui/table";
import { Users, Mail, Phone, ArrowLeft, Building2, CreditCard, TrendingUp } from "lucide-react";

export default function InvestorDetail() {
  const { id } = useParams<{ id: string }>();
  const investorId = Number(id);

  const { data: investor, isLoading } = useGetInvestor(investorId, {
    query: { enabled: !!investorId, queryKey: getGetInvestorQueryKey(investorId) },
  });

  const { data: investments } = useListInvestments(
    { investorId },
    { query: { enabled: !!investorId, queryKey: getListInvestmentsQueryKey({ investorId }) } }
  );

  const { data: distributions } = useListDistributions(
    { investorId },
    { query: { enabled: !!investorId, queryKey: getListDistributionsQueryKey({ investorId }) } }
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500/20 text-green-500 border-green-500/50";
      case "pending": return "bg-primary/20 text-primary border-primary/50";
      case "inactive": return "bg-muted text-muted-foreground border-border";
      default: return "bg-secondary text-secondary-foreground";
    }
  };

  const getDistStatusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-green-500/20 text-green-500 border-green-500/50";
      case "processing": return "bg-primary/20 text-primary border-primary/50";
      case "scheduled": return "bg-blue-500/20 text-blue-500 border-blue-500/50";
      case "failed": return "bg-red-500/20 text-red-500 border-red-500/50";
      default: return "bg-secondary text-secondary-foreground";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-in fade-in duration-500">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full rounded-lg" />
        <Skeleton className="h-64 w-full rounded-lg" />
      </div>
    );
  }

  if (!investor) {
    return (
      <div className="py-24 text-center">
        <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Investor not found</h2>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/investors"><ArrowLeft className="w-4 h-4 mr-2" />Back to Investors</Link>
        </Button>
      </div>
    );
  }

  const totalReceived = distributions?.filter(d => d.status === "paid").reduce((s, d) => s + d.amount, 0) ?? 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/investors"><ArrowLeft className="w-4 h-4 mr-1" />Investors</Link>
        </Button>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight">{investor.name}</h1>
            <Badge variant="outline" className={`uppercase font-bold tracking-wider text-[10px] ${getStatusColor(investor.status)}`}>
              {investor.status}
            </Badge>
          </div>
          <div className="flex items-center gap-4 text-muted-foreground text-sm">
            <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />{investor.email}</span>
            {investor.phone && <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{investor.phone}</span>}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Invested", value: formatZAR(investor.totalInvested), icon: TrendingUp },
          { label: "Total Received", value: formatZAR(totalReceived), icon: CreditCard },
          { label: "Active Deals", value: String(investments?.filter(i => i.status === "active").length ?? 0), icon: Building2 },
          { label: "Distributions", value: String(distributions?.length ?? 0), icon: Users },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="border-border bg-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-muted-foreground text-xs mb-2">
                <Icon className="w-3.5 h-3.5" />
                {label}
              </div>
              <div className="text-xl font-bold tabular-nums">{value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Contact & KYC */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-0 px-6 pt-5">
          <h2 className="text-lg font-semibold">Details</h2>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-2 md:grid-cols-3 gap-6">
          <div>
            <div className="text-xs text-muted-foreground mb-1">ID Number</div>
            <div className="font-medium">{investor.idNumber ?? "—"}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Bank Account</div>
            <div className="font-medium">{investor.bankAccount ?? "—"}</div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground mb-1">Member Since</div>
            <div className="font-medium">{formatDate(investor.createdAt)}</div>
          </div>
        </CardContent>
      </Card>

      {/* Investments */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-0 px-6 pt-5">
          <h2 className="text-lg font-semibold">Investments</h2>
        </CardHeader>
        <CardContent className="p-0 mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Property</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="text-right pr-6">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {investments?.length ? investments.map((inv) => (
                <TableRow key={inv.id} className="cursor-pointer hover:bg-muted/50" onClick={() => window.location.href = `/properties/${inv.propertyId}`}>
                  <TableCell className="pl-6 font-medium">{inv.propertyName ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="uppercase text-[10px] font-bold tracking-wider">
                      {inv.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-bold tabular-nums">{formatZAR(inv.amount)}</TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm pr-6">{formatDate(inv.createdAt)}</TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">No investments yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Distributions */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-0 px-6 pt-5">
          <h2 className="text-lg font-semibold">Distributions Received</h2>
        </CardHeader>
        <CardContent className="p-0 mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Property</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Scheduled</TableHead>
                <TableHead className="text-right pr-6">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {distributions?.length ? distributions.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="pl-6 font-medium">{d.propertyName ?? "—"}</TableCell>
                  <TableCell className="capitalize text-muted-foreground">{d.type}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`uppercase text-[10px] font-bold tracking-wider ${getDistStatusColor(d.status)}`}>
                      {d.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground text-sm">{formatDate(d.scheduledDate)}</TableCell>
                  <TableCell className="text-right font-bold tabular-nums pr-6">{formatZAR(d.amount)}</TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No distributions yet.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
