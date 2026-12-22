export interface PageSlice<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
  start: number;
  end: number;
}

/** Clamp a requested 1-based page into range and slice one page of items. */
export function paginate<T>(items: readonly T[], requestedPage: number, pageSize: number): PageSlice<T> {
  const size = Math.max(1, Math.floor(pageSize) || 1);
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / size));
  const page = Math.min(pageCount, Math.max(1, Math.floor(requestedPage) || 1));
  const offset = (page - 1) * size;
  const pageItems = items.slice(offset, offset + size);
  return {
    items: pageItems,
    page,
    pageCount,
    total,
    start: total === 0 ? 0 : offset + 1,
    end: offset + pageItems.length,
  };
}

/** Page numbers to render, collapsing long runs with an ellipsis marker. */
export function pageNumbers(page: number, pageCount: number): Array<number | '…'> {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, i) => i + 1);
  }
  const wanted = new Set([1, 2, page - 1, page, page + 1, pageCount - 1, pageCount]);
  const numbers = [...wanted].filter((n) => n >= 1 && n <= pageCount).sort((a, b) => a - b);
  const result: Array<number | '…'> = [];
  for (const n of numbers) {
    if (result.length > 0 && typeof result[result.length - 1] === 'number' && n - (result[result.length - 1] as number) > 1) {
      result.push('…');
    }
    result.push(n);
  }
  return result;
}
