import React from 'react';
import { PackageOpen } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: any;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No records found',
  description = 'There are no items to display matching your criteria.',
  icon: Icon = PackageOpen,
  action,
}) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 text-center px-3">
      <div
        className="rounded-circle d-flex align-items-center justify-content-center mb-3 text-muted"
        style={{ width: 56, height: 56, backgroundColor: '#f1f5f9' }}
      >
        <Icon size={28} />
      </div>
      <h6 className="fw-semibold text-dark mb-1">{title}</h6>
      <p className="text-muted small mb-3" style={{ maxWidth: 360 }}>
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
};

