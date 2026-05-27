import React from 'react';
import { Inbox } from 'lucide-react';

export const Spinner = ({ size = 'md' }) => {
  const sizes = { sm: 'h-4 w-4', md: 'h-8 w-8', lg: 'h-12 w-12' };
  return (
    <div className={`${sizes[size]} animate-spin rounded-full border-2 border-primary border-t-transparent`} />
  );
};

export const LoadingScreen = () => (
  <div className="flex flex-col items-center justify-center h-full min-h-[200px] gap-3">
    <Spinner size="lg" />
    <p className="text-gray-500 text-sm">Loading...</p>
  </div>
);

export const EmptyState = ({ icon: Icon = Inbox, message = 'No records found' }) => (
  <div className="flex flex-col items-center justify-center py-16 text-gray-400 gap-3">
    <Icon size={48} strokeWidth={1} />
    <p className="text-sm">{message}</p>
  </div>
);

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
    <div>
      <h1 className="text-2xl font-bold text-primary">{title}</h1>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export const StatusBadge = ({ status }) => {
  const map = {
    'Fully Paid': 'badge-paid',
    'Partially Paid': 'badge-partial',
    'Unpaid': 'badge-unpaid',
  };
  return <span className={map[status] || 'badge-unpaid'}>{status}</span>;
};