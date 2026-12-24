import { Loan } from '../interfaces/loan';

export type LoanCategory = 'P1' | 'P2' | 'EXT';
export const LOAN_CATEGORY_LABELS: Record<LoanCategory, string> = {
  P1: 'Préstamos 1', P2: 'Préstamos 2', EXT: 'Externos',
};
export interface ActiveLoanGroup {
  key: string;
  name: string;
  numberId: string;
  loans: Loan[];
  balanceCents: number;
}

// Matches the categories already used by the dashboard balances.
export function normalizeLoanCategory(name: string): LoanCategory | '' {
  switch (name.trim().toLowerCase()) {
    case 'préstamos1': case 'prestamos1': return 'P1';
    case 'préstamos2': case 'prestamos2': return 'P2';
    case 'externos': return 'EXT';
    default: return '';
  }
}

export function balanceCents(loan: Loan): number {
  const amount = Number(loan.loanBalance);
  return Number.isFinite(amount) ? Math.round(amount * 100) : 0;
}

function searchable(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}

export function groupActiveLoans(loans: readonly Loan[], category: LoanCategory, query = ''): ActiveLoanGroup[] {
  const groups = new Map<string, ActiveLoanGroup>();
  const search = searchable(query);
  for (const loan of loans) {
    if (normalizeLoanCategory(loan.loanTypeName || '') !== category || balanceCents(loan) <= 0) continue;
    const name = loan.associateName?.trim() || 'Nombre no disponible';
    const numberId = String(loan.numberId || '').trim();
    if (search && !searchable(`${name} ${numberId}`).includes(search)) continue;
    const key = numberId || (loan.userId != null ? `user:${loan.userId}` : `loan:${loan.loanId}`);
    let group = groups.get(key);
    if (!group) {
      group = { key, name, numberId, loans: [], balanceCents: 0 };
      groups.set(key, group);
    }
    group.loans.push(loan);
    group.balanceCents += balanceCents(loan);
  }
  return [...groups.values()].map(group => ({ ...group,
    loans: [...group.loans].sort((a, b) => (a.startDate || '').localeCompare(b.startDate || '')
      || (a.loanId || 0) - (b.loanId || 0)),
  })).sort((a, b) => a.name.localeCompare(b.name, 'es') || a.key.localeCompare(b.key));
}
