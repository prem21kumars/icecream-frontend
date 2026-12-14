import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ProductionBatch } from '../../types';
import { productionService } from '../../services/productionService';
import { formatDate, formatQuantity } from '../../utils/formatters';
import { History, Factory } from 'lucide-react';

export const ProductionHistoryPage: React.FC = () => {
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
      header: 'Formula Recipe',
      accessorKey: 'recipeName',
      sortable: true,
      cell: (row) => <span>{row.recipeName}</span>,
    },
    {
      header: 'Production Date',
      accessorKey: 'productionDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.productionDate)}</span>,
    },
    {
      header: 'Planned Qty',
      cell: (row) => <span>{formatQuantity(row.plannedQuantity, row.unit)}</span>,
    },
    {
      header: 'Actual Mix Qty',
      accessorKey: 'actualMixQuantity',
      cell: (row) => <span className="fw-semibold">{formatQuantity(row.actualMixQuantity, row.unit)}</span>,
    },
    {
      header: 'Output Produced (Bulk)',
      cell: (row) => {
        const target = row.actualMixQuantity || row.plannedQuantity || 0;
        const produced = row.totalFinishedProduced || 0;
        const pending = Math.max(0, target - produced);
        return (
          <div>
            <span className={`fw-bold ${row.currentStage === 'COMPLETED' ? 'text-success' : 'text-dark'}`}>
              {formatQuantity(produced, 'Bulk')}
            </span>
            {row.currentStage === 'INCOMPLETE' && pending > 0 && (
              <div className="small text-warning-emphasis fw-semibold">
                {formatQuantity(pending, row.unit)} Pending
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: 'Operator',
      accessorKey: 'operatorName',
      cell: (row) => <span className="small text-secondary">{row.operatorName}</span>,
    },
    {
      header: 'Current Stage',
      accessorKey: 'currentStage',
      sortable: true,
      cell: (row) => <StatusBadge status={row.currentStage} />,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Plant Production History & Logs"
        subtitle="Chronological archive of all pasteurized base runs, aging cycles, and finished ice cream packaging outputs"
      />

      <DataTable
        columns={columns}
        data={batches}
        title="Production Runs History"
        searchPlaceholder="Search batch code, recipe, operator..."
        searchFilterKeys={['batchCode', 'recipeName', 'operatorName']}
        exportFilename="production_history"
      />
    </div>
  );
};

