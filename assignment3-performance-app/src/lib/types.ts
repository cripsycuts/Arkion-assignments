export type ItemType = 'certificate' | 'api-key' | 'service-account' | 'oauth-token' | 'ssh-key';
export type ItemStatus = 'active' | 'expiring' | 'expired' | 'revoked';

export interface InventoryItem {
  id: string;
  name: string;
  type: ItemType;
  status: ItemStatus;
  lastUpdated: string; // ISO 8601
}

export interface PaginatedResult {
  items: InventoryItem[];
  total: number;
  page: number;
  pageSize: number;
}

export type SortField = keyof InventoryItem;
export type SortOrder = 'asc' | 'desc';

export interface FilterParams {
  search?: string;
  type?: ItemType | '';
  status?: ItemStatus | '';
  sortBy: SortField;
  sortOrder: SortOrder;
  page: number;
  pageSize: number;
}
