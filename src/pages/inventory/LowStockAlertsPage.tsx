import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { LowStockAlertItem, inventoryService } from '../../services/inventoryService';
import { formatQuantity } from '../../utils/formatters';
import { AlertTriangle, ShoppingCart, Factory, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const LowStockAlertsPage: React.FC = () => {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<LowStockAlertItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    inventoryService.getLowStockAlerts().then((data) => {
      setAlerts(data);
      setLoading(false);
    });
  }, []);

  const columns: Column<LowStockAlertItem>[] = [
    {
      header: 'Item Code',
      accessorKey: 'code',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="font-monospace fw-semibold text-primary">{row.code}</span>,
    },
    {
      header: 'Item Description',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold text-danger">{row.name}</div>
          <span className="badge bg-light text-secondary border small">{String(row.category || '').replace(/_/g, ' ')}</span>
        </div>
      ),
    },
    {
      header: 'Classification',
      accessorKey: 'type',
      cell: (row) => (
        <span className={`badge ${row.type === 'RAW_MATERIAL' ? 'bg-primary-subtle text-primary' : 'bg-info-subtle text-info'} small`}>
          {String(row.type || '').replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      header: 'Current Stock',
      accessorKey: 'currentStock',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold text-danger">{formatQuantity(row.currentStock, row.unit)}</span>,
    },
    {
      header: 'Safety Minimum',
      accessorKey: 'minStockLevel',
      align: 'right',
      cell: (row) => <span>{formatQuantity(row.minStockLevel, row.unit)}</span>,
    },
    {
      header: 'Deficit Quantity',
      accessorKey: 'deficit',
      align: 'right',
      cell: (row) => (
        <span className="text-danger fw-bold">
          -{formatQuantity(row.deficit, row.unit)}
        </span>
      ),
    },
    {
      header: 'Preferred Vendor / Plant',
      accessorKey: 'preferredVendorName',
      cell: (row) => <span className="text-secondary small">{row.preferredVendorName || 'In-House Production'}</span>,
    },
    {
      header: 'Suggested Replenishment Action',
      accessorKey: 'suggestedAction',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-between gap-2">
          <span className="small text-muted">{row.suggestedAction}</span>
          <button
            type="button"
            className="btn btn-sm btn-primary p-1 px-2 text-nowrap"
            style={{ fontSize: '0.75rem' }}
            onClick={() => {
              if (row.type === 'RAW_MATERIAL') navigate('/purchasing/orders');
              else navigate('/production/entry');
            }}
          >
            {row.type === 'RAW_MATERIAL' ? 'Issue PO' : 'Plan Batch'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Critical Low Stock & Reorder Alerts"
        subtitle="Operational inventory running below safety minimums requiring immediate supplier reorders or production runs"
      />

      <div className="alert alert-danger py-3 small d-flex align-items-center gap-2 mb-3">
        <AlertTriangle size={20} className="text-danger flex-shrink-0" />
        <div>
          <strong>Safety Inventory Breach:</strong> {alerts.length} operational items are currently below safety
          stock thresholds. Prevent manufacturing downtime by issuing vendor purchase orders or scheduling production batches.
        </div>
      </div>

      <DataTable
        columns={columns}
        data={alerts}
        title="Active Inventory Deficits"
        searchPlaceholder="Search low stock items..."
        searchFilterKeys={['name', 'code', 'preferredVendorName']}
        exportFilename="low_stock_alerts"
      />
    </div>
  );
};

