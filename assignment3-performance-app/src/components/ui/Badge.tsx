import React from 'react';
import { ItemStatus } from '@/lib/types';
import { statusColor } from '@/lib/utils';

interface BadgeProps {
  status: ItemStatus;
}

const Badge: React.FC<BadgeProps> = React.memo(function Badge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColor(status)}`}
      aria-label={`Status: ${status}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
});

export default Badge;
