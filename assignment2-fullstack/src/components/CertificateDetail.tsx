import React from 'react';
import { Certificate } from '@/lib/types';
import Badge from './ui/Badge';

interface Props {
  certificate: Certificate;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const CertificateDetail: React.FC<Props> = ({ certificate: cert }) => {
  const isExpired = new Date(cert.expiration) < new Date();
  const isExpiring =
    !isExpired &&
    new Date(cert.expiration).getTime() - Date.now() < 30 * 24 * 60 * 60 * 1000;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-xl font-bold text-gray-900">{cert.subject}</h2>
        {isExpired && <Badge variant="red">Expired</Badge>}
        {isExpiring && <Badge variant="yellow">Expiring Soon</Badge>}
        {!isExpired && !isExpiring && <Badge variant="green">Valid</Badge>}
      </div>

      <dl className="border border-gray-200 rounded-lg divide-y divide-gray-200">
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-sm font-medium text-gray-500">Certificate ID</dt>
          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 font-mono">
            {cert.certificate_id}
          </dd>
        </div>
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-sm font-medium text-gray-500">Subject</dt>
          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{cert.subject}</dd>
        </div>
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-sm font-medium text-gray-500">Issuer</dt>
          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{cert.issuer}</dd>
        </div>
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-sm font-medium text-gray-500">Expiration</dt>
          <dd className="mt-1 text-sm sm:mt-0 sm:col-span-2">
            <span className={isExpired ? 'text-red-600' : isExpiring ? 'text-yellow-600' : 'text-gray-900'}>
              {formatDate(cert.expiration)}
            </span>
          </dd>
        </div>
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-sm font-medium text-gray-500">Created At</dt>
          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
            {formatDate(cert.created_at)}
          </dd>
        </div>
        <div className="px-4 py-4 sm:grid sm:grid-cols-3 sm:gap-4">
          <dt className="text-sm font-medium text-gray-500">
            SAN Entries ({cert.san_entries.length})
          </dt>
          <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
            {cert.san_entries.length === 0 ? (
              <span className="text-gray-400">None</span>
            ) : (
              <ul className="space-y-1">
                {cert.san_entries.map((san, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <Badge variant="gray">{san.san_type.toUpperCase()}</Badge>
                    <span>{san.san_value}</span>
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
      </dl>
    </div>
  );
};

export default CertificateDetail;
