import type { Bill, Expense, PersistedLedger } from '../types';

export const STORAGE_KEY = 'jianzhang_ledger_v1';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function createId(): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${Date.now().toString(36)}-${randomPart}`;
}

function isValidExpense(value: unknown): value is Expense {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.purpose === 'string' &&
    typeof candidate.amountCents === 'number' &&
    Number.isInteger(candidate.amountCents)
  );
}

function isValidBill(value: unknown): value is Bill {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.name === 'string' &&
    typeof candidate.createdAt === 'number' &&
    Number.isFinite(candidate.createdAt) &&
    Array.isArray(candidate.expenses) &&
    candidate.expenses.every(isValidExpense)
  );
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function parsePersistedLedger(raw: string | null): Bill[] | null {
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }
    const ledger = parsed as Partial<PersistedLedger>;
    if (ledger.version !== 1 || !Array.isArray(ledger.bills)) {
      return null;
    }
    return ledger.bills.filter(isValidBill);
  } catch {
    return null;
  }
}

export function serializeBills(bills: Bill[]): string {
  const payload: PersistedLedger = {
    version: 1,
    bills,
  };
  return JSON.stringify(payload);
}

export function loadBills(storage: StorageLike | null = getDefaultStorage()): Bill[] {
  if (!storage) {
    return [];
  }
  try {
    return parsePersistedLedger(storage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

export function saveBills(bills: Bill[], storage: StorageLike | null = getDefaultStorage()): boolean {
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(STORAGE_KEY, serializeBills(bills));
    return true;
  } catch {
    return false;
  }
}

export function createBill(
  bills: readonly Bill[],
  rawName: string,
  now: number = Date.now(),
): { bills: Bill[]; created: Bill } | null {
  const name = rawName.trim();
  if (!name) {
    return null;
  }
  const created: Bill = {
    id: createId(),
    name,
    createdAt: now,
    expenses: [],
  };
  return {
    bills: [created, ...bills],
    created,
  };
}

export function renameBill(bills: readonly Bill[], billId: string, rawName: string): Bill[] | null {
  const name = rawName.trim();
  if (!name) {
    return null;
  }
  let changed = false;
  const next = bills.map((bill) => {
    if (bill.id !== billId) {
      return bill;
    }
    changed = true;
    return { ...bill, name };
  });
  return changed ? next : null;
}

export function deleteBill(bills: readonly Bill[], billId: string): Bill[] {
  return bills.filter((bill) => bill.id !== billId);
}

export function addExpense(
  bills: readonly Bill[],
  billId: string,
  rawPurpose: string,
  amountCents: number,
): { bills: Bill[]; created: Expense } | null {
  const purpose = rawPurpose.trim();
  if (!purpose || !Number.isInteger(amountCents) || amountCents === 0) {
    return null;
  }
  let created: Expense | null = null;
  const next = bills.map((bill) => {
    if (bill.id !== billId) {
      return bill;
    }
    created = {
      id: createId(),
      purpose,
      amountCents,
    };
    return {
      ...bill,
      expenses: [...bill.expenses, created],
    };
  });
  return created ? { bills: next, created } : null;
}

export function updateExpense(
  bills: readonly Bill[],
  billId: string,
  expenseId: string,
  rawPurpose: string,
  amountCents: number,
): Bill[] | null {
  const purpose = rawPurpose.trim();
  if (!purpose || !Number.isInteger(amountCents) || amountCents === 0) {
    return null;
  }
  let changed = false;
  const next = bills.map((bill) => {
    if (bill.id !== billId) {
      return bill;
    }
    const nextExpenses = bill.expenses.map((expense) => {
      if (expense.id !== expenseId) {
        return expense;
      }
      changed = true;
      return {
        ...expense,
        purpose,
        amountCents,
      };
    });
    return changed ? { ...bill, expenses: nextExpenses } : bill;
  });
  return changed ? next : null;
}

export function deleteExpense(bills: readonly Bill[], billId: string, expenseId: string): Bill[] {
  return bills.map((bill) => {
    if (bill.id !== billId) {
      return bill;
    }
    return {
      ...bill,
      expenses: bill.expenses.filter((expense) => expense.id !== expenseId),
    };
  });
}
