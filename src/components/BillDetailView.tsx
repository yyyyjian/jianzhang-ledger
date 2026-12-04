import { useEffect, useRef, useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Bill, Expense } from '../types';
import {
  formatCents,
  parseAmountToCents,
  sanitizeLiveAmountInput,
  sumExpensesCents,
  toggleSignInInput,
} from '../utils/money';

interface BillDetailViewProps {
  bill: Bill;
  onOpenHistory: () => void;
  onAddExpense: (purpose: string, amountCents: number) => void;
  onSelectExpense: (expense: Expense) => void;
}

export function BillDetailView({
  bill,
  onOpenHistory,
  onAddExpense,
  onSelectExpense,
}: BillDetailViewProps) {
  const [purpose, setPurpose] = useState('');
  const [amountText, setAmountText] = useState('');
  const [error, setError] = useState('');

  const purposeInputRef = useRef<HTMLInputElement>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef<number>(bill.expenses.length);
  const prevBillIdRef = useRef<string>(bill.id);

  const totalCents = sumExpensesCents(bill.expenses);
  const isNegativeInput = amountText.trim().startsWith('-');

  useEffect(() => {
    if (prevBillIdRef.current !== bill.id) {
      prevBillIdRef.current = bill.id;
      prevCountRef.current = bill.expenses.length;
      setError('');
      return;
    }

    if (bill.expenses.length > prevCountRef.current) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    prevCountRef.current = bill.expenses.length;
  }, [bill.id, bill.expenses.length]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedPurpose = purpose.trim();
    if (!trimmedPurpose) {
      setError('请填写消费用处');
      purposeInputRef.current?.focus();
      return;
    }

    const cents = parseAmountToCents(amountText);
    if (cents === null) {
      setError('请输入有效金额（最多两位小数，支持负数冲抵）');
      amountInputRef.current?.focus();
      return;
    }

    onAddExpense(trimmedPurpose, cents);
    setPurpose('');
    setAmountText('');
    setError('');
    purposeInputRef.current?.focus();
  };

  const handlePurposeKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !amountText.trim()) {
      event.preventDefault();
      amountInputRef.current?.focus();
    }
  };

  const handleToggleSign = () => {
    setAmountText((prev) => toggleSignInInput(prev));
    if (error) {
      setError('');
    }
    amountInputRef.current?.focus();
  };

  return (
    <>
      <header className="top-bar">
        <h1 className="top-bar-title" title={bill.name}>
          {bill.name}
        </h1>
        <button type="button" className="ghost-btn" onClick={onOpenHistory}>
          <BookOpen size={15} strokeWidth={2} aria-hidden="true" />
          <span>历史账单</span>
        </button>
      </header>

      <section className="bill-summary" aria-label="账单汇总">
        <div className="summary-label">共消费</div>
        <p className={`summary-total tabular${totalCents < 0 ? ' is-refund' : ''}`}>
          {formatCents(totalCents)}
        </p>
      </section>

      <main className="expense-sheet" aria-label="消费明细">
        {bill.expenses.length === 0 ? (
          <div className="expense-empty">暂无消费记录，在下方记第一笔吧</div>
        ) : (
          <ul className="expense-list">
            {bill.expenses.map((expense) => (
              <li key={expense.id} className="expense-item">
                <button
                  type="button"
                  className="expense-row"
                  onClick={() => onSelectExpense(expense)}
                >
                  <span className="expense-purpose">{expense.purpose}</span>
                  <span
                    className={`expense-amount tabular${expense.amountCents < 0 ? ' is-refund' : ''}`}
                  >
                    {formatCents(expense.amountCents)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div ref={listEndRef} />
      </main>

      <footer className="composer-dock">
        {error ? (
          <p className="composer-error" role="alert">
            {error}
          </p>
        ) : null}
        <form className="composer-form" onSubmit={handleSubmit} noValidate>
          <input
            ref={purposeInputRef}
            type="text"
            className="field-input composer-purpose"
            placeholder="用处"
            aria-label="消费用处"
            value={purpose}
            maxLength={60}
            enterKeyHint="next"
            onChange={(event) => {
              setPurpose(event.target.value);
              if (error) {
                setError('');
              }
            }}
            onKeyDown={handlePurposeKeyDown}
          />

          <div className="amount-input-group">
            <button
              type="button"
              className={`sign-toggle-btn${isNegativeInput ? ' is-negative' : ''}`}
              aria-label="切换正负号"
              title="切换正负（负数用于退款/AA冲抵）"
              onClick={handleToggleSign}
            >
              {isNegativeInput ? '−' : '±'}
            </button>
            <input
              ref={amountInputRef}
              type="text"
              inputMode="decimal"
              className="amount-bare-input tabular"
              placeholder="金额"
              aria-label="消费金额"
              value={amountText}
              maxLength={12}
              enterKeyHint="done"
              onChange={(event) => {
                setAmountText(sanitizeLiveAmountInput(event.target.value));
                if (error) {
                  setError('');
                }
              }}
            />
          </div>

          <button type="submit" className="composer-submit">
            添加
          </button>
        </form>
      </footer>
    </>
  );
}
