'use client';

import React from 'react';
import Link from 'next/link';
import { useInventory } from '@/hooks/useInventory';
import FilterBar from './ui/FilterBar';
import SortHeader from './ui/SortHeader';
import Pagination from './ui/Pagination';
import Badge from './ui/Badge';
import Skeleton from './ui/Skeleton';
import { formatDate, typeLabel } from '@/lib/utils';
import { InventoryItem } from '@/lib/types';

// Memoized table row to prevent unnecessary re-renders during scrolling/pagination
const TableRow: React.FC<{ item: InventoryItem }> = React.memo(function TableRow({ item }) {
  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3 text-sm font-mono text-gray-900">
        <Link
          href={`/inventory/${item.id}`}
          className="text-blue-600 hover:text-blue-800 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
        >
          {item.id}
        </Link>
      </td>
      <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
      <td className="px-4 py-3 text-sm text-gray-600">{typeLabel(item.type)}</td>
      <td className="px-4 py-3 text-sm">
        <Badge status={item.status} />
      </td>
      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(item.lastUpdated)}</td>
    </tr>
  );
});

export default function InventoryDashboard() {
  const {
    params,
    result,
    loading,
    setSearch,
    setType,
    setStatus,
    setSort,
    setPage,
  } = useInventory();

  const totalPages = result ? Math.ceil(result.total / result.pageSize) : 0;

  return (
    <div>
      <FilterBar
        search={params.search || ''}
        type={params.type || ''}
        status={params.status || ''}
        onSearchChange={setSearch}
        onTypeChange={setType}
        onStatusChange={setStatus}
      />

      {/* Live region for screen readers */}
      <div aria-live="polite" className="sr-only">
        {result && `Showing ${result.items.length} of ${result.total} items`}
      </div>

      {/* Results summary */}
      {result && (
        <p className="text-sm text-gray-500 mb-3">
          Showing {(result.page - 1) * result.pageSize + 1}–
          {Math.min(result.page * result.pageSize, result.total)} of{' '}
          {result.total.toLocaleString()} items
        </p>
      )}

      {/* Table */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {loading && !result ? (
          <Skeleton rows={10} columns={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200" aria-label="Inventory items table">
              <thead className="bg-gray-50">
                <tr>
                  <SortHeader label="ID" field="id" currentSortBy={params.sortBy} currentSortOrder={params.sortOrder} onSort={setSort} />
                  <SortHeader label="Name" field="name" currentSortBy={params.sortBy} currentSortOrder={params.sortOrder} onSort={setSort} />
                  <SortHeader label="Type" field="type" currentSortBy={params.sortBy} currentSortOrder={params.sortOrder} onSort={setSort} />
                  <SortHeader label="Status" field="status" currentSortBy={params.sortBy} currentSortOrder={params.sortOrder} onSort={setSort} />
                  <SortHeader label="Last Updated" field="lastUpdated" currentSortBy={params.sortBy} currentSortOrder={params.sortOrder} onSort={setSort} />
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {result?.items.map((item) => (
                  <TableRow key={item.id} item={item} />
                ))}
                {result?.items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                      No items found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Loading overlay for subsequent fetches */}
        {loading && result && (
          <div className="flex justify-center py-4">
            <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full" aria-label="Loading" />
          </div>
        )}
      </div>

      <Pagination page={params.page} totalPages={totalPages} onPageChange={setPage} />
    </div>
  );
}
