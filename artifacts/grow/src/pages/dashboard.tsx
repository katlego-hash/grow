import { useGetDashboardSummary, useGetRecentActivity, useGetPropertyBreakdown } from "@workspace/api-client-react";
import { formatZAR, formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Users, ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function Dashboard() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: activity, isLoading: isLoadingActivity } = useGetRecentActivity();
  const { data: breakdown, isLoading: isLoadingBreakdown } = useGetPropertyBreakdown();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Platform summary and recent activity.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card border-border hover-elevate transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Raised</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoadingSummary ? <Skeleton className="h-8 w-24" /> : formatZAR(summary?.totalRaised)}</div>
            <p className="text-xs text-muted-foreground mt-1">Across all properties</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border hover-elevate transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Distributed</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoadingSummary ? <Skeleton className="h-8 w-24" /> : formatZAR(summary?.totalDistributed)}</div>
            <p className="text-xs text-muted-foreground mt-1">{summary?.pendingDistributions} pending</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border hover-elevate transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Deals</CardTitle>
            <Building2 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoadingSummary ? <Skeleton className="h-8 w-12" /> : summary?.activeDeals}</div>
            <p className="text-xs text-muted-foreground mt-1">Out of {summary?.totalProperties} total</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-border hover-elevate transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Investors</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{isLoadingSummary ? <Skeleton className="h-8 w-12" /> : summary?.totalInvestors}</div>
            <p className="text-xs text-muted-foreground mt-1">Registered members</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4 bg-card border-border">
          <CardHeader>
            <CardTitle>Property Breakdown</CardTitle>
            <CardDescription>Total invested vs distributed per property</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingBreakdown ? (
              <div className="h-[300px] flex items-center justify-center"><Skeleton className="h-full w-full" /></div>
            ) : breakdown && breakdown.length > 0 ? (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={breakdown} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="propertyName" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12} 
                      tickLine={false} 
                      axisLine={false} 
                      tickFormatter={(value) => `R${(value / 1000000).toFixed(1)}M`} 
                    />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--muted)/0.5)' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }}
                      formatter={(value: number) => formatZAR(value)}
                    />
                    <Bar dataKey="totalInvested" name="Invested" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="distributed" name="Distributed" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex flex-col items-center justify-center text-muted-foreground border border-dashed rounded-md">
                <Building2 className="w-12 h-12 mb-4 text-muted" />
                <p>No property data available.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-3 bg-card border-border flex flex-col">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest investments and distributions</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            {isLoadingActivity ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : activity && activity.length > 0 ? (
              <div className="space-y-6">
                {activity.map((item) => (
                  <div key={item.id} className="flex items-start gap-4">
                    <div className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${item.type === 'investment' ? 'bg-primary/20 text-primary' : 'bg-secondary text-secondary-foreground'}`}>
                      {item.type === 'investment' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {item.description}
                      </p>
                      <div className="flex items-center text-xs text-muted-foreground gap-2">
                        <span>{formatDate(item.createdAt)}</span>
                        {item.propertyName && (
                          <>
                            <span>•</span>
                            <span className="font-medium text-foreground">{item.propertyName}</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="font-medium text-sm">
                      {item.type === 'investment' ? '+' : '-'}{formatZAR(item.amount)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
               <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-8 text-center border border-dashed rounded-md">
                <Activity className="w-12 h-12 mb-4 text-muted" />
                <p>No activity recorded yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
