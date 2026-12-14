import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { CustomerJobWork } from '../../types';
import { jobWorkService } from '../../services/jobWorkService';
import { formatCurrency, formatDate, formatQuantity } from '../../utils/formatters';

export const JobWorkHistoryPage: React.FC = () => {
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
      header: 'Job Ref #',
      accessorKey: 'jobWorkReference',
      sortable: true,
      cell: (row) => <span className="font-monospace fw-bold text-primary">{row.jobWorkReference}</span>,
    },
    {
      header: 'Client Enterprise',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Material Description',
      accessorKey: 'customerMaterialName',
      sortable: true,
      cell: (row) => <span>{row.customerMaterialName}</span>,
    },
    {
      header: 'Received Qty',
      cell: (row) => <span>{formatQuantity(row.quantityReceived, row.unit)}</span>,
    },
    {
      header: 'Returned Qty',
      cell: (row) => (
        <span className={row.returnedQuantity > 0 ? 'text-success fw-bold' : 'text-muted'}>
          {formatQuantity(row.returnedQuantity, row.unit)}
        </span>
      ),
    },
    {
      header: 'Return Challan',
      accessorKey: 'returnChallanNumber',
      cell: (row) => (row.returnChallanNumber ? <span className="font-monospace text-primary">{row.returnChallanNumber}</span> : '-'),
    },
    {
      header: 'Service Invoice',
      accessorKey: 'jobWorkInvoiceNumber',
      cell: (row) => (row.jobWorkInvoiceNumber ? <span className="font-monospace fw-bold">{row.jobWorkInvoiceNumber}</span> : '-'),
    },
    {
      header: 'Invoice Amount',
      accessorKey: 'invoiceAmount',
      align: 'right',
      cell: (row) => (row.invoiceAmount ? <span className="fw-bold">{formatCurrency(row.invoiceAmount)}</span> : '-'),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Customer-Wise Job-Work Lifecycle History"
        subtitle="Complete record of Mountain Enterprises, ToolMech Engineering, and contract client inward lots, work logs, and return challans"
      />

      <DataTable
        columns={columns}
        data={jobWorks}
        title="Job-Work Lifecycle Register"
        searchPlaceholder="Search client, job ref, material..."
        searchFilterKeys={['jobWorkReference', 'customerName', 'customerMaterialName', 'returnChallanNumber']}
        exportFilename="job_work_history"
      />
    </div>
  );
};

