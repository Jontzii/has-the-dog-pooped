import { describe, it, expect } from 'vitest';
import { formatDate } from './utils';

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
