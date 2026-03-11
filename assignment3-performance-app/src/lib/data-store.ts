import { getAllItems } from './data-generator';
import { InventoryItem, FilterParams, PaginatedResult, SortField, SortOrder } from './types';

function filterItems(items: InventoryItem[], params: FilterParams): InventoryItem[] {
  let filtered = items;

  if (params.search) {
    const q = params.search.toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q)
    );
  }

  if (params.type) {
    filtered = filtered.filter((item) => item.type === params.type);
  }

  if (params.status) {
    filtered = filtered.filter((item) => item.status === params.status);
  }

  return filtered;
}

function sortItems(items: InventoryItem[], sortBy: SortField, sortOrder: SortOrder): InventoryItem[] {
  return [...items].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    let cmp: number;
    if (sortBy === 'lastUpdated') {
      cmp = new Date(aVal).getTime() - new Date(bVal).getTime();
    } else {
      cmp = String(aVal).localeCompare(String(bVal));
    }

    return sortOrder === 'asc' ? cmp : -cmp;
  });
}

export function getItems(params: FilterParams): PaginatedResult {
  const all = getAllItems();
  const filtered = filterItems(all, params);
  const sorted = sortItems(filtered, params.sortBy, params.sortOrder);

  const start = (params.page - 1) * params.pageSize;
  const items = sorted.slice(start, start + params.pageSize);

  return {
    items,
    total: sorted.length,
    page: params.page,
    pageSize: params.pageSize,
  };
}

export function getItemById(id: string): InventoryItem | undefined {
  return getAllItems().find((item) => item.id === id);
}
