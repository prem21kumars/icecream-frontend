import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { purchasingService } from '../../services/purchasingService';
import { PurchaseOrder } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ShoppingCart, CheckCircle, Clock, FileSpreadsheet } from 'lucide-react';
import { exportToCsv } from '../../utils/csvExport';

export const PurchaseReportsPage: React.FC = () => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [vendorFilter, setVendorFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    purchasingService.getPurchaseOrders().then((res) => {
      setOrders(res || []);
      setLoading(false);
    });
  }, []);

  const vendors = Array.from(new Set(orders.map((o) => o.vendorName).filter(Boolean)));

  const filteredOrders = orders.filter((o) => {
    const matchVendor = vendorFilter === 'ALL' || o.vendorName === vendorFilter;
    const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
    return matchVendor && matchStatus;
  });

  const getOrderTotal = (o: PurchaseOrder) => o.orderTotal || (o as any).totalAmount || 0;

  const totalSpend = filteredOrders.reduce((sum, o) => sum + getOrderTotal(o), 0);
  const pendingOrders = filteredOrders.filter(
    (o) => o.status === 'ORDERED' || o.status === 'PENDING_APPROVAL' || (o.status as any) === 'PENDING'
  ).length;
  const receivedOrders = filteredOrders.filter(
    (o) => o.status === 'RECEIVED' || o.status === 'PARTIALLY_RECEIVED'
  ).length;

  // Aggregate by vendor
  const vendorSummaryMap = filteredOrders.reduce((acc, o) => {
    const vName = o.vendorName || 'Unknown Vendor';
    if (!acc[vName]) {
      acc[vName] = { vendor: vName, poCount: 0, totalAmount: 0 };
    }
    acc[vName].poCount += 1;
    acc[vName].totalAmount += getOrderTotal(o);
    return acc;
  }, {} as Record<string, { vendor: string; poCount: number; totalAmount: number }>);

  const vendorSummaryList = Object.values(vendorSummaryMap);

  const handleExport = () => {
    exportToCsv(
      'Purchase_Report',
      filteredOrders.map((o) => ({
        'PO Number': o.poNumber,
        Vendor: o.vendorName,
        'Order Date': o.orderDate,
        'Delivery Date': o.expectedDeliveryDate,
        'Items Count': o.items?.length || 0,
        'Total Amount': getOrderTotal(o),
        Status: o.status ? String(o.status).replace(/_/g, ' ') : 'ORDERED',
      }))
    );
  };

  const columns: Column<PurchaseOrder>[] = [
    {
      header: 'PO Number',
      accessorKey: 'poNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary font-monospace">{row.poNumber}</span>,
    },
    {
      header: 'Vendor Name',
      accessorKey: 'vendorName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.vendorName}</span>,
    },
    {
      header: 'Date',
      accessorKey: 'orderDate',
      sortable: true,
      cell: (row) => formatDate(row.orderDate),
    },
    {
      header: 'Line Items',
      cell: (row) => (
        <span className="badge bg-light text-dark border">
          {(row.items || []).map((i) => `${i.materialName} (${i.quantity} ${i.unit})`).join(', ') || 'No items'}
        </span>
      ),
    },
    {
      header: 'Total Value',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(getOrderTotal(row))}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      cell: (row) => {
        const s = row.status ? String(row.status) : 'ORDERED';
        let badgeClass = 'bg-secondary-subtle text-secondary';
        if (s === 'RECEIVED') badgeClass = 'bg-success-subtle text-success';
        else if (s === 'ORDERED') badgeClass = 'bg-primary-subtle text-primary';
        else if (s === 'PARTIALLY_RECEIVED') badgeClass = 'bg-info-subtle text-info';
        else if (s === 'PENDING_APPROVAL') badgeClass = 'bg-warning-subtle text-warning';
        return <span className={`badge ${badgeClass}`}>{s.replace(/_/g, ' ')}</span>;
      },
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Purchase Reports & Analytics"
        subtitle="Consolidated analysis of purchase orders, vendor expenditures, and procurement fulfillment"
        breadcrumbs={[
          { label: 'Reports', path: '/reports/purchases' },
          { label: 'Purchase Reports' },
        ]}
        actions={
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={() => window.print()}>
              Print Report
            </button>
            <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleExport}>
              <FileSpreadsheet size={16} /> Export Excel / CSV
            </button>
          </div>
        }
      />

      {/* Summary KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 border-start border-primary border-4 p-3 bg-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Total Purchase Spend</div>
                <div className="h3 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalSpend)}</div>
              </div>
              <div className="p-3 bg-primary-subtle text-primary rounded-circle">
                <ShoppingCart size={24} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 border-start border-warning border-4 p-3 bg-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Active / Pending Deliveries</div>
                <div className="h3 fw-bold text-dark mb-0 mt-1">{pendingOrders} Orders</div>
              </div>
              <div className="p-3 bg-warning-subtle text-warning rounded-circle">
                <Clock size={24} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 border-start border-success border-4 p-3 bg-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Fulfilled / Received POs</div>
                <div className="h3 fw-bold text-dark mb-0 mt-1">{receivedOrders} Orders</div>
              </div>
              <div className="p-3 bg-success-subtle text-success rounded-circle">
                <CheckCircle size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Vendor Spend Breakdown Card */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm border-0 h-100">
            <div className="card-header bg-white py-3 border-bottom">
              <h6 className="mb-0 fw-bold">Vendor Spend Concentration</h6>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light small">
                    <tr>
                      <th>Vendor</th>
                      <th className="text-center">POs</th>
                      <th className="text-end">Total Spend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendorSummaryList.map((v, i) => (
                      <tr key={i}>
                        <td className="fw-semibold small">{v.vendor}</td>
                        <td className="text-center small">{v.poCount}</td>
                        <td className="text-end fw-bold small text-primary">{formatCurrency(v.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Filters and Detailed Purchase Register */}
        <div className="col-12 col-lg-8">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white py-3 border-bottom d-flex flex-wrap gap-2 justify-content-between align-items-center">
              <h6 className="mb-0 fw-bold">Purchase Order Register</h6>
              <div className="d-flex gap-2">
                <select
                  className="form-select form-select-sm"
                  value={vendorFilter}
                  onChange={(e) => setVendorFilter(e.target.value)}
                  style={{ minWidth: '150px' }}
                >
                  <option value="ALL">All Vendors</option>
                  {vendors.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                <select
                  className="form-select form-select-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{ minWidth: '130px' }}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ORDERED">ORDERED</option>
                  <option value="RECEIVED">RECEIVED</option>
                  <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
                  <option value="PARTIALLY_RECEIVED">PARTIALLY_RECEIVED</option>
                  <option value="DRAFT">DRAFT</option>
                </select>
              </div>
            </div>
            <div className="card-body p-0">
              <DataTable
                columns={columns}
                data={filteredOrders}
                loading={loading}
                emptyMessage="No purchase orders found matching the filter criteria."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default PurchaseReportsPage;
