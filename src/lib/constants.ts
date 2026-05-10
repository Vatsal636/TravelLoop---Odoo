export const APP_NAME = "Traveloop";
export const APP_TAGLINE = "Plan smarter trips with itinerary intelligence, budget control, and collaborative travel workflows.";
export const DEFAULT_CURRENCY = "INR";

export const BUDGET_CATEGORIES = [
  { value: "TRANSPORT", label: "Transport", icon: "Train", color: "#6366f1" },
  { value: "ACCOMMODATION", label: "Accommodation", icon: "Hotel", color: "#8b5cf6" },
  { value: "MEALS", label: "Meals", icon: "UtensilsCrossed", color: "#f59e0b" },
  { value: "ACTIVITIES", label: "Activities", icon: "Compass", color: "#10b981" },
  { value: "SHOPPING", label: "Shopping", icon: "ShoppingBag", color: "#ec4899" },
  { value: "MISCELLANEOUS", label: "Miscellaneous", icon: "MoreHorizontal", color: "#6b7280" },
] as const;

export const ACTIVITY_CATEGORIES = [
  { value: "SIGHTSEEING", label: "Sightseeing", icon: "Camera", color: "#6366f1" },
  { value: "FOOD", label: "Food & Dining", icon: "UtensilsCrossed", color: "#f59e0b" },
  { value: "ADVENTURE", label: "Adventure", icon: "Mountain", color: "#10b981" },
  { value: "SHOPPING", label: "Shopping", icon: "ShoppingBag", color: "#ec4899" },
  { value: "CULTURE", label: "Culture", icon: "Landmark", color: "#8b5cf6" },
  { value: "NIGHTLIFE", label: "Nightlife", icon: "Moon", color: "#3b82f6" },
  { value: "RELAXATION", label: "Relaxation", icon: "Waves", color: "#14b8a6" },
  { value: "TRANSPORT", label: "Transport", icon: "Train", color: "#6b7280" },
  { value: "ACCOMMODATION", label: "Accommodation", icon: "Hotel", color: "#a855f7" },
  { value: "OTHER", label: "Other", icon: "MoreHorizontal", color: "#9ca3af" },
] as const;

export const PACKING_CATEGORIES = [
  { value: "CLOTHING", label: "Clothing", icon: "Shirt" },
  { value: "TOILETRIES", label: "Toiletries", icon: "Droplets" },
  { value: "ELECTRONICS", label: "Electronics", icon: "Laptop" },
  { value: "DOCUMENTS", label: "Documents", icon: "FileText" },
  { value: "MEDICINES", label: "Medicines", icon: "Pill" },
  { value: "ACCESSORIES", label: "Accessories", icon: "Watch" },
  { value: "MISCELLANEOUS", label: "Miscellaneous", icon: "Package" },
] as const;

export const TRIP_STATUS_CONFIG = {
  PLANNING: { label: "Planning", color: "text-slate-600", bg: "bg-slate-100", dot: "bg-slate-400" },
  UPCOMING: { label: "Upcoming", color: "text-blue-600", bg: "bg-blue-50", dot: "bg-blue-400" },
  ONGOING: { label: "Ongoing", color: "text-emerald-600", bg: "bg-emerald-50", dot: "bg-emerald-400" },
  COMPLETED: { label: "Completed", color: "text-violet-600", bg: "bg-violet-50", dot: "bg-violet-400" },
  CANCELLED: { label: "Cancelled", color: "text-red-600", bg: "bg-red-50", dot: "bg-red-400" },
} as const;

export const DEFAULT_PACKING_ITEMS = {
  CLOTHING: ["T-Shirts", "Pants/Jeans", "Underwear", "Socks", "Sleepwear", "Jacket/Sweater", "Rain Gear"],
  TOILETRIES: ["Toothbrush", "Toothpaste", "Shampoo", "Soap/Body Wash", "Sunscreen", "Deodorant"],
  ELECTRONICS: ["Phone Charger", "Power Bank", "Camera", "Earphones", "Travel Adapter"],
  DOCUMENTS: ["Passport/ID", "Tickets", "Hotel Bookings", "Travel Insurance", "Cash/Cards"],
  MEDICINES: ["Pain Relievers", "Band-Aids", "Prescribed Meds", "Motion Sickness Pills"],
  ACCESSORIES: ["Sunglasses", "Watch", "Travel Pillow", "Water Bottle", "Backpack/Day Bag"],
  MISCELLANEOUS: ["Snacks", "Books/Kindle", "Umbrella", "Zip-Lock Bags"],
} as const;

export const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "My Trips", href: "/dashboard/trips", icon: "Map" },
  { label: "Cities", href: "/dashboard/cities", icon: "Building2" },
] as const;

// ─── City Cost Levels ────────────────────────────────
// Mapping from costIndex (1–4) to affordability metadata.
// Used across City Explorer, Add Stop dialog, and budget insights.

export interface CostLevel {
  index: number;
  label: string;
  symbol: string;
  rangeLabel: string;
  rangeLow: number;
  rangeHigh: number | null; // null = no cap (e.g. ₹15,000+)
  tooltip: string;
  color: string;
  bg: string;
  badgeColor: string;
  badgeBg: string;
}

export const CITY_COST_LEVELS: Record<number, CostLevel> = {
  1: {
    index: 1,
    label: "Budget",
    symbol: "₹",
    rangeLabel: "₹1k–₹3k/day",
    rangeLow: 1000,
    rangeHigh: 3000,
    tooltip: "Estimated daily budget: ₹1,000–₹3,000/day",
    color: "text-emerald-700",
    bg: "bg-emerald-50",
    badgeColor: "text-emerald-700",
    badgeBg: "bg-emerald-50",
  },
  2: {
    index: 2,
    label: "Moderate",
    symbol: "₹₹",
    rangeLabel: "₹3k–₹7k/day",
    rangeLow: 3000,
    rangeHigh: 7000,
    tooltip: "Estimated daily budget: ₹3,000–₹7,000/day",
    color: "text-blue-700",
    bg: "bg-blue-50",
    badgeColor: "text-blue-700",
    badgeBg: "bg-blue-50",
  },
  3: {
    index: 3,
    label: "Expensive",
    symbol: "₹₹₹",
    rangeLabel: "₹7k–₹15k/day",
    rangeLow: 7000,
    rangeHigh: 15000,
    tooltip: "Estimated daily budget: ₹7,000–₹15,000/day",
    color: "text-amber-700",
    bg: "bg-amber-50",
    badgeColor: "text-amber-700",
    badgeBg: "bg-amber-50",
  },
  4: {
    index: 4,
    label: "Premium",
    symbol: "₹₹₹₹",
    rangeLabel: "₹15k+/day",
    rangeLow: 15000,
    rangeHigh: null,
    tooltip: "Estimated daily budget: ₹15,000+/day",
    color: "text-purple-700",
    bg: "bg-purple-50",
    badgeColor: "text-purple-700",
    badgeBg: "bg-purple-50",
  },
};

/** Get CostLevel for a given costIndex. Clamps to valid range 1–4. */
export function getCostLevel(costIndex: number): CostLevel {
  const clamped = Math.max(1, Math.min(4, costIndex));
  return CITY_COST_LEVELS[clamped];
}

/** Get estimated daily budget for a city stop (useful for budget insights). */
export function getEstimatedDailyBudget(costIndex: number): { low: number; high: number } {
  const level = getCostLevel(costIndex);
  return { low: level.rangeLow, high: level.rangeHigh ?? level.rangeLow * 2 };
}
