import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { masterService } from '../../services/masterService';
import { RawMaterial, FinishedProduct } from '../../types';
import { formatCurrency, formatQuantity } from '../../utils/formatters';
import { Printer, Download, Boxes } from 'lucide-react';

interface InventoryReportRow {
  code: string;
  name: string;
  type: string;
  unit: string;
  opening: number;
  current: number;
  minLevel: number;
  rate: number;
  valuation: number;
  status: string;
}

export const InventoryReportsPage: React.FC = () => {
  const [rows, setRows] = useState<InventoryReportRow[]>([]);
  const [filterType, setFilterType] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      masterService.getRawMaterials(),
      masterService.getFinishedProducts(),
    ]).then(([rm, fp]) => {
      const data: InventoryReportRow[] = [];

      rm.forEach((m) => {
        data.push({
          code: m.code,
          name: m.name,
          type: 'Raw Material',
          unit: m.unit,
          opening: m.openingStock,
          current: m.currentStock,
          minLevel: m.minStockLevel,
          rate: m.lastPurchaseRate,
          valuation: m.currentStock * m.lastPurchaseRate,
          status: m.currentStock <= m.minStockLevel ? 'Low Stock' : 'Adequate',
        });
      });

      fp.forEach((p) => {
        data.push({
          code: p.code,
          name: p.name,
          type: 'Finished SKU',
          unit: p.unit,
          opening: 200,
          current: p.currentStock,
          minLevel: p.minStockLevel,
          rate: p.sellingPrice,
          valuation: p.currentStock * p.sellingPrice,
          status: p.currentStock <= p.minStockLevel ? 'Low Stock' : 'Adequate',
        });
      });

      setRows(data);
      setLoading(false);
    });
  }, []);

  const filtered = rows.filter((r) => filterType === 'ALL' || r.type === filterType);
  const totalValuation = filtered.reduce((sum, r) => sum + r.valuation, 0);

  const columns: Column<InventoryReportRow>[] = [
    {
      header: 'Item Code',
      accessorKey: 'code',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary">{row.code}</span>,
    },
    {
      header: 'Item Description',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.name}</span>,
    },
    {
      header: 'Category',
      accessorKey: 'type',
      sortable: true,
      cell: (row) => (
        <span className={`badge ${row.type === 'Raw Material' ? 'bg-primary-subtle text-primary' : 'bg-info-subtle text-info'} small`}>
          {row.type}
        </span>
      ),
    },
    {
      header: 'Current Stock',
      accessorKey: 'current',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className={`fw-bold ${row.status === 'Low Stock' ? 'text-danger' : 'text-dark'}`}>
          {formatQuantity(row.current, row.unit)}
        </span>
      ),
    },
    {
      header: 'Min Threshold',
      accessorKey: 'minLevel',
      align: 'right',
      cell: (row) => <span>{formatQuantity(row.minLevel, row.unit)}</span>,
    },
    {
      header: 'Unit Basis (₹)',
      accessorKey: 'rate',
      align: 'right',
      cell: (row) => <span>{formatCurrency(row.rate)}</span>,
    },
    {
      header: 'Inventory Valuation',
      accessorKey: 'valuation',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.valuation)}</span>,
    },
    {
      header: 'Stock Status',
      accessorKey: 'status',
      cell: (row) => (
        <span className={`badge ${row.status === 'Low Stock' ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'} small`}>
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Comprehensive Inventory Master Report"
        subtitle="Live audit of raw ingredients and finished ice cream tubs derived directly from active store balances"
        actions={
          <div className="d-flex align-items-center gap-2">
            <div className="bg-white border rounded p-2 px-3 text-end">
              <span className="text-muted small text-uppercase">Filtered Valuation: </span>
              <strong className="text-primary ms-1">{formatCurrency(totalValuation)}</strong>
            </div>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}>
              <Printer size={14} className="me-1" />
              Print Report
            </button>
          </div>
        }
      />

      <DataTable
        columns={columns}
        data={filtered}
        title="Inventory Report Records"
        searchPlaceholder="Search inventory items..."
        searchFilterKeys={['name', 'code', 'type']}
        exportFilename="inventory_master_report"
        extraFilters={
          <select
            className="form-select form-select-sm"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{ width: 'auto' }}
          >
            <option value="ALL">All Items</option>
            <option value="Raw Material">Raw Materials</option>
            <option value="Finished SKU">Finished Goods SKUs</option>
          </select>
        }
      />
    </div>
  );
};

