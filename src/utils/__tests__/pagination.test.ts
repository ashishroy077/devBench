import { describe, expect, it } from 'vitest';
import { pageNumbers, paginate } from '../pagination';

const items = Array.from({ length: 17 }, (_, i) => i + 1);

describe('paginate', () => {
  it('slices the first and last pages', () => {
    expect(paginate(items, 1, 10)).toMatchObject({ page: 1, pageCount: 2, total: 17, start: 1, end: 10 });
    const last = paginate(items, 2, 10);
    expect(last.items).toEqual([11, 12, 13, 14, 15, 16, 17]);
    expect(last).toMatchObject({ start: 11, end: 17 });
  });

  it('clamps out-of-range and invalid pages', () => {
    expect(paginate(items, 99, 10).page).toBe(2);
    expect(paginate(items, 0, 10).page).toBe(1);
    expect(paginate(items, Number.NaN, 10).page).toBe(1);
  });

  it('handles an empty list', () => {
    expect(paginate([], 3, 10)).toMatchObject({ items: [], page: 1, pageCount: 1, start: 0, end: 0 });
  });
});

describe('pageNumbers', () => {
  it('lists every page when there are few', () => {
    expect(pageNumbers(2, 2)).toEqual([1, 2]);
  });

  it('collapses long runs around the current page', () => {
    expect(pageNumbers(10, 20)).toEqual([1, 2, '…', 9, 10, 11, '…', 19, 20]);
  });
});
