import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getItemById } from '@/lib/data-store';
import Badge from '@/components/ui/Badge';
import { formatDate, typeLabel } from '@/lib/utils';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `${id} | Inventory Detail`,
  };
}

// Server Component — zero client-side JS for this page
export default async function InventoryDetailPage({ params }: PageProps) {
  const { id } = await params;
  const item = getItemById(id);

  if (!item) {
    notFound();
  }

  const details = [
    { label: 'ID', value: item.id },
    { label: 'Name', value: item.name },
    { label: 'Type', value: typeLabel(item.type) },
    { label: 'Last Updated', value: formatDate(item.lastUpdated) },
  ];

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="mb-6">
        <Link
          href="/inventory"
          className="text-blue-600 hover:text-blue-800 hover:underline text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
        >
          &larr; Back to Inventory
        </Link>
      </nav>

      <header className="mb-8">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-gray-900" tabIndex={-1} id="page-heading">
            {item.name}
          </h1>
          <Badge status={item.status} />
        </div>
        <p className="mt-1 text-sm text-gray-500 font-mono">{item.id}</p>
      </header>

      <section aria-labelledby="details-heading">
        <h2 id="details-heading" className="text-lg font-semibold text-gray-900 mb-4">
          Details
        </h2>
        <dl className="border border-gray-200 rounded-lg divide-y divide-gray-200">
          {details.map(({ label, value }) => (
            <div key={label} className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4">
              <dt className="text-sm font-medium text-gray-500">{label}</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{value}</dd>
            </div>
          ))}
          <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4">
            <dt className="text-sm font-medium text-gray-500">Status</dt>
            <dd className="mt-1 sm:mt-0 sm:col-span-2">
              <Badge status={item.status} />
            </dd>
          </div>
        </dl>
      </section>
    </main>
  );
}
