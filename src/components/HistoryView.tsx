import { ChevronLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Bill } from '../types';
import { formatCents, sumExpensesCents } from '../utils/money';

interface HistoryViewProps {
  bills: Bill[];
  activeBillId: string | null;
  onBack: () => void;
  onSelectBill: (billId: string) => void;
  onOpenCreateBill: () => void;
  onRequestRenameBill: (bill: Bill) => void;
  onRequestDeleteBill: (bill: Bill) => void;
}

export function HistoryView({
  bills,
  activeBillId,
  onBack,
  onSelectBill,
  onOpenCreateBill,
  onRequestRenameBill,
  onRequestDeleteBill,
}: HistoryViewProps) {
  return (
    <>
      <header className="top-bar">
        <div className="top-bar-left">
          {activeBillId ? (
            <button
              type="button"
              className="icon-back-btn"
              aria-label="返回当前账单"
              onClick={onBack}
            >
              <ChevronLeft size={22} strokeWidth={2} />
            </button>
          ) : null}
          <h1 className="top-bar-title">历史账单</h1>
        </div>
        <button type="button" className="primary-pill-btn" onClick={onOpenCreateBill}>
          <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
          <span>新建账单</span>
        </button>
      </header>

      <main className="history-scroll" aria-label="全部账单">
        {bills.length === 0 ? (
          <div className="expense-empty">还没有账单，点击右上角新建一个吧</div>
        ) : (
          <ul className="bill-card-list">
            {bills.map((bill) => {
              const totalCents = sumExpensesCents(bill.expenses);
              const isActive = bill.id === activeBillId;

              return (
                <li key={bill.id} className={`bill-card${isActive ? ' is-active' : ''}`}>
                  <button
                    type="button"
                    className="bill-card-main"
                    onClick={() => onSelectBill(bill.id)}
                  >
                    <span className="bill-card-name-wrap">
                      {isActive ? <span className="active-dot" aria-hidden="true" /> : null}
                      <span className="bill-card-name">{bill.name}</span>
                    </span>
                    <span
                      className={`bill-card-total tabular${totalCents < 0 ? ' is-refund' : ''}`}
                    >
                      {formatCents(totalCents)}
                    </span>
                  </button>

                  <div className="bill-card-actions">
                    <button
                      type="button"
                      className="card-icon-btn"
                      aria-label={`重命名账单 ${bill.name}`}
                      onClick={() => onRequestRenameBill(bill)}
                    >
                      <Pencil size={16} strokeWidth={2} />
                    </button>
                    <button
                      type="button"
                      className="card-icon-btn is-danger"
                      aria-label={`删除账单 ${bill.name}`}
                      onClick={() => onRequestDeleteBill(bill)}
                    >
                      <Trash2 size={16} strokeWidth={2} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </>
  );
}
