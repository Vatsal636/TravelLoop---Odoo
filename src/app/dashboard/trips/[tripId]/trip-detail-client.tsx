"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { TripWithDetails, CityType, ActivityType, StopWithDetails } from "@/types";
import { calculateHealthScore } from "@/services/health-score.service";
import { addStop, removeStop, addTripActivity, removeTripActivity, deleteTrip, generateShareLink, reorderStops } from "@/services/actions";
import { formatCurrency, formatDate, formatDateShort, getDaysBetween, getScoreLabel } from "@/lib/utils";
import { ACTIVITY_CATEGORIES, TRIP_STATUS_CONFIG, getCostLevel } from "@/lib/constants";
import { CostRangeText } from "@/components/shared/cost-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import {
  MapPin, Plus, Calendar, CalendarDays, List, Wallet, Activity, Trash2, ChevronRight,
  Clock, Share2, Link2, Copy, CheckCircle2, AlertTriangle,
  Heart, Package, FileText, Loader2, Search, X, SlidersHorizontal,
  IndianRupee, Timer, Sparkles, Filter, TrendingUp, Star, Globe, Sun, GripVertical,
} from "lucide-react";

interface TripDetailClientProps {
  trip: TripWithDetails;
  cities: CityType[];
  activities: ActivityType[];
}

// Extracted Sub-component for Sortable Stop Card
function SortableStopCard({
  stop,
  index,
  onRemove,
  onAddActivity,
  onRemoveActivity,
}: {
  stop: StopWithDetails;
  index: number;
  onRemove: (id: string) => void;
  onAddActivity: (id: string) => void;
  onRemoveActivity: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: stop.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <Card ref={setNodeRef} style={style} className="overflow-hidden animate-fade-in relative group">
      <CardHeader className="pb-3 bg-muted/30 relative">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Drag Handle */}
            <div
              {...attributes}
              {...listeners}
              className="absolute left-1 top-1/2 -translate-y-1/2 p-2 text-muted-foreground/30 hover:text-foreground cursor-grab active:cursor-grabbing"
              title="Drag to reorder"
            >
              <GripVertical className="h-4 w-4" />
            </div>
            
            <div className="h-8 w-8 ml-4 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
              {index + 1}
            </div>
            <div>
              <CardTitle className="text-base">{stop.city.name}</CardTitle>
              <p className="text-xs text-muted-foreground">{stop.city.country}
                {stop.startDate && stop.endDate && ` • ${formatDateShort(stop.startDate)} — ${formatDateShort(stop.endDate)}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 z-10">
            <Button
              variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => onAddActivity(stop.id)}
            >
              <Plus className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => onRemove(stop.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-3">
        {stop.tripActivities.length === 0 ? (
          <p className="text-sm text-muted-foreground py-3 text-center">
            No activities yet.{" "}
            <button className="text-primary hover:underline cursor-pointer" onClick={() => onAddActivity(stop.id)}>
              Add one
            </button>
          </p>
        ) : (
          <div className="space-y-2">
            {stop.tripActivities.map((ta) => {
              const catConfig = ACTIVITY_CATEGORIES.find((c) => c.value === ta.activity.category);
              return (
                <div key={ta.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 group/activity transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${catConfig?.color}15`, color: catConfig?.color }}>
                      <Activity className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{ta.activity.name}</p>
                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                        <span>{catConfig?.label}</span>
                        {ta.activity.duration > 0 && (
                          <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" /> {ta.activity.duration}m</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {ta.cost > 0 && <span className="text-xs font-medium">{formatCurrency(ta.cost)}</span>}
                    <button
                      className="opacity-0 group-hover/activity:opacity-100 text-muted-foreground hover:text-destructive transition-all cursor-pointer"
                      onClick={() => onRemoveActivity(ta.id)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function TripDetailClient({ trip, cities, activities }: TripDetailClientProps) {
  const router = useRouter();
  const [addStopOpen, setAddStopOpen] = useState(false);
  const [addActivityOpen, setAddActivityOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [citySearch, setCitySearch] = useState("");
  const [cityCountry, setCityCountry] = useState("");
  const [cityMaxCost, setCityMaxCost] = useState("");
  const [showCityFilters, setShowCityFilters] = useState(false);
  const [activitySearch, setActivitySearch] = useState("");
  const [activityCategory, setActivityCategory] = useState("");
  const [maxCost, setMaxCost] = useState("");
  const [maxDuration, setMaxDuration] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [itineraryView, setItineraryView] = useState<"list" | "calendar">("list");
  const [shareUrl, setShareUrl] = useState(
    trip.sharedTrip ? `${typeof window !== "undefined" ? window.location.origin : ""}/share/${trip.sharedTrip.shareSlug}` : ""
  );
  const [copied, setCopied] = useState(false);

  // Optimistic local state for stops
  const [localStops, setLocalStops] = useState(trip.stops);
  useEffect(() => {
    setLocalStops(trip.stops);
  }, [trip.stops]);

  // DND setup
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = localStops.findIndex((i) => i.id === active.id);
      const newIndex = localStops.findIndex((i) => i.id === over.id);
      const newItems = arrayMove(localStops, oldIndex, newIndex);
      
      // Update local state purely
      setLocalStops(newItems);
      
      // Fire optimistic server sync outside the state updater
      const orderedIds = newItems.map((item) => item.id);
      reorderStops(trip.id, orderedIds).catch(() => {
        // If failure, trigger refresh to sync with server truth
        router.refresh();
      });
    }
  };

  // Budget calculations
  const budgetItemTotal = trip.budgetItems.reduce((sum, item) => sum + item.amount, 0);
  const activityCostTotal = localStops.reduce(
    (sum, stop) => sum + stop.tripActivities.reduce((aSum, ta) => aSum + ta.cost, 0), 0
  );
  const totalSpent = budgetItemTotal + activityCostTotal;
  const budgetPercent = trip.budget > 0 ? Math.min(100, (totalSpent / trip.budget) * 100) : 0;
  const tripDuration = getDaysBetween(trip.startDate, trip.endDate);

  // ─── Calendar Days Computation ───
  const calendarDays = useMemo(() => {
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const days: {
      date: Date;
      dayNumber: number;
      dateLabel: string;
      dayLabel: string;
      stop: (typeof trip.stops)[number] | null;
      activities: (typeof trip.stops)[number]["tripActivities"];
    }[] = [];

    const current = new Date(start);
    current.setHours(0, 0, 0, 0);
    const endNorm = new Date(end);
    endNorm.setHours(0, 0, 0, 0);

    let dayNum = 1;
    while (current <= endNorm) {
      const dateStr = current.toISOString().split("T")[0];
      // Find the stop that covers this date
      const matchingStop = localStops.find((s) => {
        if (!s.startDate || !s.endDate) return false;
        const sStart = new Date(s.startDate);
        const sEnd = new Date(s.endDate);
        sStart.setHours(0, 0, 0, 0);
        sEnd.setHours(0, 0, 0, 0);
        return current >= sStart && current <= sEnd;
      }) || null;

      // Activities for this day: filter by date if set, otherwise show all stop activities
      const dayActivities = matchingStop
        ? matchingStop.tripActivities.filter((ta) => {
            if (ta.date) {
              const taDate = new Date(ta.date);
              taDate.setHours(0, 0, 0, 0);
              return taDate.getTime() === current.getTime();
            }
            return true; // No specific date assigned → show under every day of the stop
          })
        : [];

      const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(current);
      const dateLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(current);

      days.push({
        date: new Date(current),
        dayNumber: dayNum,
        dateLabel,
        dayLabel: weekday,
        stop: matchingStop,
        activities: dayActivities,
      });

      current.setDate(current.getDate() + 1);
      dayNum++;
    }
    return days;
  }, [trip.startDate, trip.endDate, localStops]);

  // Health score
  const healthScore = useMemo(() => calculateHealthScore(trip), [trip]);
  const scoreStyle = getScoreLabel(healthScore.score);
  const statusConfig = TRIP_STATUS_CONFIG[trip.status] || TRIP_STATUS_CONFIG.PLANNING;

  // Derive unique countries for city filter
  const cityCountries = useMemo(() => {
    const set = new Set(cities.map((c) => c.country));
    return Array.from(set).sort();
  }, [cities]);

  // City filter count
  const cityFilterCount = [
    cityCountry && cityCountry !== "ALL" ? cityCountry : "",
    cityMaxCost && cityMaxCost !== "ALL" ? cityMaxCost : "",
  ].filter(Boolean).length;

  const resetCityFilters = useCallback(() => {
    setCitySearch("");
    setCityCountry("");
    setCityMaxCost("");
    setShowCityFilters(false);
  }, []);

  // Filtered cities for search with sorting
  const filteredCities = useMemo(() => {
    return cities
      .filter((c) => {
        if (citySearch && !c.name.toLowerCase().includes(citySearch.toLowerCase()) &&
            !c.country.toLowerCase().includes(citySearch.toLowerCase())) return false;
        if (cityCountry && cityCountry !== "ALL" && c.country !== cityCountry) return false;
        if (cityMaxCost && cityMaxCost !== "ALL" && c.costIndex > Number(cityMaxCost)) return false;
        return true;
      })
      .sort((a, b) => b.popularity - a.popularity);
  }, [cities, citySearch, cityCountry, cityMaxCost]);

  // Active filter count (for badge)
  const activeFilterCount = [
    activityCategory && activityCategory !== "ALL" ? activityCategory : "",
    maxCost,
    maxDuration && maxDuration !== "ANY" ? maxDuration : "",
  ].filter(Boolean).length;

  const resetActivityFilters = useCallback(() => {
    setActivitySearch("");
    setActivityCategory("");
    setMaxCost("");
    setMaxDuration("");
    setShowFilters(false);
  }, []);

  // Filtered & sorted activities for search
  const filteredActivities = useMemo(() => {
    const selectedStop = trip.stops.find((s) => s.id === selectedStopId);

    return activities
      .filter((a) => {
        // Name search
        if (activitySearch && !a.name.toLowerCase().includes(activitySearch.toLowerCase())) return false;
        // Category filter
        if (activityCategory && activityCategory !== "ALL" && a.category !== activityCategory) return false;
        // Max cost filter
        if (maxCost && a.costEstimate > Number(maxCost)) return false;
        // Max duration filter (stored as minutes in the dropdown)
        if (maxDuration && maxDuration !== "ANY" && a.duration > Number(maxDuration)) return false;
        return true;
      })
      .sort((a, b) => {
        // City-relevant activities first
        if (selectedStop) {
          const aMatch = a.cityId === selectedStop.cityId || !a.cityId;
          const bMatch = b.cityId === selectedStop.cityId || !b.cityId;
          if (aMatch && !bMatch) return -1;
          if (!aMatch && bMatch) return 1;
        }
        // Free before paid for alphabetical groups
        return a.name.localeCompare(b.name);
      });
  }, [activities, activitySearch, activityCategory, maxCost, maxDuration, selectedStopId, trip.stops]);

  // Check if activity is already added to the selected stop
  const isActivityAdded = useCallback((activityId: string) => {
    const selectedStop = trip.stops.find((s) => s.id === selectedStopId);
    return selectedStop?.tripActivities.some((ta) => ta.activityId === activityId) ?? false;
  }, [selectedStopId, trip.stops]);

  // Format duration for display
  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const handleAddStop = async (cityId: string) => {
    setLoading(true);
    try {
      await addStop({ tripId: trip.id, cityId });
      setAddStopOpen(false);
      setCitySearch("");
      router.refresh();
    } finally { setLoading(false); }
  };

  const handleRemoveStop = async (stopId: string) => {
    setLoading(true);
    try {
      await removeStop(stopId, trip.id);
      router.refresh();
    } finally { setLoading(false); }
  };

  const handleAddActivity = async (activityId: string, cost: number) => {
    if (!selectedStopId) return;
    setLoading(true);
    try {
      await addTripActivity({ tripStopId: selectedStopId, activityId, cost });
      router.refresh();
    } finally { setLoading(false); }
  };

  const handleRemoveActivity = async (activityId: string) => {
    setLoading(true);
    try {
      await removeTripActivity(activityId, trip.id);
      router.refresh();
    } finally { setLoading(false); }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await deleteTrip(trip.id);
      router.push("/dashboard/trips");
    } finally { setLoading(false); }
  };

  const handleShare = async () => {
    setLoading(true);
    try {
      const shared = await generateShareLink(trip.id);
      const url = `${window.location.origin}/share/${shared.shareSlug}`;
      setShareUrl(url);
      setShareOpen(true);
    } finally { setLoading(false); }
  };

  const copyShareUrl = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="animate-fade-in">
      {/* Trip Header */}
      <div className="relative mb-8">
        {trip.coverImage && (
          <div className="h-48 md:h-56 rounded-2xl overflow-hidden mb-6">
            <img src={trip.coverImage} alt={trip.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-2xl" />
          </div>
        )}
        <div className={trip.coverImage ? "absolute bottom-0 left-0 right-0 p-6 text-white" : ""}>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={trip.coverImage ? "outline" : undefined} className={trip.coverImage ? "border-white/30 text-white bg-white/10" : ""}>
                  <span className={`inline-block h-1.5 w-1.5 rounded-full mr-1.5 ${trip.coverImage ? "bg-white" : statusConfig.dot}`} />
                  {statusConfig.label}
                </Badge>
                <Badge variant="outline" className={`${scoreStyle.color} ${trip.coverImage ? "border-white/30 bg-white/10" : scoreStyle.bgColor}`}>
                  <Heart className="h-3 w-3 mr-1" /> {healthScore.score} — {healthScore.label}
                </Badge>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold">{trip.name}</h1>
              {trip.description && <p className={`mt-1 text-sm ${trip.coverImage ? "text-white/80" : "text-muted-foreground"}`}>{trip.description}</p>}
              <div className={`flex flex-wrap items-center gap-4 mt-2 text-sm ${trip.coverImage ? "text-white/70" : "text-muted-foreground"}`}>
                <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {formatDate(trip.startDate)} — {formatDate(trip.endDate)}</span>
                <span>{tripDuration} days</span>
                <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {localStops.length} stops</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleShare} className={trip.coverImage ? "border-white/30 text-white hover:bg-white/10" : ""}>
                <Share2 className="h-4 w-4 mr-1" /> Share
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDeleteOpen(true)} className={`${trip.coverImage ? "border-white/30 text-white hover:bg-white/10" : "text-destructive hover:text-destructive"}`}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { label: "Itinerary", href: `/dashboard/trips/${trip.id}`, icon: <MapPin className="h-3.5 w-3.5" /> },
          { label: "Budget", href: `/dashboard/trips/${trip.id}/budget`, icon: <Wallet className="h-3.5 w-3.5" /> },
          { label: "Packing", href: `/dashboard/trips/${trip.id}/packing`, icon: <Package className="h-3.5 w-3.5" /> },
          { label: "Notes", href: `/dashboard/trips/${trip.id}/notes`, icon: <FileText className="h-3.5 w-3.5" /> },
          { label: "Health Score", href: `/dashboard/trips/${trip.id}/health`, icon: <Heart className="h-3.5 w-3.5" /> },
        ].map((tab) => (
          <Link key={tab.href} href={tab.href}>
            <Button variant={tab.href === `/dashboard/trips/${trip.id}` ? "default" : "outline"} size="sm" className="gap-1.5 whitespace-nowrap">
              {tab.icon} {tab.label}
            </Button>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Itinerary Timeline (Left - 2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Itinerary</h2>
            <div className="flex items-center gap-2">
              {/* View Toggle */}
              <div className="flex items-center bg-muted rounded-lg p-0.5">
                <button
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    itineraryView === "list"
                      ? "bg-white text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setItineraryView("list")}
                >
                  <List className="h-3.5 w-3.5" />
                  List
                </button>
                <button
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                    itineraryView === "calendar"
                      ? "bg-white text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setItineraryView("calendar")}
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  Calendar
                </button>
              </div>
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setAddStopOpen(true)}>
                <Plus className="h-3.5 w-3.5" /> Add Stop
              </Button>
            </div>
          </div>

          {/* ═══ LIST VIEW ═══ */}
          {itineraryView === "list" && (
            <>
              {localStops.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <MapPin className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground mb-4">No stops added yet. Add your first destination!</p>
                    <Button variant="outline" onClick={() => setAddStopOpen(true)} className="gap-2">
                      <Plus className="h-4 w-4" /> Add First Stop
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={localStops.map(s => s.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-4">
                      {localStops.map((stop, index) => (
                        <SortableStopCard
                          key={stop.id}
                          stop={stop}
                          index={index}
                          onRemove={handleRemoveStop}
                          onAddActivity={(id) => { setSelectedStopId(id); setAddActivityOpen(true); }}
                          onRemoveActivity={handleRemoveActivity}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </>
          )}

          {/* ═══ CALENDAR VIEW ═══ */}
          {itineraryView === "calendar" && (
            <>
              {calendarDays.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="py-12 text-center">
                    <CalendarDays className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground mb-4">No trip dates set. Add stops with dates to see the calendar.</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {calendarDays.map((day) => {
                    const isToday = new Date().toDateString() === day.date.toDateString();
                    const hasActivities = day.activities.length > 0;
                    return (
                      <Card
                        key={day.dayNumber}
                        className={`overflow-hidden transition-all animate-fade-in ${
                          isToday ? "ring-2 ring-primary/50 shadow-md" : ""
                        } ${!day.stop ? "opacity-70" : ""}`}
                      >
                        {/* Day Header */}
                        <div className={`px-4 py-2.5 flex items-center justify-between ${
                          isToday ? "bg-primary/10" : "bg-muted/40"
                        }`}>
                          <div className="flex items-center gap-2.5">
                            <div className={`h-9 w-9 rounded-lg flex flex-col items-center justify-center text-[10px] font-bold leading-tight ${
                              isToday
                                ? "bg-primary text-white"
                                : "bg-background border text-foreground"
                            }`}>
                              <span className="text-[9px] font-medium uppercase opacity-70">{day.dayLabel}</span>
                              <span className="text-sm -mt-0.5">{day.date.getDate()}</span>
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-semibold">Day {day.dayNumber}</span>
                                {isToday && (
                                  <Badge className="bg-primary text-white border-0 text-[9px] px-1.5 py-0">
                                    Today
                                  </Badge>
                                )}
                              </div>
                              {day.stop ? (
                                <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                                  <MapPin className="h-3 w-3" /> {day.stop.city.name}
                                </p>
                              ) : (
                                <p className="text-[11px] text-muted-foreground italic">No stop assigned</p>
                              )}
                            </div>
                          </div>
                          {day.stop && (
                            <Button
                              variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground"
                              onClick={() => { setSelectedStopId(day.stop!.id); setAddActivityOpen(true); }}
                              title="Add activity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>

                        {/* Day Content */}
                        <CardContent className="p-3">
                          {!day.stop ? (
                            <div className="py-4 text-center">
                              <Sun className="h-5 w-5 mx-auto mb-1.5 text-muted-foreground/40" />
                              <p className="text-xs text-muted-foreground">Travel day or free day</p>
                            </div>
                          ) : !hasActivities ? (
                            <div className="py-4 text-center">
                              <p className="text-xs text-muted-foreground mb-2">No activities planned</p>
                              <button
                                className="text-xs text-primary hover:underline cursor-pointer"
                                onClick={() => { setSelectedStopId(day.stop!.id); setAddActivityOpen(true); }}
                              >
                                + Add activity
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              {day.activities.map((ta) => {
                                const catConfig = ACTIVITY_CATEGORIES.find((c) => c.value === ta.activity.category);
                                return (
                                  <div key={ta.id} className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-muted/50 group transition-colors">
                                    <div
                                      className="h-6 w-6 rounded-md flex items-center justify-center shrink-0"
                                      style={{ backgroundColor: `${catConfig?.color}15`, color: catConfig?.color }}
                                    >
                                      <Activity className="h-3 w-3" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-medium truncate">{ta.activity.name}</p>
                                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                                        {ta.startTime && <span>{ta.startTime}</span>}
                                        {ta.activity.duration > 0 && (
                                          <span className="flex items-center gap-0.5">
                                            <Clock className="h-2.5 w-2.5" />
                                            {ta.activity.duration >= 60
                                              ? `${Math.floor(ta.activity.duration / 60)}h${ta.activity.duration % 60 ? ` ${ta.activity.duration % 60}m` : ""}`
                                              : `${ta.activity.duration}m`
                                            }
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {ta.cost > 0 && (
                                        <span className="text-[10px] font-medium text-muted-foreground">{formatCurrency(ta.cost)}</span>
                                      )}
                                      <button
                                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all cursor-pointer"
                                        onClick={() => handleRemoveActivity(ta.id)}
                                      >
                                        <X className="h-3 w-3" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Budget Sidebar (Right - 1 col) */}
        <div className="space-y-4">
          {/* Budget Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Wallet className="h-4 w-4" /> Budget Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Spent</span>
                  <span className="font-semibold">{formatCurrency(totalSpent)}</span>
                </div>
                <Progress value={budgetPercent} indicatorClassName={budgetPercent > 100 ? "bg-destructive" : budgetPercent > 80 ? "bg-amber-500" : ""} />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>{Math.round(budgetPercent)}% used</span>
                  <span>of {formatCurrency(trip.budget)}</span>
                </div>
              </div>
              {totalSpent > trip.budget && trip.budget > 0 && (
                <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/5 px-3 py-2 rounded-lg">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  Over budget by {formatCurrency(totalSpent - trip.budget)}
                </div>
              )}
              <Link href={`/dashboard/trips/${trip.id}/budget`}>
                <Button variant="outline" size="sm" className="w-full gap-1.5">
                  View Full Budget <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Health Score Mini */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Heart className="h-4 w-4" /> Trip Health
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-3">
                <div className={`text-3xl font-bold ${scoreStyle.color}`}>{healthScore.score}</div>
                <Badge className={`${scoreStyle.bgColor} ${scoreStyle.color} border-0 mt-1`}>{healthScore.label}</Badge>
              </div>
              {healthScore.insights.slice(0, 3).map((insight, i) => (
                <div key={i} className="flex items-start gap-2 text-xs py-1.5">
                  {insight.type === "warning" ? (
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
                  ) : insight.type === "success" ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <Activity className="h-3.5 w-3.5 text-blue-500 shrink-0 mt-0.5" />
                  )}
                  <span className="text-muted-foreground">{insight.message}</span>
                </div>
              ))}
              <Link href={`/dashboard/trips/${trip.id}/health`}>
                <Button variant="outline" size="sm" className="w-full gap-1.5 mt-3">
                  View Full Report <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Quick Links */}
          <Card>
            <CardContent className="p-4 space-y-2">
              <Link href={`/dashboard/trips/${trip.id}/packing`}>
                <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                  <span className="flex items-center gap-2 text-sm"><Package className="h-4 w-4 text-muted-foreground" /> Packing List</span>
                  <span className="text-xs text-muted-foreground">{trip.packingItems.filter((i) => i.packed).length}/{trip.packingItems.length}</span>
                </div>
              </Link>
              <Link href={`/dashboard/trips/${trip.id}/notes`}>
                <div className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted transition-colors cursor-pointer">
                  <span className="flex items-center gap-2 text-sm"><FileText className="h-4 w-4 text-muted-foreground" /> Notes</span>
                  <span className="text-xs text-muted-foreground">{trip.notes.length}</span>
                </div>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Stop Dialog */}
      <Dialog open={addStopOpen} onOpenChange={(open) => { setAddStopOpen(open); if (!open) resetCityFilters(); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-0">
          {/* Header */}
          <div className="px-6 pt-6 pb-3">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg">
                <Globe className="h-5 w-5 text-primary" />
                Add a Stop
              </DialogTitle>
              <DialogDescription>Search and select a city to add to your itinerary.</DialogDescription>
            </DialogHeader>
          </div>

          {/* Search & Filter */}
          <div className="px-6 pb-3 space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search cities or countries..."
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  className="pl-9"
                  autoFocus
                />
              </div>
              <Button
                variant={showCityFilters ? "default" : "outline"}
                size="icon"
                className="shrink-0 relative"
                onClick={() => setShowCityFilters(!showCityFilters)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {cityFilterCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-primary text-[10px] text-white flex items-center justify-center font-bold shadow-sm">
                    {cityFilterCount}
                  </span>
                )}
              </Button>
            </div>

            {/* Advanced Filters */}
            {showCityFilters && (
              <div className="animate-fade-in bg-muted/40 rounded-xl p-4 space-y-3 border">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Filter className="h-3 w-3" /> Filters
                  </span>
                  {cityFilterCount > 0 && (
                    <button className="text-xs text-primary hover:underline cursor-pointer" onClick={() => { setCityCountry(""); setCityMaxCost(""); }}>
                      Clear all
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Country</Label>
                    <Select value={cityCountry} onValueChange={setCityCountry}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue placeholder="All countries" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All countries</SelectItem>
                        {cityCountries.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Max Budget Level</Label>
                    <Select value={cityMaxCost} onValueChange={setCityMaxCost}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue placeholder="Any budget" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">Any budget</SelectItem>
                        <SelectItem value="2">₹₹ Moderate — ₹3k–₹7k/day</SelectItem>
                        <SelectItem value="3">₹₹₹ Expensive — ₹7k–₹15k/day</SelectItem>
                        <SelectItem value="4">₹₹₹₹ Premium — ₹15k+/day</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Pills */}
            <div className="flex flex-wrap gap-1.5">
              <button
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  !cityMaxCost || cityMaxCost === "ALL" ? "bg-primary text-white shadow-sm" : "bg-muted hover:bg-muted/80"
                }`}
                onClick={() => setCityMaxCost("")}
              >
                All
              </button>
              <button
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  cityMaxCost === "2" ? "bg-emerald-600 text-white shadow-sm" : "bg-muted hover:bg-muted/80"
                }`}
                onClick={() => setCityMaxCost(cityMaxCost === "2" ? "" : "2")}
              >
                💰 Budget
              </button>
              <button
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  cityMaxCost === "4" ? "bg-amber-600 text-white shadow-sm" : "bg-muted hover:bg-muted/80"
                }`}
                onClick={() => setCityMaxCost(cityMaxCost === "4" ? "" : "4")}
              >
                ✨ Premium
              </button>
            </div>
          </div>

          {/* Results Count */}
          <div className="px-6 pb-2">
            <span className="text-xs text-muted-foreground">
              {filteredCities.length} cit{filteredCities.length === 1 ? "y" : "ies"} found
            </span>
          </div>

          {/* City Cards */}
          <div className="overflow-y-auto flex-1 px-6 pb-6 max-h-[400px]">
            {filteredCities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <MapPin className="h-7 w-7 text-muted-foreground/50" />
                </div>
                <p className="text-sm font-medium mb-1">No cities found</p>
                <p className="text-xs text-muted-foreground max-w-[280px]">
                  Try adjusting your search or filters.
                </p>
                {(citySearch || cityFilterCount > 0) && (
                  <Button variant="outline" size="sm" className="mt-4 gap-1.5" onClick={resetCityFilters}>
                    <X className="h-3.5 w-3.5" /> Clear filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredCities.map((city) => {
                  const alreadyAdded = trip.stops.some((s) => s.cityId === city.id);
                  return (
                    <button
                      key={city.id}
                      disabled={loading || alreadyAdded}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all cursor-pointer group ${
                        alreadyAdded ? "opacity-50 cursor-not-allowed bg-muted/30" : "hover:bg-muted/60 hover:shadow-sm"
                      }`}
                      onClick={() => !alreadyAdded && handleAddStop(city.id)}
                    >
                      {/* Image */}
                      <div className="h-12 w-12 rounded-xl overflow-hidden bg-muted shrink-0 ring-1 ring-border">
                        {city.imageUrl ? (
                          <img src={city.imageUrl} alt={city.name} className="h-full w-full object-cover group-hover:scale-110 transition-transform" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <MapPin className="h-5 w-5 text-muted-foreground/50" />
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">{city.name}</p>
                          {alreadyAdded && (
                            <Badge variant="secondary" className="text-[10px] shrink-0 px-1.5 py-0">
                              <CheckCircle2 className="h-3 w-3 mr-0.5" /> Added
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
                          <span>{city.country}</span>
                          <span className="flex items-center gap-0.5" title={getCostLevel(city.costIndex).tooltip}>
                            {Array.from({ length: Math.min(city.costIndex, 4) }).map((_, i) => (
                              <IndianRupee key={i} className="h-2.5 w-2.5" />
                            ))}
                          </span>
                          <CostRangeText costIndex={city.costIndex} className="opacity-70" />
                          <span className="flex items-center gap-0.5">
                            <Star className={`h-3 w-3 ${city.popularity >= 4 ? "text-amber-400 fill-amber-400" : "text-muted-foreground"}`} />
                            {city.popularity}/5
                          </span>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="shrink-0 flex flex-col gap-1 items-end">
                        {city.popularity >= 5 && (
                          <Badge className="bg-amber-50 text-amber-700 border-0 text-[10px] gap-0.5 px-1.5 py-0">
                            <TrendingUp className="h-2.5 w-2.5" /> Popular
                          </Badge>
                        )}
                        {city.costIndex <= 2 && (
                          <Badge className="bg-emerald-50 text-emerald-700 border-0 text-[10px] gap-0.5 px-1.5 py-0">
                            Budget
                          </Badge>
                        )}
                        {city.costIndex >= 4 && (
                          <Badge className="bg-purple-50 text-purple-700 border-0 text-[10px] gap-0.5 px-1.5 py-0">
                            Premium
                          </Badge>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Activity Dialog */}
      <Dialog open={addActivityOpen} onOpenChange={(open) => { setAddActivityOpen(open); if (!open) resetActivityFilters(); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-0">
          {/* Dialog Header */}
          <div className="px-6 pt-6 pb-3">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="h-5 w-5 text-primary" />
                Add Activity
              </DialogTitle>
              <DialogDescription>
                {selectedStopId && (() => {
                  const stop = trip.stops.find((s) => s.id === selectedStopId);
                  return stop ? (
                    <span className="flex items-center gap-1.5">
                      Adding to <strong className="text-foreground">{stop.city.name}</strong>
                      {stop.startDate && stop.endDate && (
                        <span className="text-muted-foreground"> • {formatDateShort(stop.startDate)} — {formatDateShort(stop.endDate)}</span>
                      )}
                    </span>
                  ) : "";
                })()}
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* Search & Filter Bar */}
          <div className="px-6 pb-3 space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search activities by name..."
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  className="pl-9"
                  autoFocus
                />
              </div>
              <Button
                variant={showFilters ? "default" : "outline"}
                size="icon"
                className="shrink-0 relative"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-primary text-[10px] text-white flex items-center justify-center font-bold shadow-sm">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>

            {/* Advanced Filters (collapsible) */}
            {showFilters && (
              <div className="animate-fade-in bg-muted/40 rounded-xl p-4 space-y-3 border">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                    <Filter className="h-3 w-3" /> Filters
                  </span>
                  {activeFilterCount > 0 && (
                    <button
                      className="text-xs text-primary hover:underline cursor-pointer"
                      onClick={() => { setActivityCategory(""); setMaxCost(""); setMaxDuration(""); }}
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Category */}
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Category</Label>
                    <Select value={activityCategory} onValueChange={setActivityCategory}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue placeholder="All categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ALL">All categories</SelectItem>
                        {ACTIVITY_CATEGORIES.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            <span className="flex items-center gap-2">
                              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cat.color }} />
                              {cat.label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {/* Max Cost */}
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Max Cost (₹)</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        type="number"
                        placeholder="Any"
                        value={maxCost}
                        onChange={(e) => setMaxCost(e.target.value)}
                        className="h-9 text-xs pl-8"
                        min="0"
                      />
                    </div>
                  </div>
                  {/* Max Duration */}
                  <div className="space-y-1.5">
                    <Label className="text-xs text-muted-foreground">Max Duration</Label>
                    <Select value={maxDuration} onValueChange={setMaxDuration}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue placeholder="Any duration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ANY">Any duration</SelectItem>
                        <SelectItem value="30">Up to 30 min</SelectItem>
                        <SelectItem value="60">Up to 1 hour</SelectItem>
                        <SelectItem value="120">Up to 2 hours</SelectItem>
                        <SelectItem value="180">Up to 3 hours</SelectItem>
                        <SelectItem value="360">Up to 6 hours</SelectItem>
                        <SelectItem value="720">Up to 12 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Category Pills (always visible) */}
            <div className="flex flex-wrap gap-1.5">
              <button
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  !activityCategory ? "bg-primary text-white shadow-sm" : "bg-muted hover:bg-muted/80"
                }`}
                onClick={() => setActivityCategory("")}
              >
                All
              </button>
              {ACTIVITY_CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    activityCategory === cat.value
                      ? "text-white shadow-sm"
                      : "bg-muted hover:bg-muted/80"
                  }`}
                  style={activityCategory === cat.value ? { backgroundColor: cat.color } : undefined}
                  onClick={() => setActivityCategory(activityCategory === cat.value ? "" : cat.value)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Results Count */}
          <div className="px-6 pb-2 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {filteredActivities.length} activit{filteredActivities.length === 1 ? "y" : "ies"} found
            </span>
            {(() => {
              const selectedStop = trip.stops.find((s) => s.id === selectedStopId);
              const cityCount = filteredActivities.filter((a) => a.cityId === selectedStop?.cityId).length;
              return cityCount > 0 && selectedStop ? (
                <span className="text-xs text-primary font-medium">
                  {cityCount} in {selectedStop.city.name}
                </span>
              ) : null;
            })()}
          </div>

          {/* Activity Cards */}
          <div className="overflow-y-auto flex-1 px-6 pb-6 max-h-[400px]">
            {filteredActivities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <Search className="h-7 w-7 text-muted-foreground/50" />
                </div>
                <p className="text-sm font-medium mb-1">No activities found</p>
                <p className="text-xs text-muted-foreground max-w-[280px]">
                  Try adjusting your filters or search term to find more activities.
                </p>
                {activeFilterCount > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 gap-1.5"
                    onClick={() => { setActivitySearch(""); setActivityCategory(""); setMaxCost(""); setMaxDuration(""); }}
                  >
                    <X className="h-3.5 w-3.5" /> Clear all filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                {filteredActivities.map((activity) => {
                  const catConfig = ACTIVITY_CATEGORIES.find((c) => c.value === activity.category);
                  const alreadyAdded = isActivityAdded(activity.id);
                  const selectedStop = trip.stops.find((s) => s.id === selectedStopId);
                  const isCityMatch = activity.cityId === selectedStop?.cityId;
                  const isGeneric = !activity.cityId;

                  return (
                    <button
                      key={activity.id}
                      disabled={loading || alreadyAdded}
                      className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all cursor-pointer group ${
                        alreadyAdded
                          ? "opacity-50 cursor-not-allowed bg-muted/30"
                          : "hover:bg-muted/60 hover:shadow-sm"
                      }`}
                      onClick={() => !alreadyAdded && handleAddActivity(activity.id, activity.costEstimate)}
                    >
                      {/* Icon / Image */}
                      {activity.imageUrl ? (
                        <div className="h-12 w-12 rounded-xl overflow-hidden shrink-0 ring-1 ring-border">
                          <img src={activity.imageUrl} alt={activity.name} className="h-full w-full object-cover" />
                        </div>
                      ) : (
                        <div
                          className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                          style={{ backgroundColor: `${catConfig?.color}12`, color: catConfig?.color }}
                        >
                          <Activity className="h-5 w-5" />
                        </div>
                      )}

                      {/* Content */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">{activity.name}</p>
                          {alreadyAdded && (
                            <Badge variant="secondary" className="text-[10px] shrink-0 px-1.5 py-0">
                              <CheckCircle2 className="h-3 w-3 mr-0.5" /> Added
                            </Badge>
                          )}
                        </div>

                        {/* Meta row */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: catConfig?.color }} />
                            {catConfig?.label}
                          </span>
                          {activity.duration > 0 && (
                            <span className="flex items-center gap-0.5">
                              <Timer className="h-3 w-3" />
                              {formatDuration(activity.duration)}
                            </span>
                          )}
                          {activity.city && (
                            <span className={`flex items-center gap-0.5 ${isCityMatch ? "text-primary font-medium" : ""}`}>
                              <MapPin className="h-3 w-3" />
                              {activity.city.name}
                            </span>
                          )}
                          {isGeneric && (
                            <span className="text-muted-foreground/70 italic">Any city</span>
                          )}
                        </div>

                        {/* Description */}
                        {activity.description && (
                          <p className="text-[11px] text-muted-foreground/80 line-clamp-1">
                            {activity.description}
                          </p>
                        )}
                      </div>

                      {/* Price Tag */}
                      <div className="shrink-0 text-right">
                        {activity.costEstimate > 0 ? (
                          <span className="text-xs font-semibold">{formatCurrency(activity.costEstimate)}</span>
                        ) : (
                          <Badge variant="secondary" className="text-[10px] bg-emerald-50 text-emerald-700 border-0">Free</Badge>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Trip</DialogTitle>
            <DialogDescription>Are you sure you want to delete &ldquo;{trip.name}&rdquo;? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Link2 className="h-5 w-5" /> Share Trip</DialogTitle>
            <DialogDescription>Anyone with this link can view your itinerary.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2">
            <Input value={shareUrl} readOnly className="text-sm" />
            <Button variant="outline" size="icon" onClick={copyShareUrl}>
              {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
