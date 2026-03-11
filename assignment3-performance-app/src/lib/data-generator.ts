import { InventoryItem, ItemType, ItemStatus } from './types';

// Simple seeded random number generator (Linear Congruential Generator)
// Ensures deterministic data across SSR and client hydration
class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) & 0xffffffff;
    return (this.seed >>> 0) / 0xffffffff;
  }

  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
}

const TYPES: ItemType[] = ['certificate', 'api-key', 'service-account', 'oauth-token', 'ssh-key'];
const STATUSES: ItemStatus[] = ['active', 'expiring', 'expired', 'revoked'];

// Weighted statuses: most items are active
const WEIGHTED_STATUSES: ItemStatus[] = [
  'active', 'active', 'active', 'active', 'active',
  'expiring', 'expiring',
  'expired',
  'revoked',
];

const PREFIXES = [
  'Production', 'Staging', 'Development', 'Internal', 'External',
  'Primary', 'Secondary', 'Backup', 'Legacy', 'Cloud',
];

const SERVICES = [
  'API Gateway', 'Auth Service', 'Payment Processor', 'Data Pipeline',
  'Message Queue', 'Load Balancer', 'DNS Resolver', 'Cache Server',
  'Log Aggregator', 'Monitoring Agent', 'CI/CD Runner', 'Database Proxy',
  'File Storage', 'Email Service', 'Webhook Handler', 'Search Engine',
  'Analytics Service', 'Notification Hub', 'Config Server', 'Vault Agent',
];

const TOTAL_ITEMS = 50_000;

function generateItems(): InventoryItem[] {
  const rng = new SeededRandom(42);
  const items: InventoryItem[] = [];

  const now = Date.now();
  const oneYearMs = 365 * 24 * 60 * 60 * 1000;

  for (let i = 0; i < TOTAL_ITEMS; i++) {
    const prefix = rng.pick(PREFIXES);
    const service = rng.pick(SERVICES);
    const type = rng.pick(TYPES);
    const status = rng.pick(WEIGHTED_STATUSES);

    // Random date within the past year
    const updatedMs = now - Math.floor(rng.next() * oneYearMs);

    items.push({
      id: `INV-${String(i + 1).padStart(5, '0')}`,
      name: `${prefix} ${service}`,
      type,
      status,
      lastUpdated: new Date(updatedMs).toISOString(),
    });
  }

  return items;
}

// Module-level singleton — generated once, reused across all requests
let _items: InventoryItem[] | null = null;

export function getAllItems(): InventoryItem[] {
  if (!_items) {
    _items = generateItems();
  }
  return _items;
}
