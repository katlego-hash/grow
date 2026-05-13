import { useParams, Link } from "wouter";
import {
  useGetProperty,
  useListInvestments,
  useListDistributions,
  getGetPropertyQueryKey,
  getListInvestmentsQueryKey,
  getListDistributionsQueryKey,
} from "@workspace/api-client-react";
import { formatZAR, formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Table, TableHeader, TableBody, TableHead, TableRow, TableCell,
} from "@/components/ui/table";
import {
  Building2, MapPin, TrendingUp, Target, Users, ArrowLeft, Calendar,
} from "lucide-react";

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const propertyId = Number(id);

  const { data: property, isLoading } = useGetProperty(propertyId, {
    query: { enabled: !!propertyId, queryKey: getGetPropertyQueryKey(propertyId) },
  });

  const { data: investments } = useListInvestments(
    { propertyId },
    { query: { enabled: !!propertyId, queryKey: getListInvestmentsQueryKey({ propertyId }) } }
  );

  const { data: distributions } = useListDistributions(
    { propertyId },
    { query: { enabled: !!propertyId, queryKey: getListDistributionsQueryKey({ propertyId }) } }
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500/20 text-green-500 border-green-500/50";
      case "fundraising": return "bg-primary/20 text-primary border-primary/50";
      case "completed": return "bg-blue-500/20 text-blue-500 border-blue-500/50";
      case "closed": return "bg-muted text-muted-foreground border-border";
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
        <Skeleton className="h-64 w-full rounded-lg" />
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="py-24 text-center">
        <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <h2 className="text-xl font-semibold mb-2">Property not found</h2>
        <Button asChild variant="outline" className="mt-4">
          <Link href="/properties"><ArrowLeft className="w-4 h-4 mr-2" />Back to Properties</Link>
        </Button>
      </div>
    );
  }

  const progress = Math.min(100, Math.max(0, (property.raisedAmount / property.targetAmount) * 100));
  const totalDistributed = distributions?.filter(d => d.status === "paid").reduce((s, d) => s + d.amount, 0) ?? 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link href="/properties"><ArrowLeft className="w-4 h-4 mr-1" />Properties</Link>
        </Button>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight">{property.name}</h1>
            <Badge variant="outline" className={`uppercase font-bold tracking-wider text-[10px] ${getStatusColor(property.status)}`}>
              {property.status}
            </Badge>
          </div>
          <div className="flex items-center text-muted-foreground">
            <MapPin className="w-4 h-4 mr-1.5" />
            <span>{property.location}</span>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Target Capital", value: formatZAR(property.targetAmount), icon: Target },
          { label: "Raised", value: formatZAR(property.raisedAmount), icon: TrendingUp },
          { label: "Investors", value: String(investments?.length ?? 0), icon: Users },
          { label: "Distributed", value: formatZAR(totalDistributed), icon: Calendar },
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

      {/* Progress + details */}
      <Card className="border-border bg-card">
        <CardContent className="p-6 space-y-6">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Capital Raised</span>
              <span className="font-semibold">{progress.toFixed(1)}%</span>
            </div>
            <Progress value={progress} className="h-2.5 bg-secondary" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-2">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Target IRR</div>
              <div className="font-bold text-lg">{property.expectedReturn}%</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Actual IRR</div>
              <div className="font-bold text-lg">{property.actualReturn ? `${property.actualReturn}%` : "—"}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Start Date</div>
              <div className="font-medium">{formatDate(property.startDate)}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">End Date</div>
              <div className="font-medium">{formatDate(property.endDate)}</div>
            </div>
          </div>

          {property.description && (
            <p className="text-sm text-muted-foreground pt-2 border-t border-border">{property.description}</p>
          )}
        </CardContent>
      </Card>

      {/* Investors in this deal */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-0 px-6 pt-5">
          <h2 className="text-lg font-semibold">Investors in this Deal</h2>
        </CardHeader>
        <CardContent className="p-0 mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Investor</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Amount</TableHead>
                <TableHead className="text-right pr-6">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {investments?.length ? investments.map((inv) => (
                <TableRow key={inv.id} className="cursor-pointer hover:bg-muted/50" onClick={() => window.location.href = `/investors/${inv.investorId}`}>
                  <TableCell className="pl-6 font-medium">{inv.investorName ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="uppercase text-[10px] font-bold tracking-wider">
                      {inv.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-bold tabular-nums pr-6">{formatZAR(inv.amount)}</TableCell>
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
          <h2 className="text-lg font-semibold">Return Distributions</h2>
        </CardHeader>
        <CardContent className="p-0 mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Investor</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Scheduled</TableHead>
                <TableHead className="text-right pr-6">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {distributions?.length ? distributions.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="pl-6 font-medium">{d.investorName ?? "—"}</TableCell>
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
