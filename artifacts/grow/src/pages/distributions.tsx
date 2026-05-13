import { useListDistributions } from "@workspace/api-client-react";
import { formatZAR, formatDate } from "@/lib/format";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Receipt, ArrowDownRight } from "lucide-react";
import {
  Table,
  TableBody as Body,
  TableCell as Cell,
  TableHead as Head,
  TableHeader as Header,
  TableHead as HeaderCell,
  TableRow as Row,
} from "@/components/ui/table";

export default function Distributions() {
  const { data: distributions, isLoading } = useListDistributions();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-500/20 text-green-500 border-green-500/50';
      case 'scheduled': return 'bg-primary/20 text-primary border-primary/50';
      case 'processing': return 'bg-blue-500/20 text-blue-500 border-blue-500/50';
      case 'failed': return 'bg-destructive/20 text-destructive border-destructive/50';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'dividend': return 'border-blue-500/30 text-blue-500 bg-blue-500/10';
      case 'return': return 'border-orange-500/30 text-orange-500 bg-orange-500/10';
      case 'capital': return 'border-purple-500/30 text-purple-500 bg-purple-500/10';
      default: return 'border-border';
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Distributions Ledger</h1>
          <p className="text-muted-foreground mt-2">All payouts to investors across all properties.</p>
        </div>
      </div>

      <Card className="border-border bg-card">
        <CardContent className="p-0">
          <Table>
            <Header>
              <Row>
                <HeaderCell>Date</HeaderCell>
                <HeaderCell>Type</HeaderCell>
                <HeaderCell>Investor</HeaderCell>
                <HeaderCell>Property Deal</HeaderCell>
                <HeaderCell>Status</HeaderCell>
                <HeaderCell className="text-right">Amount</HeaderCell>
              </Row>
            </Header>
            <Body>
              {isLoading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <Row key={i}>
                    <Cell><Skeleton className="h-5 w-24" /></Cell>
                    <Cell><Skeleton className="h-5 w-20" /></Cell>
                    <Cell><Skeleton className="h-5 w-32" /></Cell>
                    <Cell><Skeleton className="h-5 w-48" /></Cell>
                    <Cell><Skeleton className="h-5 w-20" /></Cell>
                    <Cell className="text-right"><Skeleton className="h-5 w-24 ml-auto" /></Cell>
                  </Row>
                ))
              ) : distributions?.length ? (
                distributions.map((dist) => (
                  <Row key={dist.id}>
                    <Cell className="text-muted-foreground text-sm">
                      {formatDate(dist.scheduledDate || dist.createdAt)}
                    </Cell>
                    <Cell>
                      <Badge variant="outline" className={`uppercase font-bold tracking-wider text-[10px] ${getTypeColor(dist.type)}`}>
                        {dist.type}
                      </Badge>
                    </Cell>
                    <Cell>
                      <Link href={`/investors/${dist.investorId}`} className="font-medium hover:text-primary transition-colors hover:underline">
                        {dist.investorName}
                      </Link>
                    </Cell>
                    <Cell>
                      <Link href={`/properties/${dist.propertyId}`} className="text-muted-foreground hover:text-primary transition-colors hover:underline">
                        {dist.propertyName}
                      </Link>
                    </Cell>
                    <Cell>
                      <Badge variant="outline" className={`uppercase font-bold tracking-wider text-[10px] ${getStatusColor(dist.status)}`}>
                        {dist.status}
                      </Badge>
                    </Cell>
                    <Cell className="text-right font-bold tabular-nums text-foreground flex justify-end items-center gap-1">
                      <ArrowDownRight className="w-3 h-3 text-secondary-foreground" />
                      {formatZAR(dist.amount)}
                    </Cell>
                  </Row>
                ))
              ) : (
                <Row>
                  <Cell colSpan={6} className="py-12 text-center text-muted-foreground">
                    <Receipt className="w-12 h-12 mx-auto text-muted mb-4" />
                    <p>No distributions recorded.</p>
                  </Cell>
                </Row>
              )}
            </Body>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
