import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { SalesOrder, FinishedProduct } from '../../types';
import { salesService } from '../../services/salesService';
import { masterService } from '../../services/masterService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Layers, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const StockAllocationPage: React.FC = () => {
  const { canEdit } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [products, setProducts] = useState<FinishedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [soList, prodList] = await Promise.all([
      salesService.getSalesOrders(),
      masterService.getFinishedProducts(),
    ]);
    setOrders(soList);
    setProducts(prodList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAllocate = async (orderId: string) => {
    await salesService.updateOrderStatus(orderId, 'STOCK_ALLOCATED');
    loadData();
  };

  const columns: Column<SalesOrder>[] = [
    {
      header: 'Order #',
      accessorKey: 'orderNumber',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="fw-semibold text-primary">{row.orderNumber}</span>,
    },
    {
      header: 'Customer',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Delivery Due',
      accessorKey: 'requiredDeliveryDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.requiredDeliveryDate)}</span>,
    },
    {
      header: 'Required SKUs & Flavors',
      cell: (row) => (
        <div>
          {row.items.map((it, idx) => {
            const prod = products.find((p) => p.id === it.productId);
            const isAvail = prod ? prod.currentStock >= it.quantity : false;
            return (
              <div key={idx} className="small d-flex align-items-center gap-1 mb-1">
                <span className={isAvail ? 'text-success' : 'text-danger'}>
                  {it.quantity} {it.unit} {it.flavor}
                </span>
                <span className="badge bg-light text-secondary border" style={{ fontSize: '0.65rem' }}>
                  Avail: {prod ? prod.currentStock : 0}
                </span>
              </div>
            );
          })}
        </div>
      ),
    },
    {
      header: 'Order Value',
      accessorKey: 'grandTotal',
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.grandTotal)}</span>,
    },
    {
      header: 'Allocation Status',
      accessorKey: 'status',
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Action',
      align: 'right',
      cell: (row) => {
        if (row.status === 'CONFIRMED') {
          return (
            <button
              type="button"
              className="btn btn-sm btn-primary p-1 px-2 d-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.75rem' }}
              onClick={() => handleAllocate(row.id)}
            >
              <CheckCircle2 size={13} />
              <span>Allocate Stock</span>
            </button>
          );
        }
        if (row.status === 'STOCK_ALLOCATED') {
          return (
            <button
              type="button"
              className="btn btn-sm btn-outline-success p-1 px-2"
              style={{ fontSize: '0.75rem' }}
              onClick={() => navigate('/sales/dispatch')}
            >
              Dispatch Bay →
            </button>
          );
        }
        return <span className="small text-muted">Allocated</span>;
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Finished Goods Stock Allocation"
        subtitle="Reserve cold room inventory for confirmed orders and verify fulfillment readiness"
      />

      <DataTable
        columns={columns}
        data={orders.filter((o) => o.status !== 'DRAFT' && o.status !== 'CANCELLED')}
        title="Orders Staging & Stock Reservation"
        searchPlaceholder="Search order #, customer..."
        searchFilterKeys={['orderNumber', 'customerName', 'status']}
        exportFilename="stock_allocation_register"
      />
    </div>
  );
};

