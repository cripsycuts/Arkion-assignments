import { NextRequest, NextResponse } from 'next/server';
import { getItems } from '@/lib/data-store';
import { FilterParams, SortField, SortOrder, ItemType, ItemStatus } from '@/lib/types';

const VALID_SORT_FIELDS: SortField[] = ['id', 'name', 'type', 'status', 'lastUpdated'];
const VALID_SORT_ORDERS: SortOrder[] = ['asc', 'desc'];

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;

  const params: FilterParams = {
    search: sp.get('search') || '',
    type: (sp.get('type') as ItemType) || '',
    status: (sp.get('status') as ItemStatus) || '',
    sortBy: VALID_SORT_FIELDS.includes(sp.get('sortBy') as SortField)
      ? (sp.get('sortBy') as SortField)
      : 'id',
    sortOrder: VALID_SORT_ORDERS.includes(sp.get('sortOrder') as SortOrder)
      ? (sp.get('sortOrder') as SortOrder)
      : 'asc',
    page: Math.max(1, parseInt(sp.get('page') || '1', 10) || 1),
    pageSize: Math.min(100, Math.max(1, parseInt(sp.get('pageSize') || '50', 10) || 50)),
  };

  const result = getItems(params);
  return NextResponse.json(result);
}
