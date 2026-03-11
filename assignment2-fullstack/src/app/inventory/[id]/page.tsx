import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCertificate } from '@/lib/api';
import CertificateDetail from '@/components/CertificateDetail';

interface PageProps {
  params: Promise<{ id: string }>;
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  return { title: `Certificate ${id.slice(0, 8)}... | NHI Platform` };
}

export default async function CertificateDetailPage({ params }: PageProps) {
  const { id } = await params;

  let certificate;
  try {
    certificate = await getCertificate(id);
  } catch {
    notFound();
  }

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="mb-6">
        <Link
          href="/inventory"
          className="text-blue-600 hover:text-blue-800 hover:underline text-sm"
        >
          &larr; Back to Inventory
        </Link>
      </nav>
      <CertificateDetail certificate={certificate} />
    </main>
  );
}
