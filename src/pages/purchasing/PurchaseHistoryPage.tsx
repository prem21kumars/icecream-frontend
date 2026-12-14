import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PurchaseOrder } from '../../types';
import { purchasingService } from '../../services/purchasingService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { History, Filter, Download } from 'lucide-react';

export const PurchaseHistoryPage: React.FC = () => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    purchasingService.getPurchaseOrders().then((data) => {
      setOrders(data);
      setLoading(false);
    });
  }, []);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'ALL') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const columns: Column<PurchaseOrder>[] = [
    {
      header: 'PO #',
      accessorKey: 'poNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary">{row.poNumber}</span>,
    },
    {
      header: 'Vendor Name',
      accessorKey: 'vendorName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.vendorName}</span>,
    },
    {
      header: 'Order Date',
      accessorKey: 'orderDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.orderDate)}</span>,
    },
    {
      header: 'Expected Delivery',
      accessorKey: 'expectedDeliveryDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.expectedDeliveryDate)}</span>,
    },
    {
      header: 'Items Summary',
      cell: (row) => (
        <span className="small text-secondary">
          {row.items.map((i) => `${i.quantity} ${i.unit} ${i.materialName}`).join(', ')}
        </span>
      ),
    },
    {
      header: 'Total Order Value',
      accessorKey: 'orderTotal',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.orderTotal)}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Purchase Procurement History"
        subtitle="Complete chronological register of all purchase orders, fulfillment cycles, and procurement costs"
      />

      <DataTable
        columns={columns}
        data={filteredOrders}
        title="Procurement History"
        searchPlaceholder="Search order #, vendor or material..."
        searchFilterKeys={['poNumber', 'vendorName']}
        exportFilename="purchase_history"
        extraFilters={
          <select
            className="form-select form-select-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="ALL">All Statuses</option>
            <option value="RECEIVED">Received</option>
            <option value="PARTIALLY_RECEIVED">Partially Received</option>
            <option value="ORDERED">Ordered</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        }
      />
    </div>
  );
};

