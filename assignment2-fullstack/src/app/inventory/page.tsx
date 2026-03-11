import { Metadata } from 'next';
import Dashboard from '@/components/Dashboard';
import CertificateTable from '@/components/CertificateTable';
import { getDashboardStats } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Certificate Inventory | NHI Platform',
};

// Force dynamic rendering (SSR) since we fetch from the Rust API
export const dynamic = 'force-dynamic';

export default async function InventoryPage() {
  let stats = { total: 0, expiringSoon: 0 };

  try {
    stats = await getDashboardStats();
  } catch {
    // API may not be running — show zeros and let the table component handle the error
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Certificate Inventory</h1>
        <p className="mt-2 text-gray-600">
          Manage and monitor TLS/X.509 certificates across your infrastructure.
        </p>
      </header>

      <Dashboard stats={stats} />
      <CertificateTable />
    </main>
  );
}
