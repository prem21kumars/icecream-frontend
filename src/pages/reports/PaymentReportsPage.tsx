import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { paymentService } from '../../services/paymentService';
import { CustomerPayment } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { CreditCard, Banknote, Landmark, Smartphone, FileSpreadsheet } from 'lucide-react';
import { exportToCsv } from '../../utils/csvExport';

export const PaymentReportsPage: React.FC = () => {
  const [payments, setPayments] = useState<CustomerPayment[]>([]);
  const [methodFilter, setMethodFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentService.getPayments().then((res) => {
      setPayments(res || []);
      setLoading(false);
    });
  }, []);

  const filtered = payments.filter((p) => {
    const m = p.paymentMethod || (p as any).paymentMode || 'NEFT_RTGS';
    return methodFilter === 'ALL' || m === methodFilter;
  });

  const totalCollected = filtered.reduce((s, p) => s + (p.amount || 0), 0);
  const neftTotal = payments
    .filter((p) => (p.paymentMethod || (p as any).paymentMode) === 'NEFT_RTGS')
    .reduce((s, p) => s + (p.amount || 0), 0);
  const upiTotal = payments
    .filter((p) => (p.paymentMethod || (p as any).paymentMode) === 'UPI')
    .reduce((s, p) => s + (p.amount || 0), 0);
  const chequeTotal = payments
    .filter((p) => (p.paymentMethod || (p as any).paymentMode) === 'CHEQUE')
    .reduce((s, p) => s + (p.amount || 0), 0);
  const cashTotal = payments
    .filter((p) => (p.paymentMethod || (p as any).paymentMode) === 'CASH')
    .reduce((s, p) => s + (p.amount || 0), 0);

  const handleExport = () => {
    exportToCsv(
      'Payment_Collections_Report',
      filtered.map((p) => ({
        'Reference #': p.paymentReference || (p as any).receiptNumber || 'N/A',
        Date: p.paymentDate,
        Customer: p.customerName,
        'Payment Method': String(p.paymentMethod || (p as any).paymentMode || 'OTHER').replace(/_/g, ' / '),
        'Bank Reference': p.bankReference || (p as any).referenceNumber || 'N/A',
        Amount: p.amount,
        Notes: p.notes || '',
      }))
    );
  };

  const columns: Column<CustomerPayment>[] = [
    {
      header: 'Reference #',
      accessorKey: 'paymentReference',
      sortable: true,
      cell: (row) => (
        <span className="fw-semibold text-primary font-monospace">
          {row.paymentReference || (row as any).receiptNumber}
        </span>
      ),
    },
    {
      header: 'Date',
      accessorKey: 'paymentDate',
      sortable: true,
      cell: (row) => formatDate(row.paymentDate),
    },
    {
      header: 'Customer',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Payment Channel',
      sortable: true,
      cell: (row) => {
        const method = row.paymentMethod || (row as any).paymentMode || 'OTHER';
        return (
          <span className="badge bg-light text-dark border">
            {String(method).replace(/_/g, ' / ')}
          </span>
        );
      },
    },
    {
      header: 'Bank / UTR Ref',
      cell: (row) => (
        <span className="font-monospace small text-muted">
          {row.bankReference || (row as any).referenceNumber || '—'}
        </span>
      ),
    },
    {
      header: 'Amount Collected',
      accessorKey: 'amount',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold text-success">{formatCurrency(row.amount)}</span>,
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Payment Collections & Receipts Report"
        subtitle="Customer inward remittances, payment channel reconciliation, and banking deposits"
        breadcrumbs={[
          { label: 'Reports', path: '/reports/payments' },
          { label: 'Payment Reports' },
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

      {/* Mode KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-primary border-4 p-3 bg-white">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small fw-medium">NEFT / RTGS</div>
                <div className="h4 fw-bold text-dark mb-0 mt-1">{formatCurrency(neftTotal)}</div>
              </div>
              <div className="p-3 bg-primary-subtle text-primary rounded-circle">
                <Landmark size={20} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-info border-4 p-3 bg-white">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small fw-medium">UPI / QR Remittances</div>
                <div className="h4 fw-bold text-dark mb-0 mt-1">{formatCurrency(upiTotal)}</div>
              </div>
              <div className="p-3 bg-info-subtle text-info rounded-circle">
                <Smartphone size={20} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-warning border-4 p-3 bg-white">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small fw-medium">Bank Cheques</div>
                <div className="h4 fw-bold text-dark mb-0 mt-1">{formatCurrency(chequeTotal)}</div>
              </div>
              <div className="p-3 bg-warning-subtle text-warning rounded-circle">
                <CreditCard size={20} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-success border-4 p-3 bg-white">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div className="text-muted small fw-medium">Cash Collections</div>
                <div className="h4 fw-bold text-dark mb-0 mt-1">{formatCurrency(cashTotal)}</div>
              </div>
              <div className="p-3 bg-success-subtle text-success rounded-circle">
                <Banknote size={20} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
          <h6 className="mb-0 fw-bold">Collections Register</h6>
          <div>
            <select
              className="form-select form-select-sm"
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              style={{ minWidth: '160px' }}
            >
              <option value="ALL">All Payment Channels</option>
              <option value="NEFT_RTGS">NEFT / RTGS</option>
              <option value="UPI">UPI / QR</option>
              <option value="CHEQUE">Bank Cheque</option>
              <option value="CASH">Cash Deposit</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
            </select>
          </div>
        </div>
        <div className="card-body p-0">
          <DataTable
            columns={columns}
            data={filtered}
            loading={loading}
            emptyMessage="No payment entries found matching the filter."
          />
        </div>
      </div>
    </div>
  );
};
export default PaymentReportsPage;
