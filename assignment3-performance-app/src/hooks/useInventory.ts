'use client';

import { useState, useEffect, useCallback } from 'react';
import { FilterParams, PaginatedResult, ItemType, ItemStatus, SortField, SortOrder } from '@/lib/types';
import { useDebounce } from './useDebounce';

const DEFAULT_PARAMS: FilterParams = {
  search: '',
  type: '',
  status: '',
  sortBy: 'id',
  sortOrder: 'asc',
  page: 1,
  pageSize: 50,
};

export function useInventory() {
  const [params, setParams] = useState<FilterParams>(DEFAULT_PARAMS);
  const [result, setResult] = useState<PaginatedResult | null>(null);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(params.search || '', 300);

  const fetchData = useCallback(async (p: FilterParams) => {
    setLoading(true);
    const qs = new URLSearchParams({
      page: String(p.page),
      pageSize: String(p.pageSize),
      sortBy: p.sortBy,
      sortOrder: p.sortOrder,
      ...(p.search ? { search: p.search } : {}),
      ...(p.type ? { type: p.type } : {}),
      ...(p.status ? { status: p.status } : {}),
    });

    const res = await fetch(`/api/inventory?${qs}`);
    const data: PaginatedResult = await res.json();
    setResult(data);
    setLoading(false);
  }, []);

  // Re-fetch when debounced search or other params change
  useEffect(() => {
    fetchData({ ...params, search: debouncedSearch });
  }, [debouncedSearch, params.type, params.status, params.sortBy, params.sortOrder, params.page, params.pageSize, fetchData]);

  const setSearch = useCallback((search: string) => {
    setParams((prev) => ({ ...prev, search, page: 1 }));
  }, []);

  const setType = useCallback((type: ItemType | '') => {
    setParams((prev) => ({ ...prev, type, page: 1 }));
  }, []);

  const setStatus = useCallback((status: ItemStatus | '') => {
    setParams((prev) => ({ ...prev, status, page: 1 }));
  }, []);

  const setSort = useCallback((sortBy: SortField) => {
    setParams((prev) => ({
      ...prev,
      sortBy,
      sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'asc' ? 'desc' : 'asc',
      page: 1,
    }));
  }, []);

  const setPage = useCallback((page: number) => {
    setParams((prev) => ({ ...prev, page }));
  }, []);

  return {
    params,
    result,
    loading,
    setSearch,
    setType,
    setStatus,
    setSort,
    setPage,
  };
}
