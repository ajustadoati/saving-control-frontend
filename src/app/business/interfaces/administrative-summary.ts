export interface AdministrativeSummary {
  tracked: boolean;
  startDate: string | null;
  asOf: string;
  weeklyAmount: number;
  outstanding: number;
  pendingWeeks: number;
  overdue: number;
  weeks: { date: string; paid: number; pending: number }[];
}
