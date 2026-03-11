import React from 'react';

interface CardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  className?: string;
}

const Card: React.FC<CardProps> = ({ title, value, subtitle, className = '' }) => {
  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-6 shadow-sm ${className}`}>
      <h3 className="text-sm font-medium text-gray-500">{title}</h3>
      <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
      {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
    </div>
  );
};

export default Card;
