import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, formatDateShort, getDaysBetween, getScoreLabel } from "@/lib/utils";
import { ACTIVITY_CATEGORIES, TRIP_STATUS_CONFIG } from "@/lib/constants";
import { calculateHealthScore } from "@/services/health-score.service";
import { MapPin, Calendar, Activity, Clock, Heart, Wallet, Plane } from "lucide-react";
import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ shareId: string }> }): Promise<Metadata> {
  const { shareId } = await params;
  const shared = await prisma.sharedTrip.findUnique({
    where: { shareSlug: shareId },
    include: { trip: true },
  });
  if (!shared) return { title: "Trip Not Found" };
  return {
    title: `${shared.trip.name} — Traveloop`,
    description: shared.trip.description || `View the itinerary for ${shared.trip.name}`,
  };
}

export default async function SharedTripPage({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;

  const shared = await prisma.sharedTrip.findUnique({
    where: { shareSlug: shareId, isActive: true },
    include: {
      trip: {
        include: {
          stops: { include: { city: true, tripActivities: { include: { activity: true }, orderBy: { order: "asc" } } }, orderBy: { order: "asc" } },
          budgetItems: true,
          packingItems: true,
          notes: true,
          user: { select: { name: true } },
        },
      },
    },
  });

  if (!shared) notFound();

  const trip = shared.trip;
  const duration = getDaysBetween(trip.startDate, trip.endDate);
  const totalSpent = trip.budgetItems.reduce((s, b) => s + b.amount, 0)
    + trip.stops.reduce((s, stop) => s + stop.tripActivities.reduce((as, ta) => as + ta.cost, 0), 0);
  const healthScore = calculateHealthScore(trip as any);
  const scoreStyle = getScoreLabel(healthScore.score);
  const statusConfig = TRIP_STATUS_CONFIG[trip.status] || TRIP_STATUS_CONFIG.PLANNING;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <Plane className="h-4 w-4 text-white -rotate-45" />
            </div>
            <span className="font-bold">Traveloop</span>
          </div>
          <Badge variant="secondary" className="text-xs">Shared Itinerary</Badge>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Trip Header */}
        {trip.coverImage && (
          <div className="h-56 md:h-72 rounded-2xl overflow-hidden mb-6 relative">
            <img src={trip.coverImage} alt={trip.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <h1 className="text-3xl font-bold mb-1">{trip.name}</h1>
              {trip.description && <p className="text-white/80 text-sm">{trip.description}</p>}
            </div>
          </div>
        )}

        {!trip.coverImage && (
          <div className="mb-6">
            <h1 className="text-3xl font-bold">{trip.name}</h1>
            {trip.description && <p className="text-muted-foreground mt-1">{trip.description}</p>}
          </div>
        )}

        {/* Meta Info */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <Badge><span className={`inline-block h-1.5 w-1.5 rounded-full mr-1.5 ${statusConfig.dot}`} />{statusConfig.label}</Badge>
          <Badge className={`${scoreStyle.bgColor} ${scoreStyle.color} border-0`}><Heart className="h-3 w-3 mr-1" />{healthScore.score} — {healthScore.label}</Badge>
          <span className="text-sm text-muted-foreground flex items-center gap-1"><Calendar className="h-3.5 w-3.5" />{formatDate(trip.startDate)} — {formatDate(trip.endDate)} ({duration} days)</span>
          <span className="text-sm text-muted-foreground">by {trip.user.name}</span>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{trip.stops.length}</p><p className="text-xs text-muted-foreground">Stops</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{trip.stops.reduce((s, st) => s + st.tripActivities.length, 0)}</p><p className="text-xs text-muted-foreground">Activities</p></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold">{formatCurrency(totalSpent)}</p><p className="text-xs text-muted-foreground">Estimated Cost</p></CardContent></Card>
        </div>

        {/* Itinerary */}
        <h2 className="text-xl font-semibold mb-4">Itinerary</h2>
        <div className="space-y-4 mb-8">
          {trip.stops.map((stop, index) => (
            <Card key={stop.id}>
              <CardHeader className="pb-3 bg-muted/30">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">{index + 1}</div>
                  <div>
                    <CardTitle className="text-base">{stop.city.name}, {stop.city.country}</CardTitle>
                    {stop.startDate && stop.endDate && <p className="text-xs text-muted-foreground">{formatDateShort(stop.startDate)} — {formatDateShort(stop.endDate)}</p>}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-3">
                {stop.tripActivities.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">No activities planned</p>
                ) : (
                  <div className="space-y-2">
                    {stop.tripActivities.map((ta) => {
                      const catConfig = ACTIVITY_CATEGORIES.find((c) => c.value === ta.activity.category);
                      return (
                        <div key={ta.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30">
                          <div className="flex items-center gap-3">
                            <div className="h-7 w-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${catConfig?.color}15`, color: catConfig?.color }}>
                              <Activity className="h-3.5 w-3.5" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{ta.activity.name}</p>
                              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                                <span>{catConfig?.label}</span>
                                {ta.activity.duration > 0 && <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />{ta.activity.duration}m</span>}
                              </div>
                            </div>
                          </div>
                          {ta.cost > 0 && <span className="text-xs font-medium">{formatCurrency(ta.cost)}</span>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card py-6">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Shared via <strong>Traveloop</strong> — Plan smarter trips</p>
        </div>
      </footer>
    </div>
  );
}
