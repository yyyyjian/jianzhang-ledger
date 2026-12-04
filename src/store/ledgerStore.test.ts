import { describe, expect, it } from 'vitest';
import {
  addExpense,
  createBill,
  deleteBill,
  deleteExpense,
  loadBills,
  parsePersistedLedger,
  renameBill,
  saveBills,
  serializeBills,
  updateExpense,
  type StorageLike,
} from './ledgerStore';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe('ledgerStore', () => {
  it('prepends newest bills and preserves insertion order for expenses', () => {
    const first = createBill([], '11月生活费', 1000);
    expect(first).not.toBeNull();
    const second = createBill(first!.bills, '12月生活费', 2000);
    expect(second).not.toBeNull();

    expect(second!.bills.map((b) => b.name)).toEqual(['12月生活费', '11月生活费']);

    const after1 = addExpense(second!.bills, first!.created.id, '食堂午饭', 1500);
    const after2 = addExpense(after1!.bills, first!.created.id, '室友AA回款', -500);

    const oldBill = after2!.bills.find((b) => b.id === first!.created.id)!;
    expect(oldBill.expenses.map((e) => [e.purpose, e.amountCents])).toEqual([
      ['食堂午饭', 1500],
      ['室友AA回款', -500],
    ]);
  });

  it('supports renaming, editing in place, and deleting bills and expenses', () => {
    const created = createBill([], '初始账单', 1000)!;
    const renamed = renameBill(created.bills, created.created.id, '十二月生活费')!;
    expect(renamed[0].name).toBe('十二月生活费');

    const added = addExpense(renamed, created.created.id, '奶茶', 1800)!;
    const updated = updateExpense(
      added.bills,
      created.created.id,
      added.created.id,
      '霸王茶姬',
      1650,
    )!;
    expect(updated[0].expenses[0].purpose).toBe('霸王茶姬');
    expect(updated[0].expenses[0].amountCents).toBe(1650);

    const afterDeleteExpense = deleteExpense(updated, created.created.id, added.created.id);
    expect(afterDeleteExpense[0].expenses).toHaveLength(0);

    const afterDeleteBill = deleteBill(afterDeleteExpense, created.created.id);
    expect(afterDeleteBill).toHaveLength(0);
  });

  it('persists and reloads bills safely from storage and handles corruption', () => {
    const storage = createMemoryStorage();
    const created = createBill([], '12月账单', 1000)!;
    const withExpense = addExpense(created.bills, created.created.id, '晚饭', 1450)!;

    expect(saveBills(withExpense.bills, storage)).toBe(true);
    const loaded = loadBills(storage);
    expect(loaded).toEqual(withExpense.bills);

    storage.setItem('jianzhang_ledger_v1', '{broken json');
    expect(loadBills(storage)).toEqual([]);
  });

  it('distinguishes empty persisted ledger from missing or corrupt payloads', () => {
    expect(parsePersistedLedger(null)).toBeNull();
    expect(parsePersistedLedger('{bad')).toBeNull();
    expect(parsePersistedLedger(serializeBills([]))).toEqual([]);
  });
});
