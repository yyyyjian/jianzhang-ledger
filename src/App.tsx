import { useEffect, useRef, useState } from 'react';
import type { Bill, Expense } from './types';
import {
  addExpense,
  createBill,
  deleteBill,
  deleteExpense,
  loadBills,
  renameBill,
  saveBills,
  updateExpense,
} from './store/ledgerStore';
import {
  isNativeApp,
  loadNativeBills,
  saveNativeBills,
} from './store/nativeStorage';
import {
  loadWebIdbBills,
  requestDurableWebStorage,
  saveWebIdbBills,
} from './store/webIdbStorage';
import { setupNativeChrome } from './utils/nativeChrome';
import {
  registerOfflineServiceWorker,
  setupViewportHeightSync,
} from './utils/pwa';
import { BillDetailView } from './components/BillDetailView';
import { HistoryView } from './components/HistoryView';
import { EmptyWelcomeView } from './components/EmptyWelcomeView';
import {
  BillNameModal,
  ConfirmDeleteBillModal,
  EditExpenseModal,
} from './components/Modals';

type ViewMode = 'bill' | 'history';

export function App() {
  const [bills, setBills] = useState<Bill[]>(() => loadBills());
  const [activeBillId, setActiveBillId] = useState<string | null>(() => {
    const initial = loadBills();
    return initial[0]?.id ?? null;
  });
  const [isHydratingNative, setIsHydratingNative] = useState<boolean>(
    () => isNativeApp() && loadBills().length === 0,
  );
  const [view, setView] = useState<ViewMode>('bill');

  const hasUserMutatedRef = useRef(false);

  const [isCreatingBill, setIsCreatingBill] = useState(false);
  const [renamingBill, setRenamingBill] = useState<Bill | null>(null);
  const [deletingBill, setDeletingBill] = useState<Bill | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  useEffect(() => {
    registerOfflineServiceWorker();
    if (!isNativeApp()) {
      requestDurableWebStorage();
    }
    const cleanChrome = setupNativeChrome();
    const cleanViewport = setupViewportHeightSync();
    return () => {
      cleanChrome();
      cleanViewport();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const backupBills = isNativeApp()
        ? await loadNativeBills()
        : await loadWebIdbBills();

      if (cancelled || hasUserMutatedRef.current) {
        if (!cancelled) {
          setIsHydratingNative(false);
        }
        return;
      }

      if (backupBills !== null) {
        const localBills = loadBills();
        if (localBills.length === 0 && backupBills.length > 0) {
          setBills(backupBills);
          setActiveBillId(backupBills[0]?.id ?? null);
          saveBills(backupBills);
        } else if (isNativeApp()) {
          setBills(backupBills);
          setActiveBillId((prev) =>
            prev && backupBills.some((bill) => bill.id === prev)
              ? prev
              : (backupBills[0]?.id ?? null),
          );
          saveBills(backupBills);
        }
      } else {
        const localBills = loadBills();
        if (localBills.length > 0) {
          if (isNativeApp()) {
            void saveNativeBills(localBills);
          } else {
            void saveWebIdbBills(localBills);
          }
        }
      }
      setIsHydratingNative(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      if (isCreatingBill || renamingBill || deletingBill || editingExpense) {
        setIsCreatingBill(false);
        setRenamingBill(null);
        setDeletingBill(null);
        setEditingExpense(null);
        return;
      }
      if (view === 'history' && bills.length > 0) {
        setView('bill');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [view, bills.length, isCreatingBill, renamingBill, deletingBill, editingExpense]);

  const commitBills = (nextBills: Bill[]) => {
    hasUserMutatedRef.current = true;
    setBills(nextBills);
    saveBills(nextBills);
    if (isNativeApp()) {
      void saveNativeBills(nextBills);
    } else {
      void saveWebIdbBills(nextBills);
    }
  };

  const activeBill =
    bills.find((bill) => bill.id === activeBillId) ?? bills[0] ?? null;

  const handleOpenHistory = () => {
    window.history.pushState({ view: 'history' }, '');
    setView('history');
  };

  const handleBackToBill = () => {
    setView('bill');
  };

  const handleCreateBill = (name: string) => {
    const result = createBill(bills, name);
    if (!result) {
      return;
    }
    commitBills(result.bills);
    setActiveBillId(result.created.id);
    setIsCreatingBill(false);
    setView('bill');
  };

  const handleSelectBill = (billId: string) => {
    setActiveBillId(billId);
    setView('bill');
  };

  const handleRenameBill = (nextName: string) => {
    if (!renamingBill) {
      return;
    }
    const next = renameBill(bills, renamingBill.id, nextName);
    if (next) {
      commitBills(next);
    }
    setRenamingBill(null);
  };

  const handleConfirmDeleteBill = () => {
    if (!deletingBill) {
      return;
    }
    const next = deleteBill(bills, deletingBill.id);
    commitBills(next);

    if (deletingBill.id === activeBill?.id) {
      setActiveBillId(next[0]?.id ?? null);
    }
    if (next.length === 0) {
      setView('bill');
    }
    setDeletingBill(null);
  };

  const handleAddExpense = (purpose: string, amountCents: number) => {
    if (!activeBill) {
      return;
    }
    const result = addExpense(bills, activeBill.id, purpose, amountCents);
    if (result) {
      commitBills(result.bills);
    }
  };

  const handleSaveExpense = (purpose: string, amountCents: number) => {
    if (!activeBill || !editingExpense) {
      return;
    }
    const next = updateExpense(
      bills,
      activeBill.id,
      editingExpense.id,
      purpose,
      amountCents,
    );
    if (next) {
      commitBills(next);
    }
    setEditingExpense(null);
  };

  const handleDeleteExpense = () => {
    if (!activeBill || !editingExpense) {
      return;
    }
    const next = deleteExpense(bills, activeBill.id, editingExpense.id);
    commitBills(next);
    setEditingExpense(null);
  };

  if (isHydratingNative) {
    return <div className="app-shell" aria-busy="true" />;
  }

  return (
    <div className="app-shell">
      {bills.length === 0 ? (
        <EmptyWelcomeView onCreateFirstBill={handleCreateBill} />
      ) : view === 'history' ? (
        <HistoryView
          bills={bills}
          activeBillId={activeBill?.id ?? null}
          onBack={handleBackToBill}
          onSelectBill={handleSelectBill}
          onOpenCreateBill={() => setIsCreatingBill(true)}
          onRequestRenameBill={setRenamingBill}
          onRequestDeleteBill={setDeletingBill}
        />
      ) : activeBill ? (
        <BillDetailView
          bill={activeBill}
          onOpenHistory={handleOpenHistory}
          onAddExpense={handleAddExpense}
          onSelectExpense={setEditingExpense}
        />
      ) : null}

      {isCreatingBill ? (
        <BillNameModal
          title="新建账单"
          initialName=""
          confirmLabel="创建"
          onCancel={() => setIsCreatingBill(false)}
          onConfirm={handleCreateBill}
        />
      ) : null}

      {renamingBill ? (
        <BillNameModal
          title="重命名账单"
          initialName={renamingBill.name}
          confirmLabel="保存"
          onCancel={() => setRenamingBill(null)}
          onConfirm={handleRenameBill}
        />
      ) : null}

      {editingExpense ? (
        <EditExpenseModal
          expense={editingExpense}
          onCancel={() => setEditingExpense(null)}
          onSave={handleSaveExpense}
          onDelete={handleDeleteExpense}
        />
      ) : null}

      {deletingBill ? (
        <ConfirmDeleteBillModal
          bill={deletingBill}
          onCancel={() => setDeletingBill(null)}
          onConfirm={handleConfirmDeleteBill}
        />
      ) : null}
    </div>
  );
}

export default App;
