import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { Invoice } from '../../types';
import { invoiceService } from '../../services/invoiceService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { generateInvoicePDF } from '../../utils/pdfGenerator';
import { useCompany } from '../../context/CompanyContext';
import { useAuth } from '../../context/AuthContext';
import { Download, FileText, Trash2 } from 'lucide-react';

export const NonGstInvoicesPage: React.FC = () => {
  const { settings } = useCompany();
  const { canEdit } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    invoiceService.getInvoices().then((list) => {
      setInvoices(list.filter((i) => i.invoiceType === 'NON_GST'));
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async () => {
    if (deleteTargetId) {
      await invoiceService.deleteInvoice(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  const columns: Column<Invoice>[] = [
    {
      header: 'Invoice #',
      accessorKey: 'invoiceNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary">{row.invoiceNumber}</span>,
    },
    {
      header: 'Customer Consignee',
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
      cell: (row) => <span>{formatDate(row.dueDate)}</span>,
    },
    {
      header: 'Billed Total',
      accessorKey: 'grandTotal',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.grandTotal)}</span>,
    },
    {
      header: 'Received',
      accessorKey: 'receivedAmount',
      align: 'right',
      cell: (row) => <span className="text-success">{formatCurrency(row.receivedAmount)}</span>,
    },
    {
      header: 'Outstanding Balance',
      accessorKey: 'outstandingAmount',
      align: 'right',
      cell: (row) => (
        <span className={row.outstandingAmount > 0 ? 'text-danger fw-bold' : 'text-muted'}>
          {formatCurrency(row.outstandingAmount)}
        </span>
      ),
    },
    {
      header: 'Status',
      accessorKey: 'paymentStatus',
      cell: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          <button
            type="button"
            className="btn btn-sm btn-outline-primary p-1 px-2 d-inline-flex align-items-center gap-1"
            onClick={() => generateInvoicePDF(row, settings)}
            title="Download PDF"
          >
            <Download size={13} />
            <span>PDF</span>
          </button>
          {canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-light p-1 text-danger"
              title="Delete Invoice"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTargetId(row.id);
              }}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Commercial / Non-GST Invoices"
        subtitle="Commercial bills issued for hospitality events, unregistered banquets, and internal transfers"
      />

      <DataTable
        columns={columns}
        data={invoices}
        isLoading={loading}
        title="Non-GST Invoices"
        searchPlaceholder="Search invoices..."
        searchFilterKeys={['invoiceNumber', 'customerName']}
        exportFilename="nongst_invoices_register"
      />

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Non-GST Invoice?"
        message="Are you sure you want to permanently delete this commercial invoice? The invoice and all associated line items will be removed from the database."
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </div>
  );
};

