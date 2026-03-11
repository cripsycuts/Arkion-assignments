import { Certificate, PaginatedResponse, DashboardStats } from './types';

const API_BASE = process.env.RUST_API_URL || 'http://localhost:8080';

// Server-side fetch helpers — called from Server Components and API routes

export async function getCertificates(
  page = 1,
  perPage = 20
): Promise<PaginatedResponse<Certificate>> {
  const res = await fetch(
    `${API_BASE}/certificates?page=${page}&per_page=${perPage}`,
    { cache: 'no-store' }
  );
  if (!res.ok) throw new Error(`Failed to fetch certificates: ${res.status}`);
  return res.json();
}

export async function getCertificate(id: string): Promise<Certificate> {
  const res = await fetch(`${API_BASE}/certificates/${id}`, {
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Failed to fetch certificate: ${res.status}`);
  return res.json();
}

export async function getDashboardStats(): Promise<DashboardStats> {
  // Fetch total count
  const totalRes = await fetch(
    `${API_BASE}/certificates?page=1&per_page=1`,
    { cache: 'no-store' }
  );
  if (!totalRes.ok) throw new Error('Failed to fetch total count');
  const totalData: PaginatedResponse<Certificate> = await totalRes.json();

  // Fetch expiring within 30 days
  const expiringRes = await fetch(
    `${API_BASE}/certificates?page=1&per_page=1&expiring_within_days=30`,
    { cache: 'no-store' }
  );
  if (!expiringRes.ok) throw new Error('Failed to fetch expiring count');
  const expiringData: PaginatedResponse<Certificate> = await expiringRes.json();

  return {
    total: totalData.total,
    expiringSoon: expiringData.total,
  };
}
