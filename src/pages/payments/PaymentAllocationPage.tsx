import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Invoice } from '../../types';
import { invoiceService } from '../../services/invoiceService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Split, CreditCard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const PaymentAllocationPage: React.FC = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoiceService.getInvoices().then((data) => {
      setInvoices(data.filter((i) => i.outstandingAmount > 0));
      setLoading(false);
    });
  }, []);

  const totalOutstanding = invoices.reduce((sum, i) => sum + i.outstandingAmount, 0);

  const columns: Column<Invoice>[] = [
    {
      header: 'Invoice #',
      accessorKey: 'invoiceNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary">{row.invoiceNumber}</span>,
    },
    {
      header: 'Customer Enterprise',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Invoice Date',
      accessorKey: 'invoiceDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.invoiceDate)}</span>,
    },
    {
      header: 'Due Date',
      accessorKey: 'dueDate',
      sortable: true,
      cell: (row) => {
        const isOverdue = new Date(row.dueDate) < new Date();
        return <span className={isOverdue ? 'text-danger fw-bold' : ''}>{formatDate(row.dueDate)}</span>;
      },
    },
    {
      header: 'Invoice Grand Total',
      accessorKey: 'grandTotal',
      align: 'right',
      cell: (row) => <span>{formatCurrency(row.grandTotal)}</span>,
    },
    {
      header: 'Previously Collected',
      accessorKey: 'receivedAmount',
      align: 'right',
      cell: (row) => <span className="text-success">{formatCurrency(row.receivedAmount)}</span>,
    },
    {
      header: 'Unallocated Outstanding',
      accessorKey: 'outstandingAmount',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold text-danger">{formatCurrency(row.outstandingAmount)}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'paymentStatus',
      cell: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      header: 'Action',
      align: 'right',
      cell: (row) => (
        <button
          type="button"
          className="btn btn-sm btn-primary p-1 px-2 d-inline-flex align-items-center gap-1"
          style={{ fontSize: '0.75rem' }}
          onClick={() => navigate('/payments/customer-payments')}
        >
          <CreditCard size={12} />
          <span>Allocate Payment</span>
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Payment Allocation & Ledger Matching"
        subtitle="Match unallocated remittances against outstanding customer invoices with partial payment support"
        actions={
          <div className="bg-white border rounded p-2 px-3 text-end">
            <span className="text-muted small text-uppercase">Total Outstanding Receivables: </span>
            <strong className="text-danger ms-1">{formatCurrency(totalOutstanding)}</strong>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={invoices}
        title="Invoices Awaiting Collection / Allocation"
        searchPlaceholder="Search invoice #, customer..."
        searchFilterKeys={['invoiceNumber', 'customerName']}
        exportFilename="unallocated_invoices"
      />
    </div>
  );
};

