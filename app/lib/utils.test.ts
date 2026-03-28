import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { formatDate, formatDateDDMMYYYY, formatGroupHeader, formatTime, getDateKey } from './utils';

describe('formatDate', () => {
  it('returns a non-empty string for a Date object', () => {
    const date = new Date('2024-06-15T08:30:00Z');
    const result = formatDate(date);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns a non-empty string for a date string', () => {
    const result = formatDate('2024-06-15T08:30:00Z');
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns the same output for a Date object and its equivalent string', () => {
    const isoString = '2024-01-20T14:00:00Z';
    const fromDate = formatDate(new Date(isoString));
    const fromString = formatDate(isoString);
    expect(fromDate).toBe(fromString);
  });
});

describe('formatDateDDMMYYYY', () => {
  it('formats a date as DD.MM.YYYY', () => {
    // Use a local date to avoid timezone issues
    const date = new Date(2024, 5, 15); // June 15, 2024
    expect(formatDateDDMMYYYY(date)).toBe('15.06.2024');
  });

  it('pads day and month with leading zeros', () => {
    const date = new Date(2024, 0, 5); // January 5, 2024
    expect(formatDateDDMMYYYY(date)).toBe('05.01.2024');
  });
});

describe('formatGroupHeader', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns "Today (DD.MM.YYYY)" for today', () => {
    vi.setSystemTime(new Date(2026, 2, 28, 12, 0, 0)); // March 28, 2026
    const today = new Date(2026, 2, 28, 8, 0, 0);
    expect(formatGroupHeader(today)).toBe('Today (28.03.2026)');
  });

  it('returns "Yesterday (DD.MM.YYYY)" for yesterday', () => {
    vi.setSystemTime(new Date(2026, 2, 28, 12, 0, 0)); // March 28, 2026
    const yesterday = new Date(2026, 2, 27, 8, 0, 0);
    expect(formatGroupHeader(yesterday)).toBe('Yesterday (27.03.2026)');
  });

  it('returns DD.MM.YYYY for older dates', () => {
    vi.setSystemTime(new Date(2026, 2, 28, 12, 0, 0));
    const older = new Date(2026, 2, 10, 8, 0, 0); // March 10, 2026
    expect(formatGroupHeader(older)).toBe('10.03.2026');
  });
});

describe('formatTime', () => {
  it('returns a non-empty time string', () => {
    const date = new Date(2024, 5, 15, 9, 30);
    const result = formatTime(date);
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('formats afternoon times in 24-hour format (no AM/PM)', () => {
    const date = new Date(2024, 5, 15, 14, 20); // 2:20 PM
    const result = formatTime(date);
    expect(result).toContain('14');
    expect(result).not.toMatch(/am|pm/i);
  });
});

describe('getDateKey', () => {
  it('returns same key for two dates on the same local day', () => {
    const a = new Date(2024, 5, 15, 8, 0, 0);
    const b = new Date(2024, 5, 15, 23, 59, 59);
    expect(getDateKey(a)).toBe(getDateKey(b));
  });

  it('returns different keys for different days', () => {
    const a = new Date(2024, 5, 15, 8, 0, 0);
    const b = new Date(2024, 5, 16, 8, 0, 0);
    expect(getDateKey(a)).not.toBe(getDateKey(b));
  });
});
