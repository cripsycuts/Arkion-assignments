'use client';

import React from 'react';
import { SortField, SortOrder } from '@/lib/types';

interface SortHeaderProps {
  label: string;
  field: SortField;
  currentSortBy: SortField;
  currentSortOrder: SortOrder;
  onSort: (field: SortField) => void;
}

const SortHeader: React.FC<SortHeaderProps> = React.memo(function SortHeader({
  label,
  field,
  currentSortBy,
  currentSortOrder,
  onSort,
}) {
  const isActive = currentSortBy === field;

  const ariaSortValue = isActive
    ? currentSortOrder === 'asc'
      ? 'ascending'
      : 'descending'
    : undefined;

  return (
    <th
      scope="col"
      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
      aria-sort={ariaSortValue}
    >
      <button
        onClick={() => onSort(field)}
        className="flex items-center gap-1 hover:text-gray-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
        aria-label={`Sort by ${label}${isActive ? `, currently ${currentSortOrder === 'asc' ? 'ascending' : 'descending'}` : ''}`}
      >
        {label}
        <span className="text-gray-400" aria-hidden="true">
          {isActive ? (currentSortOrder === 'asc' ? ' \u2191' : ' \u2193') : ' \u2195'}
        </span>
      </button>
    </th>
  );
});

export default SortHeader;
