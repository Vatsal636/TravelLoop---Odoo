export interface HealthScoreResult {
  score: number;
  label: "Excellent" | "Balanced" | "Risky" | "Overloaded";
  insights: HealthInsight[];
  breakdown: ScoreBreakdown;
}

export interface HealthInsight {
  type: "warning" | "info" | "success";
  category: "budget" | "itinerary" | "completeness" | "logistics";
  message: string;
  severity: "low" | "medium" | "high";
}

export interface ScoreBreakdown {
  budgetScore: number;
  itineraryBalance: number;
  completeness: number;
  logistics: number;
}
