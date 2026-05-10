export interface TripWithDetails {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  coverImage: string | null;
  startDate: Date;
  endDate: Date;
  budget: number;
  currency: string;
  status: "PLANNING" | "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";
  createdAt: Date;
  updatedAt: Date;
  stops: StopWithDetails[];
  budgetItems: BudgetItemType[];
  packingItems: PackingItemType[];
  notes: NoteType[];
  sharedTrip: SharedTripType | null;
  _count?: {
    stops: number;
    budgetItems: number;
    packingItems: number;
    notes: number;
  };
}

export interface StopWithDetails {
  id: string;
  tripId: string;
  cityId: string;
  order: number;
  startDate: Date | null;
  endDate: Date | null;
  notes: string | null;
  createdAt: Date;
  city: CityType;
  tripActivities: TripActivityWithDetails[];
}

export interface CityType {
  id: string;
  name: string;
  country: string;
  countryCode: string;
  latitude: number | null;
  longitude: number | null;
  costIndex: number;
  popularity: number;
  imageUrl: string | null;
  timezone: string | null;
}

export interface ActivityType {
  id: string;
  name: string;
  description: string | null;
  category: string;
  costEstimate: number;
  duration: number;
  imageUrl: string | null;
  cityId: string | null;
  city?: CityType | null;
}

export interface TripActivityWithDetails {
  id: string;
  tripStopId: string;
  activityId: string;
  date: Date | null;
  startTime: string | null;
  endTime: string | null;
  cost: number;
  notes: string | null;
  completed: boolean;
  order: number;
  createdAt: Date;
  activity: ActivityType;
}

export interface BudgetItemType {
  id: string;
  tripId: string;
  category: string;
  label: string;
  amount: number;
  date: Date | null;
  notes: string | null;
}

export interface PackingItemType {
  id: string;
  tripId: string;
  name: string;
  category: string;
  packed: boolean;
  quantity: number;
}

export interface NoteType {
  id: string;
  tripId: string;
  userId: string;
  title: string | null;
  content: string;
  day: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SharedTripType {
  id: string;
  tripId: string;
  shareSlug: string;
  isActive: boolean;
  createdAt: Date;
}

export interface CreateTripInput {
  name: string;
  description?: string;
  coverImage?: string;
  startDate: string;
  endDate: string;
  budget: number;
}

export interface CreateStopInput {
  tripId: string;
  cityId: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
}

export interface CreateActivityInput {
  tripStopId: string;
  activityId: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  cost?: number;
  notes?: string;
}

export interface CreateBudgetItemInput {
  tripId: string;
  category: string;
  label: string;
  amount: number;
  date?: string;
  notes?: string;
}
