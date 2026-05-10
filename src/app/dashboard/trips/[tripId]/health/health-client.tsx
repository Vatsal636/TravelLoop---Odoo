"use client";

import { useMemo } from "react";
import Link from "next/link";
import type { TripWithDetails } from "@/types";
import { calculateHealthScore } from "@/services/health-score.service";
import { getScoreLabel } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/shared/page-header";
import { ArrowLeft, Heart, Wallet, MapPin, CheckSquare, Truck, AlertTriangle, CheckCircle2, Info } from "lucide-react";

interface HealthClientProps {
  trip: TripWithDetails;
}

const categoryConfig = {
  budget: { label: "Budget Balance", icon: <Wallet className="h-4 w-4" />, color: "#6366f1" },
  itinerary: { label: "Itinerary Balance", icon: <MapPin className="h-4 w-4" />, color: "#10b981" },
  completeness: { label: "Completeness", icon: <CheckSquare className="h-4 w-4" />, color: "#f59e0b" },
  logistics: { label: "Logistics", icon: <Truck className="h-4 w-4" />, color: "#3b82f6" },
};

export function HealthClient({ trip }: HealthClientProps) {
  const healthScore = useMemo(() => calculateHealthScore(trip), [trip]);
  const scoreStyle = getScoreLabel(healthScore.score);

  // SVG circle math
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (healthScore.score / 100) * circumference;

  const scoreColor = healthScore.score >= 85 ? "#10b981" : healthScore.score >= 65 ? "#3b82f6" : healthScore.score >= 40 ? "#f59e0b" : "#ef4444";

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <Link href={`/dashboard/trips/${trip.id}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {trip.name}
        </Link>
      </div>
      <PageHeader title="Trip Health Score" description="A comprehensive analysis of your trip planning quality." />

      {/* Score Ring */}
      <Card className="mb-8">
        <CardContent className="py-8">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="relative">
              <svg width="140" height="140" viewBox="0 0 100 100" className="-rotate-90">
                <circle cx="50" cy="50" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r={radius} fill="none" stroke={scoreColor} strokeWidth="8"
                  strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={dashOffset}
                  className="score-ring-animated" style={{ transition: "stroke-dashoffset 1.5s ease-out" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold" style={{ color: scoreColor }}>{healthScore.score}</span>
                <span className="text-xs text-muted-foreground">out of 100</span>
              </div>
            </div>
            <div>
              <Badge className={`${scoreStyle.bgColor} ${scoreStyle.color} border-0 text-sm px-3 py-1 mb-3`}>
                <Heart className="h-3.5 w-3.5 mr-1.5" /> {healthScore.label}
              </Badge>
              <p className="text-sm text-muted-foreground max-w-md">
                {healthScore.score >= 85
                  ? "Your trip is excellently planned! All major aspects are well-covered."
                  : healthScore.score >= 65
                  ? "Your trip planning is solid. A few improvements would make it even better."
                  : healthScore.score >= 40
                  ? "There are some areas that need attention. Review the insights below."
                  : "Your trip needs significant planning. Address the critical items below."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Score Breakdown */}
      <h2 className="text-lg font-semibold mb-4">Score Breakdown</h2>
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        {(Object.entries(categoryConfig) as [keyof typeof categoryConfig, typeof categoryConfig[keyof typeof categoryConfig]][]).map(([key, config]) => {
          const score = healthScore.breakdown[key === "budget" ? "budgetScore" : key === "itinerary" ? "itineraryBalance" : key] as number;
          const maxScore = 25;
          const percent = (score / maxScore) * 100;
          return (
            <Card key={key}>
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-9 w-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${config.color}15`, color: config.color }}>
                    {config.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{config.label}</p>
                    <p className="text-xs text-muted-foreground">{score.toFixed(0)} / {maxScore} points</p>
                  </div>
                  <span className="text-lg font-bold" style={{ color: config.color }}>{Math.round(percent)}%</span>
                </div>
                <Progress value={percent} indicatorClassName={`transition-all duration-1000`} style={{ ["--tw-progress-color" as string]: config.color }} />
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Insights */}
      <h2 className="text-lg font-semibold mb-4">Insights & Recommendations</h2>
      <div className="space-y-3">
        {healthScore.insights.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-emerald-500" />
              <p className="text-muted-foreground">No issues found! Your trip is well-planned.</p>
            </CardContent>
          </Card>
        ) : (
          healthScore.insights.map((insight, i) => (
            <Card key={i} className={`border-l-4 ${insight.severity === "high" ? "border-l-destructive" : insight.severity === "medium" ? "border-l-amber-400" : "border-l-blue-400"} ${insight.type === "success" ? "border-l-emerald-400" : ""}`}>
              <CardContent className="p-4 flex items-start gap-3">
                {insight.type === "warning" ? (
                  <AlertTriangle className={`h-5 w-5 shrink-0 mt-0.5 ${insight.severity === "high" ? "text-destructive" : "text-amber-500"}`} />
                ) : insight.type === "success" ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5 text-emerald-500" />
                ) : (
                  <Info className="h-5 w-5 shrink-0 mt-0.5 text-blue-500" />
                )}
                <div>
                  <p className="text-sm">{insight.message}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 capitalize">{insight.category} • {insight.severity} severity</p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
