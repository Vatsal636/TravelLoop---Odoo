import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency, formatDate, getDaysBetween } from "@/lib/utils";
import { TRIP_STATUS_CONFIG } from "@/lib/constants";
import { Plus, MapPin, Calendar, Map } from "lucide-react";

export default async function TripsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const trips = await prisma.trip.findMany({
    where: { userId: session.user.id },
    include: {
      stops: { include: { city: true } },
      budgetItems: true,
      _count: { select: { stops: true, packingItems: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="My Trips"
        description={`${trips.length} trip${trips.length !== 1 ? "s" : ""} planned`}
        action={
          <Link href="/dashboard/trips/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> New Trip
            </Button>
          </Link>
        }
      />

      {trips.length === 0 ? (
        <EmptyState
          icon={<Map className="h-8 w-8" />}
          title="No trips yet"
          description="Create your first trip and start building your dream itinerary."
          action={
            <Link href="/dashboard/trips/new">
              <Button className="gap-2">
                <Plus className="h-4 w-4" /> Create Your First Trip
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-children">
          {trips.map((trip) => {
            const duration = getDaysBetween(trip.startDate, trip.endDate);
            const statusConfig = TRIP_STATUS_CONFIG[trip.status] || TRIP_STATUS_CONFIG.PLANNING;
            const spent = trip.budgetItems.reduce((s, b) => s + b.amount, 0);
            const budgetPercent = trip.budget > 0 ? Math.min(100, (spent / trip.budget) * 100) : 0;

            return (
              <Link key={trip.id} href={`/dashboard/trips/${trip.id}`}>
                <Card className="card-hover overflow-hidden group cursor-pointer h-full flex flex-col">
                  <div className="h-40 overflow-hidden bg-muted">
                    {trip.coverImage ? (
                      <img src={trip.coverImage} alt={trip.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
                        <Map className="h-12 w-12 text-primary/30" />
                      </div>
                    )}
                  </div>
                  <CardContent className="p-5 flex-1 flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-base leading-tight line-clamp-1">{trip.name}</h3>
                      <Badge variant={trip.status === "UPCOMING" ? "default" : trip.status === "ONGOING" ? "success" : "secondary"} className="shrink-0 text-[10px]">
                        <span className={`inline-block h-1.5 w-1.5 rounded-full mr-1.5 ${statusConfig.dot}`} />
                        {statusConfig.label}
                      </Badge>
                    </div>
                    {trip.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">{trip.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> {formatDate(trip.startDate)}
                      </span>
                      <span>{duration} days</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {trip._count.stops} stops
                      </span>
                    </div>
                    {trip.stops.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        {trip.stops.map((s) => s.city.name).join(" → ")}
                      </p>
                    )}
                    <div className="mt-auto pt-2">
                      {trip.budget > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span>{formatCurrency(spent)} spent</span>
                            <span className="text-muted-foreground">of {formatCurrency(trip.budget)}</span>
                          </div>
                          <Progress value={budgetPercent} indicatorClassName={budgetPercent > 100 ? "bg-destructive" : budgetPercent > 80 ? "bg-amber-500" : ""} />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
