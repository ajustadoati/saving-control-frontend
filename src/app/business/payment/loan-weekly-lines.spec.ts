import { LoanWeeklySummary, LoanWeeklyAccount } from '../interfaces/loan-weekly-summary';
import { PaymentLine } from '../interfaces/payment-line';
import { synchronizeWeeklyLoans, weeklyLoanKind } from './loan-weekly-lines';

const line=(paymentTitle: string,amount=1): PaymentLine =>
  ({paymentTitle,amount,totalCost:amount,defaultPaymentsCount:1,reason:''});
const summary=(accounts: Partial<LoanWeeklyAccount>[],enabled=true): LoanWeeklySummary =>
  ({enabled,startDate:'2026-12-23',date:'2026-12-23',accounts:accounts as LoanWeeklyAccount[]});

describe('weekly loan lines',()=>{
  it('replaces manual defaults without duplicating them and preserves external loans',()=>{
    const result=synchronizeWeeklyLoans([line('Interés de préstamo'),line('Abono a préstamo'),
      line('Abono a préstamo'),line('Abono préstamo externo',20),line('Administrativo')],
      summary([{typeId:1,principalMinimum:24.6,interestSuggested:7}]));
    expect(result.map(p=>p.paymentTitle)).toEqual(['Abono préstamo externo','Administrativo','Abono a préstamo','Interés de préstamo']);
    expect(result.slice(-2).map(p=>p.amount)).toEqual([24.6,7]);
  });
  it('does not charge interest covered by previous rounding credit',()=>{
    const result=synchronizeWeeklyLoans([line('Interés préstamos 2')],summary([{typeId:2,principalMinimum:2,interestSuggested:0}]));
    expect(result.map(p=>p.paymentTitle)).toEqual(['Abono préstamos 2']);
  });
  it('preserves configured lines when the payment date predates rollout',()=>{
    const lines=[line('Interés de préstamo',5)];
    expect(synchronizeWeeklyLoans(lines,summary([],false))).toEqual(lines);
  });
  it('does not confuse external or sharing payment types with P1/P2',()=>{
    expect(weeklyLoanKind('Interés préstamo externo')).toBe(null);
    expect(weeklyLoanKind('Abono a préstamo compartir')).toBe(null);
    expect(weeklyLoanKind('Abono préstamos 2')).toEqual({typeId:2,principal:true});
  });
  it('restores configured loan defaults when returning to a date before rollout',()=>{
    const configured=[line('Abono préstamos 2',1),line('Administrativo',1)];
    const future=synchronizeWeeklyLoans(configured,summary([{typeId:2,principalMinimum:40,interestSuggested:10}]));
    const previous=synchronizeWeeklyLoans(future,summary([],false),configured);
    expect(previous.map(p=>[p.paymentTitle,p.amount])).toEqual([['Administrativo',1],['Abono préstamos 2',1]]);
    expect(previous.some(p=>p.automaticLoanLine)).toBe(false);
  });
});
