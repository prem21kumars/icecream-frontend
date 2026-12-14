import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[] | React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  badge,
  actions,
  breadcrumbs,
}) => {
  const renderBreadcrumbs = () => {
    if (!breadcrumbs) return null;

    if (Array.isArray(breadcrumbs)) {
      return (
        <nav aria-label="breadcrumb" className="d-flex align-items-center flex-wrap small text-muted mb-1">
          {breadcrumbs.map((item: any, index: number) => {
            const isLast = index === breadcrumbs.length - 1;
            const label = typeof item === 'object' && item !== null && 'label' in item ? item.label : String(item);
            const path = typeof item === 'object' && item !== null && 'path' in item ? item.path : undefined;

            return (
              <React.Fragment key={index}>
                {index > 0 && <ChevronRight size={12} className="mx-1 text-muted opacity-75" />}
                {path && !isLast ? (
                  <Link to={path} className="text-decoration-none text-muted" style={{ transition: 'color 0.15s ease' }}>
                    {label}
                  </Link>
                ) : (
                  <span className={isLast ? 'text-secondary fw-medium' : 'text-muted'}>
                    {label}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      );
    }

    if (React.isValidElement(breadcrumbs) || typeof breadcrumbs === 'string' || typeof breadcrumbs === 'number') {
      return <div className="mb-1">{breadcrumbs}</div>;
    }

    return null;
  };

  return (
    <div className="bms-page-header">
      <div>
        {renderBreadcrumbs()}
        <div className="d-flex align-items-center gap-2">
          <h1 className="page-title">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="d-flex align-items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
};
