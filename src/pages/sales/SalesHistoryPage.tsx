import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SalesOrder } from '../../types';
import { salesService } from '../../services/salesService';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const SalesHistoryPage: React.FC = () => {
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    salesService.getSalesOrders().then((data) => {
      setOrders(data);
      setLoading(false);
    });
  }, []);

  const columns: Column<SalesOrder>[] = [
    {
      header: 'Order #',
      accessorKey: 'orderNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary">{row.orderNumber}</span>,
    },
    {
      header: 'Customer',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Order Date',
      accessorKey: 'orderDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.orderDate)}</span>,
    },
    {
      header: 'Delivery Target',
      accessorKey: 'requiredDeliveryDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.requiredDeliveryDate)}</span>,
    },
    {
      header: 'Total Order Value',
      accessorKey: 'grandTotal',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.grandTotal)}</span>,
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
        title="Sales Order History & Fulfillment Log"
        subtitle="Complete chronological register of all commercial sales orders, deliveries, and fulfillment rates"
      />

      <DataTable
        columns={columns}
        data={orders}
        title="Historical Sales Register"
        searchPlaceholder="Search order #, customer..."
        searchFilterKeys={['orderNumber', 'customerName', 'status']}
        exportFilename="sales_history_register"
      />
    </div>
  );
};

