'use client';

import React from 'react';
import { ItemType, ItemStatus } from '@/lib/types';

interface FilterBarProps {
  search: string;
  type: ItemType | '';
  status: ItemStatus | '';
  onSearchChange: (value: string) => void;
  onTypeChange: (value: ItemType | '') => void;
  onStatusChange: (value: ItemStatus | '') => void;
}

const FilterBar: React.FC<FilterBarProps> = React.memo(function FilterBar({
  search,
  type,
  status,
  onSearchChange,
  onTypeChange,
  onStatusChange,
}) {
  return (
    <div className="flex flex-wrap gap-4 mb-6" role="search" aria-label="Filter inventory items">
      <div className="flex-1 min-w-[200px]">
        <label htmlFor="search-input" className="block text-sm font-medium text-gray-700 mb-1">
          Search
        </label>
        <input
          id="search-input"
          type="search"
          placeholder="Search by ID, name, or type..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div>
        <label htmlFor="type-filter" className="block text-sm font-medium text-gray-700 mb-1">
          Type
        </label>
        <select
          id="type-filter"
          value={type}
          onChange={(e) => onTypeChange(e.target.value as ItemType | '')}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Types</option>
          <option value="certificate">Certificate</option>
          <option value="api-key">API Key</option>
          <option value="service-account">Service Account</option>
          <option value="oauth-token">OAuth Token</option>
          <option value="ssh-key">SSH Key</option>
        </select>
      </div>

      <div>
        <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <select
          id="status-filter"
          value={status}
          onChange={(e) => onStatusChange(e.target.value as ItemStatus | '')}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="expiring">Expiring</option>
          <option value="expired">Expired</option>
          <option value="revoked">Revoked</option>
        </select>
      </div>
    </div>
  );
});

export default FilterBar;
