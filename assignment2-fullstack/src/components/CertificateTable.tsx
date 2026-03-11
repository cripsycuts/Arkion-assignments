'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { useCertificates } from '@/hooks/useCertificates';
import { Certificate } from '@/lib/types';
import Badge from './ui/Badge';
import Pagination from './ui/Pagination';
import Skeleton from './ui/Skeleton';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function isExpiringSoon(expiration: string): boolean {
  const exp = new Date(expiration);
  const now = new Date();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  return exp.getTime() - now.getTime() < thirtyDays && exp > now;
}

function isExpired(expiration: string): boolean {
  return new Date(expiration) < new Date();
}

const CertRow: React.FC<{ cert: Certificate }> = React.memo(function CertRow({ cert }) {
  const expired = isExpired(cert.expiration);
  const expiring = !expired && isExpiringSoon(cert.expiration);

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3 text-sm font-mono">
        <Link
          href={`/inventory/${cert.certificate_id}`}
          className="text-blue-600 hover:text-blue-800 hover:underline"
        >
          {cert.certificate_id.slice(0, 8)}...
        </Link>
      </td>
      <td className="px-4 py-3 text-sm">{cert.subject}</td>
      <td className="px-4 py-3 text-sm text-gray-600">{cert.issuer}</td>
      <td className="px-4 py-3 text-sm">
        <span className={expired ? 'text-red-600' : expiring ? 'text-yellow-600' : ''}>
          {formatDate(cert.expiration)}
        </span>
        {expired && (
          <Badge variant="red">Expired</Badge>
        )}
        {expiring && (
          <Badge variant="yellow">Expiring Soon</Badge>
        )}
      </td>
      <td className="px-4 py-3 text-sm text-gray-500">
        {cert.san_entries.length} SAN{cert.san_entries.length !== 1 ? 's' : ''}
      </td>
    </tr>
  );
});

export default function CertificateTable() {
  const [page, setPage] = useState(1);
  const perPage = 20;

  const { data, isLoading, error } = useCertificates(page, perPage);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
  }, []);

  if (error) {
    return (
      <div className="border border-red-200 rounded-lg p-6 text-center text-red-600">
        Failed to load certificates. Make sure the Rust API is running on port 8080.
      </div>
    );
  }

  const totalPages = data ? Math.ceil(data.total / data.per_page) : 0;

  return (
    <div>
      {data && (
        <p className="text-sm text-gray-500 mb-3">
          Showing {(data.page - 1) * data.per_page + 1}–
          {Math.min(data.page * data.per_page, data.total)} of {data.total} certificates
        </p>
      )}

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {isLoading && !data ? (
          <Skeleton rows={10} />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200" aria-label="Certificates table">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Issuer</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expiration</th>
                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SANs</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data?.data.map((cert) => (
                  <CertRow key={cert.certificate_id} cert={cert} />
                ))}
                {data?.data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-gray-500">
                      No certificates found. Add some via the API.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
    </div>
  );
}
