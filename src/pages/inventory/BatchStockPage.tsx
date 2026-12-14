import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProductionBatch } from '../../types';
import { productionService } from '../../services/productionService';
import { formatDate, formatQuantity } from '../../utils/formatters';
import { Package, Eye, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const BatchStockPage: React.FC = () => {
  const navigate = useNavigate();
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productionService.getBatches().then((data) => {
      setBatches(data);
      setLoading(false);
    });
  }, []);

  const columns: Column<ProductionBatch>[] = [
    {
      header: 'Batch Code',
      accessorKey: 'batchCode',
      sortable: true,
      width: '180px',
      cell: (row) => <span className="font-monospace fw-bold text-primary">{row.batchCode}</span>,
    },
    {
      header: 'Recipe / Base Product',
      accessorKey: 'recipeName',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.recipeName}</div>
          <span className="badge bg-light text-secondary border small">{row.baseProduct}</span>
        </div>
      ),
    },
    {
      header: 'Production Date',
      accessorKey: 'productionDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.productionDate)}</span>,
    },
    {
      header: 'Total Output Produced (Bulk)',
      cell: (row) => (
        <span className="fw-semibold">
          {row.totalFinishedProduced
            ? formatQuantity(row.totalFinishedProduced, 'Bulk')
            : formatQuantity(row.actualMixQuantity, row.unit)}
        </span>
      ),
    },
    {
      header: 'Current Available Stock',
      accessorKey: 'currentAvailableQuantity',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className="fw-bold text-success">
          {formatQuantity(row.currentAvailableQuantity, row.unit)}
        </span>
      ),
    },
    {
      header: 'Flavors Packed',
      cell: (row) => (
        <div className="d-flex flex-wrap gap-1">
          {row.flavorAllocations.length > 0 ? (
            row.flavorAllocations.map((fa, i) => (
              <span key={i} className="badge bg-light text-dark border small">
                {fa.flavorName} ({fa.finishedQuantity})
              </span>
            ))
          ) : (
            <span className="text-muted small">In Base Tank</span>
          )}
        </div>
      ),
    },
    {
      header: 'Batch Stage',
      accessorKey: 'currentStage',
      sortable: true,
      cell: (row) => <StatusBadge status={row.currentStage} />,
    },
    {
      header: 'Traceability',
      align: 'right',
      cell: (row) => (
        <button
          type="button"
          className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 ms-auto"
          onClick={() => navigate('/reports/batch-traceability')}
        >
          <History size={13} />
          <span style={{ fontSize: '0.72rem' }}>Trace</span>
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Batch-Wise Inventory Stock"
        subtitle="Track finished goods and aging mix stock isolated by manufacturing batch codes and flavor allocations"
      />

      <DataTable
        columns={columns}
        data={batches}
        title="Manufacturing Batch Stock Register"
        searchPlaceholder="Search batch code, recipe, flavor..."
        searchFilterKeys={['batchCode', 'recipeName', 'baseProduct']}
        exportFilename="batch_inventory_stock"
      />
    </div>
  );
};

