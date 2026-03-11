import { Metadata } from 'next';
import InventoryDashboard from '@/components/InventoryDashboard';

export const metadata: Metadata = {
  title: 'Inventory Dashboard | NHI Platform',
  description: 'Non-Human Identity inventory management dashboard',
};

export default function InventoryPage() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Inventory Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Manage and monitor non-human identities across your infrastructure.
        </p>
      </header>
      <InventoryDashboard />
    </main>
  );
}
