import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { customerService } from '../../services/customerService';
import { salesService } from '../../services/salesService';
import { invoiceService } from '../../services/invoiceService';
import { Customer, SalesOrder, Invoice } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { ShoppingBag, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import { exportToCsv } from '../../utils/csvExport';

interface CustomerSummaryRow {
  customerId: string;
  name: string;
  city: string;
  gstin?: string;
  orderCount: number;
  totalInvoiceAmount: number;
  totalPaid: number;
  outstandingBalance: number;
  creditLimit: number;
}

export const CustomerWiseSalesPage: React.FC = () => {
  const [rows, setRows] = useState<CustomerSummaryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      customerService.getAll(),
      salesService.getSalesOrders(),
      invoiceService.getInvoices(),
    ]).then(([customers, orders, invoices]) => {
      const summary: CustomerSummaryRow[] = (customers || []).map((c: Customer) => {
        const custOrders = (orders || []).filter((o: SalesOrder) => o.customerId === c.id || o.customerName === c.name);
        const custInvoices = (invoices || []).filter((i: Invoice) => i.customerId === c.id || i.customerName === c.name);

        const totalInv = custInvoices.reduce((sum, i) => sum + (i.grandTotal || (i as any).totalAmount || 0), 0);
        const totalPaid = custInvoices.reduce((sum, i) => sum + (i.receivedAmount || (i as any).paidAmount || 0), 0);
        const outstanding = custInvoices.reduce(
          (sum, i) =>
            sum +
            (i.outstandingAmount !== undefined
              ? i.outstandingAmount
              : (i.grandTotal || (i as any).totalAmount || 0) - (i.receivedAmount || (i as any).paidAmount || 0)),
          0
        );

        let cityStr = 'Solan / Pune';
        if (typeof c.billingAddress === 'string') {
          const parts = c.billingAddress.split(',');
          if (parts.length > 1) cityStr = parts[parts.length - 2]?.trim() || cityStr;
        } else if (c.billingAddress && typeof c.billingAddress === 'object') {
          cityStr = (c.billingAddress as any).city || cityStr;
        }

        return {
          customerId: c.id,
          name: c.name,
          city: cityStr,
          gstin: c.gstin,
          orderCount: custOrders.length,
          totalInvoiceAmount: totalInv,
          totalPaid: totalPaid,
          outstandingBalance: outstanding,
          creditLimit: c.creditLimit || 0,
        };
      });

      setRows(summary);
      setLoading(false);
    });
  }, []);

  const totalSales = rows.reduce((sum, r) => sum + r.totalInvoiceAmount, 0);
  const totalOutstanding = rows.reduce((sum, r) => sum + r.outstandingBalance, 0);

  const handleExport = () => {
    exportToCsv(
      'Customer_Wise_Sales',
      rows.map((r) => ({
        'Customer Name': r.name,
        City: r.city,
        GSTIN: r.gstin || 'Unregistered',
        'Order Count': r.orderCount,
        'Total Sales (Rs)': r.totalInvoiceAmount,
        'Total Paid (Rs)': r.totalPaid,
        'Outstanding (Rs)': r.outstandingBalance,
        'Credit Limit': r.creditLimit,
      }))
    );
  };

  const columns: Column<CustomerSummaryRow>[] = [
    {
      header: 'Customer Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <span className="fw-semibold text-primary">{row.name}</span>
          <div className="text-muted extra-small">
            {row.city} • {row.gstin || 'Non-GST'}
          </div>
        </div>
      ),
    },
    {
      header: 'Orders Placed',
      accessorKey: 'orderCount',
      sortable: true,
      align: 'center',
      cell: (row) => <span className="badge bg-light text-dark border">{row.orderCount}</span>,
    },
    {
      header: 'Total Invoiced',
      accessorKey: 'totalInvoiceAmount',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-semibold">{formatCurrency(row.totalInvoiceAmount)}</span>,
    },
    {
      header: 'Collections',
      accessorKey: 'totalPaid',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="text-success fw-semibold">{formatCurrency(row.totalPaid)}</span>,
    },
    {
      header: 'Outstanding Balance',
      accessorKey: 'outstandingBalance',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className={`fw-bold ${row.outstandingBalance > 0 ? 'text-danger' : 'text-muted'}`}>
          {formatCurrency(row.outstandingBalance)}
        </span>
      ),
    },
    {
      header: 'Credit Health',
      accessorKey: 'creditLimit',
      cell: (row) => {
        if (!row.creditLimit) return <span className="text-muted small">No limit</span>;
        const utilPercent = Math.round((row.outstandingBalance / row.creditLimit) * 100);
        const isOver = utilPercent > 90;
        return (
          <div>
            <div className="small fw-semibold">{utilPercent}% used</div>
            <div className="progress mt-1" style={{ height: 4 }}>
              <div
                className={`progress-bar ${isOver ? 'bg-danger' : 'bg-primary'}`}
                style={{ width: `${Math.min(Math.max(utilPercent, 0), 100)}%` }}
              />
            </div>
          </div>
        );
      },
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Customer Sales & Receivables Matrix"
        subtitle="Customer transaction summary, total order volume, lifetime billing, and credit utilization"
        breadcrumbs={[
          { label: 'Reports', path: '/reports/customer-sales' },
          { label: 'Customer-Wise Sales' },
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

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6">
          <div className="card shadow-sm border-0 border-start border-primary border-4 p-3 bg-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Total Billed Turnover</div>
                <div className="h3 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalSales)}</div>
              </div>
              <div className="p-3 bg-primary-subtle text-primary rounded-circle">
                <ShoppingBag size={24} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-6">
          <div className="card shadow-sm border-0 border-start border-danger border-4 p-3 bg-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Total Receivables Outstanding</div>
                <div className="h3 fw-bold text-danger mb-0 mt-1">{formatCurrency(totalOutstanding)}</div>
              </div>
              <div className="p-3 bg-danger-subtle text-danger rounded-circle">
                <AlertTriangle size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom">
          <h6 className="mb-0 fw-bold">Customer Ledger Summary</h6>
        </div>
        <div className="card-body p-0">
          <DataTable columns={columns} data={rows} loading={loading} emptyMessage="No customer sales data available." />
        </div>
      </div>
    </div>
  );
};
export default CustomerWiseSalesPage;
