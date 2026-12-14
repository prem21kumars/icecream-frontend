import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { invoiceService } from '../../services/invoiceService';
import { Invoice } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { FileSpreadsheet } from 'lucide-react';
import { exportToCsv } from '../../utils/csvExport';

export const GstNonGstReportsPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [activeTab, setActiveTab] = useState<'GST' | 'NON_GST'>('GST');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoiceService.getInvoices().then((res) => {
      setInvoices(res || []);
      setLoading(false);
    });
  }, []);

  const gstInvoices = invoices.filter(
    (i) => (i.invoiceType || (i as any).type) === 'GST' || (i as any).type === 'GST_INVOICE'
  );
  const nonGstInvoices = invoices.filter(
    (i) => (i.invoiceType || (i as any).type) === 'NON_GST' || (i as any).type === 'NON_GST_INVOICE'
  );

  const displayedInvoices = activeTab === 'GST' ? gstInvoices : nonGstInvoices;

  const totalGstTaxable = gstInvoices.reduce((s, i) => s + (i.taxableAmount || i.subtotal || 0), 0);
  const totalCgst = gstInvoices.reduce((s, i) => s + (i.cgstTotal || (i as any).cgst || 0), 0);
  const totalSgst = gstInvoices.reduce((s, i) => s + (i.sgstTotal || (i as any).sgst || 0), 0);
  const totalGstGross = gstInvoices.reduce((s, i) => s + (i.grandTotal || (i as any).totalAmount || 0), 0);
  const totalNonGstGross = nonGstInvoices.reduce((s, i) => s + (i.grandTotal || (i as any).totalAmount || 0), 0);

  const handleExport = () => {
    exportToCsv(
      `GSTR1_Sales_Report_${activeTab}`,
      displayedInvoices.map((i) => ({
        'Invoice Number': i.invoiceNumber,
        Date: i.invoiceDate,
        'Customer Name': i.customerName,
        'Customer GSTIN': i.customerGstin || 'URP',
        'Taxable Value': i.taxableAmount || i.subtotal || 0,
        'CGST (2.5%)': i.cgstTotal || (i as any).cgst || 0,
        'SGST (2.5%)': i.sgstTotal || (i as any).sgst || 0,
        'Total Tax': i.taxAmount || (i as any).taxTotal || 0,
        'Total Invoice Value': i.grandTotal || (i as any).totalAmount || 0,
        'Place of Supply': (i as any).placeOfSupply || 'Maharashtra (27)',
      }))
    );
  };

  const gstColumns: Column<Invoice>[] = [
    {
      header: 'Invoice #',
      accessorKey: 'invoiceNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary font-monospace">{row.invoiceNumber}</span>,
    },
    {
      header: 'Date',
      accessorKey: 'invoiceDate',
      sortable: true,
      cell: (row) => formatDate(row.invoiceDate),
    },
    {
      header: 'Customer & GSTIN',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.customerName}</div>
          <span className="text-muted extra-small font-monospace">{row.customerGstin || 'Unregistered'}</span>
        </div>
      ),
    },
    {
      header: 'Taxable Val (₹)',
      sortable: true,
      align: 'right',
      cell: (row) => formatCurrency(row.taxableAmount || row.subtotal || 0),
    },
    {
      header: 'CGST (2.5%)',
      sortable: true,
      align: 'right',
      cell: (row) => formatCurrency(row.cgstTotal || (row as any).cgst || 0),
    },
    {
      header: 'SGST (2.5%)',
      sortable: true,
      align: 'right',
      cell: (row) => formatCurrency(row.sgstTotal || (row as any).sgst || 0),
    },
    {
      header: 'Gross Total (₹)',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className="fw-bold">{formatCurrency(row.grandTotal || (row as any).totalAmount || 0)}</span>
      ),
    },
  ];

  const nonGstColumns: Column<Invoice>[] = [
    {
      header: 'Bill #',
      accessorKey: 'invoiceNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary font-monospace">{row.invoiceNumber}</span>,
    },
    {
      header: 'Date',
      accessorKey: 'invoiceDate',
      sortable: true,
      cell: (row) => formatDate(row.invoiceDate),
    },
    {
      header: 'Customer',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Bill Amount (₹)',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className="fw-bold">{formatCurrency(row.grandTotal || (row as any).totalAmount || 0)}</span>
      ),
    },
    {
      header: 'Payment Status',
      sortable: true,
      cell: (row) => {
        const s = row.paymentStatus || (row as any).status || 'PENDING';
        return <span className="badge bg-secondary-subtle text-secondary">{String(s).replace(/_/g, ' ')}</span>;
      },
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="GST & Non-GST Sales Tax Reports"
        subtitle="Statutory GSTR-1 sales schedules, CGST / SGST split computation, and non-taxable billing"
        breadcrumbs={[
          { label: 'Reports', path: '/reports/invoices' },
          { label: 'GST/Non-GST Sales' },
        ]}
        actions={
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => window.print()}>
              Print
            </button>
            <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleExport}>
              <FileSpreadsheet size={16} /> Export GSTR-1 Format (CSV)
            </button>
          </div>
        }
      />

      {/* Statutory Tax Summary */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-primary border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">GST Taxable Turnover</div>
            <div className="h3 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalGstTaxable)}</div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-info border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">CGST Collected (2.5%)</div>
            <div className="h3 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalCgst)}</div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-info border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">SGST Collected (2.5%)</div>
            <div className="h3 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalSgst)}</div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-secondary border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">Non-GST Turnover</div>
            <div className="h3 fw-bold text-secondary mb-0 mt-1">{formatCurrency(totalNonGstGross)}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'GST' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('GST')}
          >
            GST Tax Invoices ({gstInvoices.length})
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === 'NON_GST' ? 'active fw-bold' : ''}`}
            onClick={() => setActiveTab('NON_GST')}
          >
            Non-GST Commercial Invoices ({nonGstInvoices.length})
          </button>
        </li>
      </ul>

      <div className="card shadow-sm border-0">
        <div className="card-body p-0">
          <DataTable
            columns={activeTab === 'GST' ? gstColumns : nonGstColumns}
            data={displayedInvoices}
            loading={loading}
            emptyMessage={`No ${activeTab === 'GST' ? 'GST Tax' : 'Non-GST'} invoices found.`}
          />
        </div>
      </div>
    </div>
  );
};
export default GstNonGstReportsPage;
