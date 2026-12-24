import { Loan } from '../interfaces/loan';
import { balanceCents, groupActiveLoans, normalizeLoanCategory } from './active-loans';

const loan = (id: number, overrides: Partial<Loan> = {}): Loan => ({
  loanId: id, userId: 1, numberId: '123', associateName: 'Ana Pérez', loanTypeName: 'Préstamos1',
  loanAmount: 300, loanBalance: 200, interestRate: 0.5, startDate: '2026-12-01', endDate: '', ...overrides,
});

describe('active loan dashboard query', () => {
  it('uses the existing dashboard categories and excludes sharing', () => {
    expect(normalizeLoanCategory(' Préstamos1 ')).toBe('P1');
    expect(normalizeLoanCategory('PRESTAMOS2')).toBe('P2');
    expect(normalizeLoanCategory('Externos')).toBe('EXT');
    expect(normalizeLoanCategory('Compartir')).toBe('');
  });
  it('shows only outstanding loans from the requested category', () => {
    const data=[loan(1),loan(2,{loanBalance:0}),loan(3,{loanBalance:-2}),
      loan(4,{loanTypeName:'Préstamos2'}),loan(5,{loanBalance:NaN})];
    expect(groupActiveLoans(data,'P1')[0].loans.map(l=>l.loanId)).toEqual([1]);
  });
  it('groups multiple loans per associate without replacing their individual balances', () => {
    const group=groupActiveLoans([loan(1),loan(2,{loanBalance:50})],'P1')[0];
    expect(group.loans.length).toBe(2);expect(group.balanceCents).toBe(25000);
  });
  it('does not merge associates with identical names but different identifiers', () => {
    expect(groupActiveLoans([loan(1),loan(2,{userId:2,numberId:'456'})],'P1').length).toBe(2);
  });
  it('searches names without accents or case sensitivity', () => {
    expect(groupActiveLoans([loan(1)],'P1','  PEREZ  ').length).toBe(1);
  });
  it('searches partial identity numbers', () => {
    expect(groupActiveLoans([loan(1)],'P1','23').length).toBe(1);
    expect(groupActiveLoans([loan(1)],'P1','99').length).toBe(0);
  });
  it('orders loan detail oldest first, using ID to break date ties', () => {
    const group=groupActiveLoans([loan(3),loan(2),loan(1,{startDate:'2026-11-01'})],'P1')[0];
    expect(group.loans.map(l=>l.loanId)).toEqual([1,2,3]);
  });
  it('sums cents without floating point drift', () => {
    expect(groupActiveLoans([loan(1,{loanBalance:0.1}),loan(2,{loanBalance:0.2})],'P1')[0].balanceCents).toBe(30);
    expect(balanceCents(loan(1,{loanBalance:1218.4}))).toBe(121840);
  });
  it('does not mutate the source array or loan records', () => {
    const data=Object.freeze([Object.freeze(loan(2)),Object.freeze(loan(1))]);
    groupActiveLoans(data,'P1','Ana');
    expect(data.map(l=>l.loanId)).toEqual([2,1]);expect(data[0].loanBalance).toBe(200);
  });
  it('shows empty results without creating fake debt', () => {
    expect(groupActiveLoans([],'EXT')).toEqual([]);
    expect(groupActiveLoans([loan(1,{loanBalance:0})],'P1')).toEqual([]);
  });
  it('keeps an unfiltered full total available while returning only search matches', () => {
    const data=[loan(1),loan(2,{userId:2,numberId:'456',associateName:'Luis',loanBalance:30})];
    expect(groupActiveLoans(data,'P1').reduce((s,g)=>s+g.balanceCents,0)).toBe(23000);
    expect(groupActiveLoans(data,'P1','Luis')[0].balanceCents).toBe(3000);
  });
  it('falls back to user identity and a readable name if enrichment is unavailable', () => {
    const group=groupActiveLoans([loan(1,{numberId:undefined,associateName:undefined})],'P1')[0];
    expect(group.key).toBe('user:1');expect(group.name).toBe('Nombre no disponible');
  });
});
