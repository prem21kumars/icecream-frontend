import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { CustomerJobWork } from '../../types';
import { jobWorkService } from '../../services/jobWorkService';
import { formatCurrency, formatDate, formatQuantity } from '../../utils/formatters';
import { Briefcase, FolderInput, Wrench, RotateCcw, Plus, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const CustomerSuppliedMaterialsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const navigate = useNavigate();
  const [jobWorks, setJobWorks] = useState<CustomerJobWork[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobWorkService.getAll().then((data) => {
      setJobWorks(data);
      setLoading(false);
    });
  }, []);

  const columns: Column<CustomerJobWork>[] = [
    {
      header: 'Job-Work Ref',
      accessorKey: 'jobWorkReference',
      sortable: true,
      width: '130px',
      cell: (row) => <span className="font-monospace fw-bold text-primary">{row.jobWorkReference}</span>,
    },
    {
      header: 'Client Enterprise',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.customerName}</div>
          <span className="text-muted small">Doc Ref: {row.referenceDocument}</span>
        </div>
      ),
    },
    {
      header: 'Customer-Owned Material',
      accessorKey: 'customerMaterialName',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.customerMaterialName}</div>
          <span className="badge bg-warning-subtle text-warning border border-warning-subtle small" style={{ fontSize: '0.68rem' }}>
            Client-Owned Stock (Non-Inventory Asset)
          </span>
        </div>
      ),
    },
    {
      header: 'Received Qty',
      accessorKey: 'quantityReceived',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatQuantity(row.quantityReceived, row.unit)}</span>,
    },
    {
      header: 'Returned Qty',
      accessorKey: 'returnedQuantity',
      align: 'right',
      cell: (row) => (
        <span className={row.returnedQuantity > 0 ? 'text-success fw-bold' : 'text-muted'}>
          {formatQuantity(row.returnedQuantity, row.unit)}
        </span>
      ),
    },
    {
      header: 'Job Status',
      accessorKey: 'status',
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Workflow Stage Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          {row.status === 'RECEIVED' && canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary p-1 px-2 d-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.72rem' }}
              onClick={() => navigate('/job-work/processing')}
            >
              <Wrench size={12} />
              <span>Record Labor</span>
            </button>
          )}

          {row.status === 'PROCESSED' && canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-success p-1 px-2 d-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.72rem' }}
              onClick={() => navigate('/job-work/return-challans')}
            >
              <RotateCcw size={12} />
              <span>Return Challan</span>
            </button>
          )}

          {row.status === 'RETURNED' && canEdit && !row.jobWorkInvoiceNumber && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary p-1 px-2"
              style={{ fontSize: '0.72rem' }}
              onClick={() => navigate('/job-work/invoices')}
            >
              Issue Invoice
            </button>
          )}

          {row.jobWorkInvoiceNumber && (
            <span className="badge bg-light text-secondary border font-monospace small">
              {row.jobWorkInvoiceNumber}
            </span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Customer-Supplied Material / Job-Work"
        subtitle="Manage custom fruit pulp processing and tooling finishing for Mountain Enterprises and ToolMech Engineering"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={() => navigate('/job-work/receipt')}
            >
              <Plus size={16} />
              <span>Inward Material Receipt</span>
            </button>
          )
        }
      />

      <div className="alert alert-info py-2 small d-flex align-items-center gap-2 mb-3">
        <Info size={16} className="flex-shrink-0" />
        <span>
          <strong>Job-Work Segregation:</strong> Customer-owned goods (e.g. Mountain Enterprises wild strawberry drums or ToolMech
          SS fixtures) are strictly segregated from company-owned inventory and valuation ledgers.
        </span>
      </div>

      <DataTable
        columns={columns}
        data={jobWorks}
        title="Job-Work Orders & Material Tracking"
        searchPlaceholder="Search job-work ref, client, material..."
        searchFilterKeys={['jobWorkReference', 'customerName', 'customerMaterialName']}
        exportFilename="customer_job_work_register"
      />
    </div>
  );
};

