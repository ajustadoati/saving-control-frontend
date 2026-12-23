export interface PaymentLine {
  paymentTitle: string;
  amount: number;
  defaultPaymentsCount: number;
  totalCost: number;
  reason: string;
  automaticAdministrativeLine?: boolean;
  automaticLoanLine?: boolean;
  automaticSupplyLine?: boolean;
}
