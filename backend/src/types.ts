export interface Activity {
  id: string;
  title: string;
  description?: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  createdAt: string;
  updatedAt: string;
}

export interface WeekCompletion {
  id: string;
  activityId: string;
  weekStartDate: string; // ISO date string (YYYY-MM-DD) for Monday of the week
  completed: boolean;
  completedAt?: string;
}

export interface DataStore {
  activities: Activity[];
  completions: WeekCompletion[];
}
