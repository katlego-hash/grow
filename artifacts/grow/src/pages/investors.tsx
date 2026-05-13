import { useListInvestors } from "@workspace/api-client-react";
import { formatZAR, formatDate } from "@/lib/format";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Mail, Phone, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody as Body,
  TableCell as Cell,
  TableHead as Head,
  TableHeader as Header,
  TableHead as HeaderCell,
  TableRow as Row,
} from "@/components/ui/table";

export default function Investors() {
  const { data: investors, isLoading } = useListInvestors();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-500 border-green-500/50';
      case 'pending': return 'bg-primary/20 text-primary border-primary/50';
      case 'inactive': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Investors</h1>
          <p className="text-muted-foreground mt-2">Manage syndicate members and their portfolios.</p>
        </div>
        <Button asChild className="font-semibold tracking-wide">
          <Link href="/investors/new">Add Investor</Link>
        </Button>
      </div>

      <Card className="border-border bg-card">
        <CardContent className="p-0">
          <Table>
            <Header>
              <Row>
                <HeaderCell>Investor</HeaderCell>
                <HeaderCell>Contact</HeaderCell>
                <HeaderCell>Status</HeaderCell>
                <HeaderCell className="text-right">Total Invested</HeaderCell>
                <HeaderCell className="text-right">Joined</HeaderCell>
              </Row>
            </Header>
            <Body>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Row key={i}>
                    <Cell><Skeleton className="h-5 w-32" /></Cell>
                    <Cell><Skeleton className="h-5 w-48" /></Cell>
                    <Cell><Skeleton className="h-5 w-20" /></Cell>
                    <Cell className="text-right"><Skeleton className="h-5 w-24 ml-auto" /></Cell>
                    <Cell className="text-right"><Skeleton className="h-5 w-24 ml-auto" /></Cell>
                  </Row>
                ))
              ) : investors?.length ? (
                investors.map((investor) => (
                  <Row key={investor.id} className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => window.location.href = `/investors/${investor.id}`}>
                    <Cell>
                      <div className="font-medium text-foreground">{investor.name}</div>
                      <div className="text-xs text-muted-foreground mt-1 flex items-center"><Building className="w-3 h-3 mr-1"/> ID: {investor.idNumber || '—'}</div>
                    </Cell>
                    <Cell>
                      <div className="text-sm flex items-center mb-1"><Mail className="w-3 h-3 mr-2 text-muted-foreground"/> {investor.email}</div>
                      {investor.phone && <div className="text-sm flex items-center text-muted-foreground"><Phone className="w-3 h-3 mr-2"/> {investor.phone}</div>}
                    </Cell>
                    <Cell>
                      <Badge variant="outline" className={`uppercase font-bold tracking-wider text-[10px] ${getStatusColor(investor.status)}`}>
                        {investor.status}
                      </Badge>
                    </Cell>
                    <Cell className="text-right font-bold tabular-nums">
                      {formatZAR(investor.totalInvested)}
                    </Cell>
                    <Cell className="text-right text-muted-foreground text-sm">
                      {formatDate(investor.createdAt)}
                    </Cell>
                  </Row>
                ))
              ) : (
                <Row>
                  <Cell colSpan={5} className="py-12 text-center text-muted-foreground">
                    <Users className="w-12 h-12 mx-auto text-muted mb-4" />
                    <p>No investors found.</p>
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
