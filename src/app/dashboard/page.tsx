import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatCurrency, formatDate, getDaysUntil, getDaysBetween } from "@/lib/utils";
import { TRIP_STATUS_CONFIG } from "@/lib/constants";
import {
  Plus, MapPin, Calendar, Wallet, ArrowRight, Plane, Map, CheckSquare,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true },
  });

  const trips = await prisma.trip.findMany({
    where: { userId: session.user.id },
    include: {
      stops: { include: { city: true } },
      budgetItems: true,
      _count: { select: { stops: true, packingItems: true, notes: true } },
    },
    orderBy: { startDate: "asc" },
  });

  const now = new Date();
  const upcomingTrips = trips.filter((t) => new Date(t.startDate) > now).slice(0, 3);
  const recentTrips = trips.filter((t) => new Date(t.endDate) <= now).slice(-3).reverse();
  const totalBudget = trips.reduce((sum, t) => sum + t.budget, 0);
  const totalSpent = trips.reduce((sum, t) => sum + t.budgetItems.reduce((s, b) => s + b.amount, 0), 0);
  const totalCities = new Set(trips.flatMap((t) => t.stops.map((s) => s.cityId))).size;

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {greeting}, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="text-muted-foreground mt-1">Here&apos;s an overview of your travel plans.</p>
        </div>
        <Link href="/dashboard/trips/new">
          <Button size="lg" className="gap-2 shadow-sm">
            <Plus className="h-4 w-4" /> Plan New Trip
          </Button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        <Card className="card-hover">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Plane className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{trips.length}</p>
                <p className="text-xs text-muted-foreground">Total Trips</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-hover">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-violet-100 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-violet-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalCities}</p>
                <p className="text-xs text-muted-foreground">Cities</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-hover">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                <Wallet className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatCurrency(totalBudget)}</p>
                <p className="text-xs text-muted-foreground">Total Budget</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-hover">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
                <CheckSquare className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatCurrency(totalSpent)}</p>
                <p className="text-xs text-muted-foreground">Total Spent</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Trips */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Upcoming Trips</h2>
          <Link href="/dashboard/trips" className="text-sm text-primary hover:underline flex items-center gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {upcomingTrips.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <Map className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
              <p className="text-muted-foreground mb-4">No upcoming trips planned yet.</p>
              <Link href="/dashboard/trips/new">
                <Button variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" /> Create Your First Trip
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {upcomingTrips.map((trip) => {
              const daysUntil = getDaysUntil(trip.startDate);
              const duration = getDaysBetween(trip.startDate, trip.endDate);
              const statusConfig = TRIP_STATUS_CONFIG[trip.status] || TRIP_STATUS_CONFIG.PLANNING;
              const spent = trip.budgetItems.reduce((s, b) => s + b.amount, 0);
              const budgetPercent = trip.budget > 0 ? Math.min(100, (spent / trip.budget) * 100) : 0;
              return (
                <Link key={trip.id} href={`/dashboard/trips/${trip.id}`}>
                  <Card className="card-hover overflow-hidden group cursor-pointer h-full">
                    {trip.coverImage && (
                      <div className="h-36 overflow-hidden">
                        <img src={trip.coverImage} alt={trip.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                    )}
                    <CardContent className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-base leading-tight">{trip.name}</h3>
                        <Badge variant={trip.status === "UPCOMING" ? "default" : "secondary"} className="shrink-0">
                          {statusConfig.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {formatDate(trip.startDate)}
                        </span>
                        <span>{duration} days</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {trip.stops.slice(0, 3).map((s) => s.city.name).join(" → ")}
                        {trip.stops.length > 3 && ` +${trip.stops.length - 3}`}
                      </div>
                      {trip.budget > 0 && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">{formatCurrency(spent)} / {formatCurrency(trip.budget)}</span>
                            <span className={budgetPercent > 100 ? "text-destructive font-medium" : "text-muted-foreground"}>
                              {Math.round(budgetPercent)}%
                            </span>
                          </div>
                          <Progress value={budgetPercent} indicatorClassName={budgetPercent > 100 ? "bg-destructive" : budgetPercent > 80 ? "bg-amber-500" : ""} />
                        </div>
                      )}
                      {daysUntil > 0 && (
                        <p className="text-xs font-medium text-primary">{daysUntil} days away</p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Trips */}
      {recentTrips.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">Recent Trips</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {recentTrips.map((trip) => {
              const statusConfig = TRIP_STATUS_CONFIG[trip.status] || TRIP_STATUS_CONFIG.COMPLETED;
              return (
                <Link key={trip.id} href={`/dashboard/trips/${trip.id}`}>
                  <Card className="card-hover cursor-pointer">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <h3 className="font-semibold">{trip.name}</h3>
                        <Badge variant="secondary">{statusConfig.label}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {formatDate(trip.startDate)} — {formatDate(trip.endDate)}
                      </p>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {trip.stops.map((s) => s.city.name).join(", ") || "No stops"}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
