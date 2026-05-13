import { useListInvestments } from "@workspace/api-client-react";
import { formatZAR, formatDate } from "@/lib/format";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Landmark, ArrowUpRight } from "lucide-react";
import {
  Table,
  TableBody as Body,
  TableCell as Cell,
  TableHead as Head,
  TableHeader as Header,
  TableHead as HeaderCell,
  TableRow as Row,
} from "@/components/ui/table";

export default function Investments() {
  const { data: investments, isLoading } = useListInvestments();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-500 border-green-500/50';
      case 'pending': return 'bg-primary/20 text-primary border-primary/50';
      case 'confirmed': return 'bg-blue-500/20 text-blue-500 border-blue-500/50';
      case 'returned': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Investments Ledger</h1>
          <p className="text-muted-foreground mt-2">All incoming capital across all properties.</p>
        </div>
      </div>

      <Card className="border-border bg-card">
        <CardContent className="p-0">
          <Table>
            <Header>
              <Row>
                <HeaderCell>Date</HeaderCell>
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
                    <Cell><Skeleton className="h-5 w-32" /></Cell>
                    <Cell><Skeleton className="h-5 w-48" /></Cell>
                    <Cell><Skeleton className="h-5 w-20" /></Cell>
                    <Cell className="text-right"><Skeleton className="h-5 w-24 ml-auto" /></Cell>
                  </Row>
                ))
              ) : investments?.length ? (
                investments.map((inv) => (
                  <Row key={inv.id}>
                    <Cell className="text-muted-foreground text-sm">
                      {formatDate(inv.createdAt)}
                    </Cell>
                    <Cell>
                      <Link href={`/investors/${inv.investorId}`} className="font-medium hover:text-primary transition-colors hover:underline">
                        {inv.investorName}
                      </Link>
                    </Cell>
                    <Cell>
                      <Link href={`/properties/${inv.propertyId}`} className="text-muted-foreground hover:text-primary transition-colors hover:underline">
                        {inv.propertyName}
                      </Link>
                    </Cell>
                    <Cell>
                      <Badge variant="outline" className={`uppercase font-bold tracking-wider text-[10px] ${getStatusColor(inv.status)}`}>
                        {inv.status}
                      </Badge>
                    </Cell>
                    <Cell className="text-right font-bold tabular-nums text-foreground flex justify-end items-center gap-1">
                      <ArrowUpRight className="w-3 h-3 text-primary" />
                      {formatZAR(inv.amount)}
                    </Cell>
                  </Row>
                ))
              ) : (
                <Row>
                  <Cell colSpan={5} className="py-12 text-center text-muted-foreground">
                    <Landmark className="w-12 h-12 mx-auto text-muted mb-4" />
                    <p>No investments recorded.</p>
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
