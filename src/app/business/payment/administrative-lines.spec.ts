import { AdministrativeSummary } from '../interfaces/administrative-summary';
import { PaymentLine } from '../interfaces/payment-line';
import { synchronizeAdministrative } from './administrative-lines';

const line = (paymentTitle: string, amount: number): PaymentLine =>
  ({ paymentTitle, amount, totalCost: amount, defaultPaymentsCount: 1, reason: '' });
const summary = (tracked: boolean, outstanding: number) => ({ tracked, outstanding } as AdministrativeSummary);

describe('administrative weekly payment lines', () => {
  it('replaces rather than duplicates the configured payment', () => {
    const lines = synchronizeAdministrative([line('Administrativo', 1), line('Caja de Ahorro', 18)], summary(true, 3));
    expect(lines.map(p => p.paymentTitle)).toEqual(['Caja de Ahorro', 'Administrativo']);
    expect(lines[1].amount).toBe(3);
  });
  it('removes the default charge when all due weeks are already paid', () => {
    expect(synchronizeAdministrative([line('Administrativo', 1)], summary(true, 0))).toEqual([]);
  });
  it('preserves legacy behavior outside the enrolled group', () => {
    const lines = [line('Administrativo', 2)];
    expect(synchronizeAdministrative(lines, summary(false, 0))).toEqual(lines);
  });
});
