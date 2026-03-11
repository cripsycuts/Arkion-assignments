import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Item Not Found</h1>
      <p className="text-gray-600 mb-8">The inventory item you are looking for does not exist.</p>
      <Link
        href="/inventory"
        className="text-blue-600 hover:text-blue-800 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
      >
        &larr; Back to Inventory
      </Link>
    </main>
  );
}
