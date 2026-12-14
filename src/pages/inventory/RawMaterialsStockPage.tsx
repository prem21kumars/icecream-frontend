import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { RawMaterial } from '../../types';
import { inventoryService } from '../../services/inventoryService';
import { formatCurrency, formatQuantity } from '../../utils/formatters';
import { AlertTriangle, Boxes } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const RawMaterialsStockPage: React.FC = () => {
  const navigate = useNavigate();
  const [stock, setStock] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inventoryService.getRawMaterialsStock().then((data) => {
      setStock(data);
      setLoading(false);
    });
  }, []);

  const totalValue = stock.reduce((sum, item) => sum + item.currentStock * item.lastPurchaseRate, 0);

  const columns: Column<RawMaterial>[] = [
    {
      header: 'Item Code',
      accessorKey: 'code',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="fw-semibold text-primary">{row.code}</span>,
    },
    {
      header: 'Raw Material Name',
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
      header: 'Unit',
      accessorKey: 'unit',
      cell: (row) => <span className="badge bg-secondary-subtle text-secondary">{row.unit}</span>,
    },
    {
      header: 'Opening Stock',
      accessorKey: 'openingStock',
      align: 'right',
      cell: (row) => <span>{formatQuantity(row.openingStock, row.unit)}</span>,
    },
    {
      header: 'Current Stock',
      accessorKey: 'currentStock',
      sortable: true,
      align: 'right',
      cell: (row) => {
        const isLow = row.currentStock <= row.minStockLevel;
        return (
          <div className="text-end">
            <span className={`fw-bold ${isLow ? 'text-danger' : 'text-dark'}`}>
              {formatQuantity(row.currentStock, row.unit)}
            </span>
            {isLow && (
              <span className="badge bg-danger-subtle text-danger ms-1 small">
                Low
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Min Safety Level',
      accessorKey: 'minStockLevel',
      align: 'right',
      cell: (row) => <span>{formatQuantity(row.minStockLevel, row.unit)}</span>,
    },
    {
      header: 'Avg Rate',
      accessorKey: 'lastPurchaseRate',
      align: 'right',
      cell: (row) => <span>{formatCurrency(row.lastPurchaseRate)}</span>,
    },
    {
      header: 'Stock Valuation',
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.currentStock * row.lastPurchaseRate)}</span>,
    },
    {
      header: 'Stock Status',
      cell: (row) => {
        const isLow = row.currentStock <= row.minStockLevel;
        return (
          <StatusBadge
            status={isLow ? 'WARNING' : 'ACTIVE'}
            label={isLow ? 'Restock Required' : 'Healthy Level'}
          />
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Raw Material Inventory Stock"
        subtitle="Live quantities on hand for dairy liquids, cream, sugars, fruit purees, and packaging tubs"
        actions={
          <div className="d-flex align-items-center gap-2">
            <div className="bg-white border rounded p-2 px-3 text-end">
              <span className="text-muted small text-uppercase">Total Raw Stock Value: </span>
              <strong className="text-primary ms-1">{formatCurrency(totalValue)}</strong>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => navigate('/inventory/low-stock')}
            >
              <AlertTriangle size={14} className="me-1" />
              Low Stock Alerts
            </button>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={stock}
        title="Warehouse Raw Materials Inventory"
        searchPlaceholder="Search material name, code, category..."
        searchFilterKeys={['name', 'code', 'category']}
        exportFilename="raw_materials_stock"
      />
    </div>
  );
};

