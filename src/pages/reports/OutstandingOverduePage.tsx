import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { invoiceService } from '../../services/invoiceService';
import { Invoice } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { FileSpreadsheet } from 'lucide-react';
import { exportToCsv } from '../../utils/csvExport';

interface OverdueRow {
  invoiceNumber: string;
  customerName: string;
  invoiceDate: string;
  dueDate: string;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  daysOverdue: number;
  agingBucket: 'Current (0-15d)' | '16-30 Days' | '31-60 Days' | '> 60 Days (Critical)';
}

export const OutstandingOverduePage: React.FC = () => {
  const [rows, setRows] = useState<OverdueRow[]>([]);
  const [bucketFilter, setBucketFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoiceService.getInvoices().then((invoices) => {
      const today = new Date();
      const overdueList: OverdueRow[] = [];

      (invoices || []).forEach((inv) => {
        const total = inv.grandTotal || (inv as any).totalAmount || 0;
        const paid = inv.receivedAmount || (inv as any).paidAmount || 0;
        const balance = inv.outstandingAmount !== undefined ? inv.outstandingAmount : total - paid;

        if (balance > 0) {
          const due = new Date(inv.dueDate);
          const diffDays = Math.max(0, Math.floor((today.getTime() - due.getTime()) / (1000 * 3600 * 24)));

          let bucket: OverdueRow['agingBucket'] = 'Current (0-15d)';
          if (diffDays > 60) bucket = '> 60 Days (Critical)';
          else if (diffDays > 30) bucket = '31-60 Days';
          else if (diffDays > 15) bucket = '16-30 Days';

          overdueList.push({
            invoiceNumber: inv.invoiceNumber,
            customerName: inv.customerName,
            invoiceDate: inv.invoiceDate,
            dueDate: inv.dueDate,
            totalAmount: total,
            paidAmount: paid,
            balanceDue: balance,
            daysOverdue: diffDays,
            agingBucket: bucket,
          });
        }
      });

      setRows(overdueList);
      setLoading(false);
    });
  }, []);

  const filtered = rows.filter((r) => bucketFilter === 'ALL' || r.agingBucket === bucketFilter);

  const bucketCurrent = rows.filter((r) => r.agingBucket === 'Current (0-15d)').reduce((s, r) => s + r.balanceDue, 0);
  const bucket16_30 = rows.filter((r) => r.agingBucket === '16-30 Days').reduce((s, r) => s + r.balanceDue, 0);
  const bucket31_60 = rows.filter((r) => r.agingBucket === '31-60 Days').reduce((s, r) => s + r.balanceDue, 0);
  const bucket60Plus = rows.filter((r) => r.agingBucket === '> 60 Days (Critical)').reduce((s, r) => s + r.balanceDue, 0);

  const handleExport = () => {
    exportToCsv(
      'Aging_Receivables_Report',
      filtered.map((r) => ({
        'Invoice #': r.invoiceNumber,
        Customer: r.customerName,
        'Invoice Date': r.invoiceDate,
        'Due Date': r.dueDate,
        'Total Amount': r.totalAmount,
        'Paid Amount': r.paidAmount,
        'Balance Due': r.balanceDue,
        'Days Overdue': r.daysOverdue,
        'Aging Bucket': r.agingBucket,
      }))
    );
  };

  const columns: Column<OverdueRow>[] = [
    {
      header: 'Invoice #',
      accessorKey: 'invoiceNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary font-monospace">{row.invoiceNumber}</span>,
    },
    {
      header: 'Customer',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Due Date',
      accessorKey: 'dueDate',
      sortable: true,
      cell: (row) => formatDate(row.dueDate),
    },
    {
      header: 'Days Overdue',
      accessorKey: 'daysOverdue',
      sortable: true,
      align: 'center',
      cell: (row) => (
        <span
          className={`badge ${
            row.daysOverdue > 30
              ? 'bg-danger text-white'
              : row.daysOverdue > 15
              ? 'bg-warning text-dark'
              : 'bg-light text-dark border'
          }`}
        >
          {row.daysOverdue} Days
        </span>
      ),
    },
    {
      header: 'Aging Category',
      accessorKey: 'agingBucket',
      sortable: true,
      cell: (row) => (
        <span
          className={`badge ${
            row.agingBucket === '> 60 Days (Critical)'
              ? 'bg-danger-subtle text-danger'
              : row.agingBucket === '31-60 Days'
              ? 'bg-warning-subtle text-warning'
              : 'bg-primary-subtle text-primary'
          }`}
        >
          {row.agingBucket}
        </span>
      ),
    },
    {
      header: 'Balance Due',
      accessorKey: 'balanceDue',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold text-danger">{formatCurrency(row.balanceDue)}</span>,
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Outstanding & Aging Receivables Report"
        subtitle="Accounts receivable aging brackets (0-15, 16-30, 31-60, 60+ days) and payment follow-up priority"
        breadcrumbs={[
          { label: 'Reports', path: '/reports/outstanding' },
          { label: 'Outstanding & Overdue' },
        ]}
        actions={
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => window.print()}>
              Print
            </button>
            <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleExport}>
              <FileSpreadsheet size={16} /> Export CSV
            </button>
          </div>
        }
      />

      {/* Aging Bucket Strip */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-success border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">0 - 15 Days (Current)</div>
            <div className="h4 fw-bold text-dark mb-0 mt-1">{formatCurrency(bucketCurrent)}</div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-primary border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">16 - 30 Days</div>
            <div className="h4 fw-bold text-primary mb-0 mt-1">{formatCurrency(bucket16_30)}</div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-warning border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">31 - 60 Days</div>
            <div className="h4 fw-bold text-warning mb-0 mt-1">{formatCurrency(bucket31_60)}</div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-danger border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">&gt; 60 Days (Critical)</div>
            <div className="h4 fw-bold text-danger mb-0 mt-1">{formatCurrency(bucket60Plus)}</div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
          <h6 className="mb-0 fw-bold">Receivables Aging Schedule</h6>
          <div>
            <select
              className="form-select form-select-sm"
              value={bucketFilter}
              onChange={(e) => setBucketFilter(e.target.value)}
              style={{ minWidth: '180px' }}
            >
              <option value="ALL">All Aging Buckets</option>
              <option value="Current (0-15d)">Current (0-15d)</option>
              <option value="16-30 Days">16-30 Days</option>
              <option value="31-60 Days">31-60 Days</option>
              <option value="> 60 Days (Critical)">&gt; 60 Days (Critical)</option>
            </select>
          </div>
        </div>
        <div className="card-body p-0">
          <DataTable
            columns={columns}
            data={filtered}
            loading={loading}
            emptyMessage="No outstanding receivables in this bucket."
          />
        </div>
      </div>
    </div>
  );
};
export default OutstandingOverduePage;
