import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const flatten = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return Object.values(value).map(flatten).join(' ');
  return String(value);
};

export function useTable(rows, options = {}) {
  const { pageSize = 8, initialSort = null, searchFields = [], filterFields = [] } = options;
  const { loc } = useLanguage();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(() => Object.fromEntries(filterFields.map((field) => [field, 'all'])));
  const [sort, setSort] = useState(initialSort);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesFilters = Object.entries(filters).every(
        ([field, value]) => !value || value === 'all' || row[field] === value
      );
      if (!matchesFilters) return false;
      if (!term) return true;
      return searchFields.some((field) => flatten(row[field]).toLowerCase().includes(term));
    });
  }, [rows, query, filters, searchFields]);

  const sorted = useMemo(() => {
    if (!sort?.key) return filtered;
    const factor = sort.dir === 'asc' ? 1 : -1;
    return [...filtered].sort((first, second) => {
      const a = first[sort.key];
      const b = second[sort.key];
      let result;
      if (typeof a === 'number' && typeof b === 'number') result = a - b;
      else if (a && typeof a === 'object') result = String(loc(a)).localeCompare(String(loc(b)), 'fa');
      else result = String(a ?? '').localeCompare(String(b ?? ''), 'fa');
      return result * factor;
    });
  }, [filtered, sort, loc]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  const safePage = Math.min(page, pageCount);
  const paged = useMemo(
    () => sorted.slice((safePage - 1) * pageSize, safePage * pageSize),
    [sorted, safePage, pageSize]
  );

  const toggleSort = useCallback((key) => {
    setSort((current) =>
      current?.key === key ? { key, dir: current.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' }
    );
  }, []);

  const setFilter = useCallback((field, value) => {
    setFilters((current) => ({ ...current, [field]: value }));
    setPage(1);
  }, []);

  const search = useCallback((value) => {
    setQuery(value);
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(Object.fromEntries(filterFields.map((field) => [field, 'all'])));
    setQuery('');
    setPage(1);
  }, [filterFields]);

  return {
    query,
    setQuery: search,
    filters,
    setFilter,
    resetFilters,
    sort,
    toggleSort,
    page: safePage,
    setPage,
    pageCount,
    pageSize,
    total: sorted.length,
    rows: paged,
    filtered: sorted,
  };
}
