export interface LoanWeeklyAccount {
  typeId: number; label: string; balance: number; principalMinimum: number;
  interestDue: number; credit: number; creditUsed: number; interestSuggested: number;
  principalRate: number; interestRate: number;
  weeks: { date: string; openingBalance: number; principalMinimum: number;
    principalPending: number; interestDue: number; interestPending: number }[];
}
export interface LoanWeeklySummary {
  enabled: boolean; startDate: string; date: string; accounts: LoanWeeklyAccount[];
}
