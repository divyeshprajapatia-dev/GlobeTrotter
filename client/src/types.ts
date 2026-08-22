export type Activity = { id?: string; name: string; category: string; cost: number; durationHours: number; dayNumber: number };
export type Stop = { id?: string; cityName: string; country: string; startDate?: string | null; endDate?: string | null; sectionBudget: number; activities: Activity[] };
export type Trip = { id: string; title: string; description?: string; destination?: string; coverImage?: string; startDate: string; endDate: string; status?: string; totalBudget: number; isPublic: boolean; stops: Stop[]; createdAt?: string };
