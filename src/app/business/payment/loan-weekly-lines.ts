import { LoanWeeklySummary } from '../interfaces/loan-weekly-summary';
import { PaymentLine } from '../interfaces/payment-line';

export const WEEKLY_LOAN_NAMES = [
  { typeId: 1, principal: 'Abono a préstamo', interest: 'Interés de préstamo' },
  { typeId: 2, principal: 'Abono préstamos 2', interest: 'Interés préstamos 2' },
];
export function weeklyLoanKind(name: string): { typeId: number; principal: boolean } | null {
  const normalized = name.trim().toLocaleLowerCase();
  for (const entry of WEEKLY_LOAN_NAMES) {
    if (normalized === entry.principal.toLocaleLowerCase()) return { typeId: entry.typeId, principal: true };
    if (normalized === entry.interest.toLocaleLowerCase()) return { typeId: entry.typeId, principal: false };
  }
  return null;
}
export function synchronizeWeeklyLoans(lines: PaymentLine[], summary: LoanWeeklySummary | null,
  configured: PaymentLine[] = []): PaymentLine[] {
  if (!summary?.enabled) {
    if (!summary || !lines.some(line => line.automaticLoanLine)) return lines;
    // Returning to a pre-rollout date must not retain the future automatic quotas.
    return [...lines.filter(line => !weeklyLoanKind(line.paymentTitle)),
      ...configured.filter(line => !!weeklyLoanKind(line.paymentTitle)).map(line => ({ ...line }))];
  }
  const result = lines.filter(line => !weeklyLoanKind(line.paymentTitle));
  for (const account of summary.accounts) {
    const names = WEEKLY_LOAN_NAMES.find(n => n.typeId === account.typeId)!;
    for (const [title, amount] of [[names.principal, account.principalMinimum],
      [names.interest, account.interestSuggested]] as [string, number][]) {
      if (amount > 0) result.push({ paymentTitle: title, amount, totalCost: amount,
        defaultPaymentsCount: 1, reason: '', automaticLoanLine: true });
    }
  }
  return result.length > 1 ? result.filter(line => !!line.paymentTitle) : result;
}
