export interface Expense {
  id: string;
  purpose: string;
  amountCents: number;
}

export interface Bill {
  id: string;
  name: string;
  createdAt: number;
  expenses: Expense[];
}

export interface PersistedLedger {
  version: 1;
  bills: Bill[];
}
