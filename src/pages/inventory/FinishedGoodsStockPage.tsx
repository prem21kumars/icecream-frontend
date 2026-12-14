import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FinishedProduct } from '../../types';
import { inventoryService } from '../../services/inventoryService';
import { formatCurrency, formatQuantity } from '../../utils/formatters';
import { Package, Factory } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const FinishedGoodsStockPage: React.FC = () => {
  const navigate = useNavigate();
  const [stock, setStock] = useState<FinishedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inventoryService.getFinishedGoodsStock().then((data) => {
      setStock(data);
      setLoading(false);
    });
  }, []);

  const totalValuation = stock.reduce((sum, item) => sum + item.currentStock * item.sellingPrice, 0);

  const columns: Column<FinishedProduct>[] = [
    {
      header: 'SKU Code',
      accessorKey: 'code',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="fw-semibold text-primary">{row.code}</span>,
    },
    {
      header: 'Product Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.name}</div>
          <span className="badge bg-light text-secondary border small">{String(row.category || '').replace(/_/g, ' ')}</span>
        </div>
      ),
    },
    {
      header: 'Type / Pack Unit',
      cell: (row) => (
        <div>
          <span className="badge bg-info-subtle text-info small me-1">{row.productType}</span>
          <span className="badge bg-secondary-subtle text-secondary small">{row.unit}</span>
        </div>
      ),
    },
    {
      header: 'Current Stock',
      accessorKey: 'currentStock',
      sortable: true,
      align: 'right',
      cell: (row) => {
        const isLow = row.currentStock <= row.minStockLevel;
        return (
          <span className={`fw-bold ${isLow ? 'text-danger' : 'text-dark'}`}>
            {formatQuantity(row.currentStock, row.unit)}
          </span>
        );
      },
    },
    {
      header: 'Safety Threshold',
      accessorKey: 'minStockLevel',
      align: 'right',
      cell: (row) => <span>{formatQuantity(row.minStockLevel, row.unit)}</span>,
    },
    {
      header: 'Unit Selling Price',
      accessorKey: 'sellingPrice',
      align: 'right',
      sortable: true,
      cell: (row) => <span>{formatCurrency(row.sellingPrice)}</span>,
    },
    {
      header: 'Stock Realization Value',
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.currentStock * row.sellingPrice)}</span>,
    },
    {
      header: 'Status',
      cell: (row) => {
        const isLow = row.currentStock <= row.minStockLevel;
        return (
          <StatusBadge
            status={isLow ? 'WARNING' : 'ACTIVE'}
            label={isLow ? 'Low Inventory' : 'Adequate'}
          />
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Finished Goods Cold Room Inventory"
        subtitle="Current blast-frozen stock ready for dispatch in cold rooms (-20°C)"
        actions={
          <div className="d-flex align-items-center gap-2">
            <div className="bg-white border rounded p-2 px-3 text-end">
              <span className="text-muted small text-uppercase">Finished Goods Realization Value: </span>
              <strong className="text-success ms-1">{formatCurrency(totalValuation)}</strong>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => navigate('/production/entry')}
            >
              <Factory size={14} className="me-1" />
              Schedule Batch
            </button>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={stock}
        title="Finished Ice Cream SKUs"
        searchPlaceholder="Search product code, name, category..."
        searchFilterKeys={['name', 'code', 'category']}
        exportFilename="finished_goods_stock"
      />
    </div>
  );
};

