import { useListProperties } from "@workspace/api-client-react";
import { formatZAR, formatDate } from "@/lib/format";
import { Link } from "wouter";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Building2, MapPin, Target, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Properties() {
  const { data: properties, isLoading } = useListProperties();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-500 hover:bg-green-500/30 border-green-500/50';
      case 'fundraising': return 'bg-primary/20 text-primary hover:bg-primary/30 border-primary/50';
      case 'completed': return 'bg-blue-500/20 text-blue-500 hover:bg-blue-500/30 border-blue-500/50';
      case 'closed': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Properties</h1>
          <p className="text-muted-foreground mt-2">Manage your private property syndicate deals.</p>
        </div>
        <Button asChild className="font-semibold tracking-wide">
          <Link href="/properties/new">New Deal</Link>
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-48 w-full rounded-none" />
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="pt-4 space-y-2">
                  <Skeleton className="h-2 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </CardContent>
            </Card>
          ))
        ) : properties?.length ? (
          properties.map((property) => {
            const progress = Math.min(100, Math.max(0, (property.raisedAmount / property.targetAmount) * 100));
            return (
              <Card key={property.id} className="overflow-hidden hover-elevate transition-all border-border bg-card group flex flex-col cursor-pointer" onClick={() => window.location.href = `/properties/${property.id}`}>
                <div className="relative h-48 bg-muted">
                  {property.imageUrl ? (
                    <img src={property.imageUrl} alt={property.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-secondary">
                      <Building2 className="w-12 h-12 text-muted-foreground/30" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <Badge variant="outline" className={`uppercase font-bold tracking-wider text-[10px] ${getStatusColor(property.status)}`}>
                      {property.status}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold truncate mb-1">{property.name}</h3>
                  <div className="flex items-center text-sm text-muted-foreground mb-6">
                    <MapPin className="w-3.5 h-3.5 mr-1" />
                    <span className="truncate">{property.location}</span>
                  </div>

                  <div className="space-y-4 mt-auto">
                    <div>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-muted-foreground">Raised</span>
                        <span className="font-medium">{formatZAR(property.raisedAmount)}</span>
                      </div>
                      <Progress value={progress} className="h-2 bg-secondary" />
                      <div className="flex justify-between text-xs mt-1.5 text-muted-foreground">
                        <span>{progress.toFixed(1)}%</span>
                        <span>Target: {formatZAR(property.targetAmount)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                      <div>
                        <div className="text-xs text-muted-foreground mb-1 flex items-center"><Target className="w-3 h-3 mr-1"/> Target IRR</div>
                        <div className="font-semibold">{property.expectedReturn}%</div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground mb-1 flex items-center"><TrendingUp className="w-3 h-3 mr-1"/> Actual IRR</div>
                        <div className="font-semibold">{property.actualReturn ? `${property.actualReturn}%` : '—'}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full py-12 text-center border border-dashed rounded-lg">
            <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No properties yet</h3>
            <p className="text-muted-foreground mb-6">Add your first property deal to get started.</p>
            <Button asChild variant="outline">
              <Link href="/properties/new">Create Deal</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
