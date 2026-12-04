import type { Expense } from '../types';

export const MAX_AMOUNT_CENTS = 99_999_999;

export function normalizeAmountInput(raw: string): string {
  return raw
    .trim()
    .replace(/[¥￥,\s]/g, '')
    .replace(/[－−—–]/g, '-')
    .replace(/[＋]/g, '+')
    .replace(/[。．]/g, '.');
}

export function parseAmountToCents(raw: string): number | null {
  const normalized = normalizeAmountInput(raw);
  if (!normalized) {
    return null;
  }

  const match = /^([+-])?(?:(\d+)(?:\.(\d{0,2}))?|\.(\d{1,2}))$/.exec(normalized);
  if (!match) {
    return null;
  }

  const sign = match[1] === '-' ? -1 : 1;
  const wholePart = match[2] ?? '0';
  const fracPart = (match[3] ?? match[4] ?? '').padEnd(2, '0');

  if (wholePart.length > 9) {
    return null;
  }

  const whole = Number.parseInt(wholePart, 10);
  const frac = Number.parseInt(fracPart, 10);
  const absCents = whole * 100 + frac;

  if (!Number.isSafeInteger(absCents) || absCents <= 0 || absCents > MAX_AMOUNT_CENTS) {
    return null;
  }

  return sign * absCents;
}

export function formatCentsNumber(cents: number): string {
  const safeCents = Math.trunc(cents);
  if (safeCents === 0) {
    return '0';
  }

  const isNegative = safeCents < 0;
  const abs = Math.abs(safeCents);
  const yuan = Math.floor(abs / 100);
  const rem = abs % 100;

  let decimalText = '';
  if (rem !== 0) {
    decimalText = rem % 10 === 0 ? `.${rem / 10}` : `.${String(rem).padStart(2, '0')}`;
  }

  return `${isNegative ? '-' : ''}${yuan}${decimalText}`;
}

export function formatCents(cents: number): string {
  const safeCents = Math.trunc(cents);
  if (safeCents === 0) {
    return '¥0';
  }
  const absText = formatCentsNumber(Math.abs(safeCents));
  return safeCents < 0 ? `-¥${absText}` : `¥${absText}`;
}

export function sumExpensesCents(expenses: readonly Expense[]): number {
  return expenses.reduce((sum, item) => sum + Math.trunc(item.amountCents), 0);
}

export function toggleSignInInput(raw: string): string {
  const normalized = normalizeAmountInput(raw);
  if (!normalized) {
    return '-';
  }
  if (normalized === '-') {
    return '';
  }
  if (normalized.startsWith('-')) {
    return normalized.slice(1);
  }
  if (normalized.startsWith('+')) {
    return `-${normalized.slice(1)}`;
  }
  return `-${normalized}`;
}

export function sanitizeLiveAmountInput(raw: string): string {
  const normalized = raw
    .replace(/[－−—–]/g, '-')
    .replace(/[。．]/g, '.')
    .replace(/[^\d.-]/g, '');

  let result = '';
  let hasDot = false;
  let decimals = 0;

  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    if (ch === '-') {
      if (i === 0 && !result.includes('-')) {
        result += ch;
      }
      continue;
    }
    if (ch === '.') {
      if (!hasDot) {
        hasDot = true;
        result += ch;
      }
      continue;
    }
    if (hasDot) {
      if (decimals < 2) {
        result += ch;
        decimals += 1;
      }
    } else {
      result += ch;
    }
  }

  return result;
}
