import { AdministrativeSummary } from '../interfaces/administrative-summary';
import { PaymentLine } from '../interfaces/payment-line';

export const ADMINISTRATIVE_LABEL = 'Administrativo';
export function isAdministrative(title: string): boolean {
  return title.trim().toLowerCase() === 'administrativo';
}

// Replace, never add to, the legacy $1 line for tracked members.
export function synchronizeAdministrative(lines: PaymentLine[], summary: AdministrativeSummary | null): PaymentLine[] {
  if (!summary?.tracked) return lines;
  const other = lines.filter(line => !isAdministrative(line.paymentTitle));
  if (summary.outstanding <= 0) return other;
  return [...other.filter(line => line.paymentTitle || other.length > 1), {
    paymentTitle: ADMINISTRATIVE_LABEL, amount: Number(summary.outstanding),
    totalCost: Number(summary.outstanding), defaultPaymentsCount: 1, reason: '',
    automaticAdministrativeLine: true,
  }];
}
