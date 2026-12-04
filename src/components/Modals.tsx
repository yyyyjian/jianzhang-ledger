import { useEffect, useState } from 'react';
import type { Bill, Expense } from '../types';
import {
  formatCentsNumber,
  parseAmountToCents,
  sanitizeLiveAmountInput,
  toggleSignInInput,
} from '../utils/money';

interface BillNameModalProps {
  title: string;
  initialName: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: (name: string) => void;
}

export function BillNameModal({
  title,
  initialName,
  confirmLabel,
  onCancel,
  onConfirm,
}: BillNameModalProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('账单名称不能为空');
      return;
    }
    onConfirm(trimmed);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div className="modal-card">
        <h2 className="modal-title">{title}</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-fields">
            <input
              type="text"
              className="field-input"
              placeholder="输入账单名称"
              aria-label="账单名称"
              value={name}
              maxLength={40}
              autoFocus
              onChange={(event) => {
                setName(event.target.value);
                if (error) {
                  setError('');
                }
              }}
            />
          </div>
          {error ? (
            <p className="modal-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="modal-footer">
            <div className="modal-footer-right">
              <button type="button" className="modal-btn modal-btn-cancel" onClick={onCancel}>
                取消
              </button>
              <button type="submit" className="modal-btn modal-btn-primary">
                {confirmLabel}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface EditExpenseModalProps {
  expense: Expense;
  onCancel: () => void;
  onSave: (purpose: string, amountCents: number) => void;
  onDelete: () => void;
}

export function EditExpenseModal({
  expense,
  onCancel,
  onSave,
  onDelete,
}: EditExpenseModalProps) {
  const [purpose, setPurpose] = useState(expense.purpose);
  const [amountText, setAmountText] = useState(formatCentsNumber(expense.amountCents));
  const [error, setError] = useState('');

  const isNegativeInput = amountText.trim().startsWith('-');

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedPurpose = purpose.trim();
    if (!trimmedPurpose) {
      setError('消费用处不能为空');
      return;
    }
    const cents = parseAmountToCents(amountText);
    if (cents === null) {
      setError('请输入有效金额（最多两位小数，支持负数）');
      return;
    }
    onSave(trimmedPurpose, cents);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="编辑消费"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div className="modal-card">
        <h2 className="modal-title">编辑消费</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-fields">
            <label className="modal-field-label">
              <span>用处</span>
              <input
                type="text"
                className="field-input"
                value={purpose}
                maxLength={60}
                autoFocus
                onChange={(event) => {
                  setPurpose(event.target.value);
                  if (error) {
                    setError('');
                  }
                }}
              />
            </label>

            <label className="modal-field-label">
              <span>金额</span>
              <div className="amount-input-group modal-amount-group">
                <button
                  type="button"
                  className={`sign-toggle-btn${isNegativeInput ? ' is-negative' : ''}`}
                  aria-label="切换正负号"
                  onClick={() => {
                    setAmountText((prev) => toggleSignInInput(prev));
                    if (error) {
                      setError('');
                    }
                  }}
                >
                  {isNegativeInput ? '−' : '±'}
                </button>
                <input
                  type="text"
                  inputMode="decimal"
                  className="amount-bare-input tabular"
                  value={amountText}
                  maxLength={12}
                  onChange={(event) => {
                    setAmountText(sanitizeLiveAmountInput(event.target.value));
                    if (error) {
                      setError('');
                    }
                  }}
                />
              </div>
            </label>
          </div>

          {error ? (
            <p className="modal-error" role="alert">
              {error}
            </p>
          ) : null}

          <div className="modal-footer">
            <button
              type="button"
              className="modal-btn modal-btn-danger-ghost"
              onClick={onDelete}
            >
              删除
            </button>
            <div className="modal-footer-right">
              <button type="button" className="modal-btn modal-btn-cancel" onClick={onCancel}>
                取消
              </button>
              <button type="submit" className="modal-btn modal-btn-primary">
                保存
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ConfirmDeleteBillModalProps {
  bill: Bill;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteBillModal({
  bill,
  onCancel,
  onConfirm,
}: ConfirmDeleteBillModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="确认删除账单"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div className="modal-card">
        <h2 className="modal-title">删除「{bill.name}」？</h2>
        <p className="modal-desc">该账单内的全部消费记录将一并删除，删除后无法恢复。</p>
        <div className="modal-footer">
          <div className="modal-footer-right">
            <button type="button" className="modal-btn modal-btn-cancel" onClick={onCancel}>
              取消
            </button>
            <button type="button" className="modal-btn modal-btn-danger" onClick={onConfirm}>
              确认删除
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
