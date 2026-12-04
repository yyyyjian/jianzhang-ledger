import { describe, expect, it } from 'vitest';
import {
  formatCents,
  formatCentsNumber,
  parseAmountToCents,
  sanitizeLiveAmountInput,
  sumExpensesCents,
  toggleSignInInput,
} from './money';

describe('money utilities', () => {
  it('parses integers, decimals, and negative refunds without floating-point errors', () => {
    expect(parseAmountToCents('15')).toBe(1500);
    expect(parseAmountToCents('12.5')).toBe(1250);
    expect(parseAmountToCents('19.99')).toBe(1999);
    expect(parseAmountToCents('0.1')).toBe(10);
    expect(parseAmountToCents('.5')).toBe(50);
    expect(parseAmountToCents('-8')).toBe(-800);
    expect(parseAmountToCents('－8。5')).toBe(-850);
    expect(parseAmountToCents('¥12.05')).toBe(1205);
  });

  it('rejects zero, empty, invalid format, and >2 decimals', () => {
    expect(parseAmountToCents('')).toBeNull();
    expect(parseAmountToCents('   ')).toBeNull();
    expect(parseAmountToCents('0')).toBeNull();
    expect(parseAmountToCents('-0.00')).toBeNull();
    expect(parseAmountToCents('12.345')).toBeNull();
    expect(parseAmountToCents('abc')).toBeNull();
    expect(parseAmountToCents('-')).toBeNull();
  });

  it('formats cents by trimming trailing insignificant zeros', () => {
    expect(formatCents(0)).toBe('¥0');
    expect(formatCents(1500)).toBe('¥15');
    expect(formatCents(1250)).toBe('¥12.5');
    expect(formatCents(1205)).toBe('¥12.05');
    expect(formatCents(-800)).toBe('-¥8');
    expect(formatCents(-850)).toBe('-¥8.5');
    expect(formatCents(-805)).toBe('-¥8.05');
    expect(formatCentsNumber(-850)).toBe('-8.5');
  });

  it('sums integer cents accurately for classic float trap values', () => {
    const total = sumExpensesCents([
      { id: '1', purpose: '早餐', amountCents: 10 },
      { id: '2', purpose: '水', amountCents: 20 },
      { id: '3', purpose: 'AA退回', amountCents: -5 },
    ]);
    expect(total).toBe(25);
    expect(formatCents(total)).toBe('¥0.25');
  });

  it('toggles sign cleanly for mobile keyboards', () => {
    expect(toggleSignInInput('')).toBe('-');
    expect(toggleSignInInput('-')).toBe('');
    expect(toggleSignInInput('12.5')).toBe('-12.5');
    expect(toggleSignInInput('-12.5')).toBe('12.5');
  });

  it('sanitizes live input while preserving valid negative decimal shapes', () => {
    expect(sanitizeLiveAmountInput('12.345')).toBe('12.34');
    expect(sanitizeLiveAmountInput('－8。50')).toBe('-8.50');
    expect(sanitizeLiveAmountInput('1-2.3.4')).toBe('12.34');
  });
});
