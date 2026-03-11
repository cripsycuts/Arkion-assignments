import React from 'react';
import Card from './ui/Card';
import { DashboardStats } from '@/lib/types';

interface DashboardProps {
  stats: DashboardStats;
}

const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
      <Card
        title="Total Certificates"
        value={stats.total.toLocaleString()}
        subtitle="All certificates in inventory"
      />
      <Card
        title="Expiring Soon"
        value={stats.expiringSoon.toLocaleString()}
        subtitle="Expiring within 30 days"
        className={stats.expiringSoon > 0 ? 'border-yellow-300' : ''}
      />
    </div>
  );
};

export default Dashboard;
