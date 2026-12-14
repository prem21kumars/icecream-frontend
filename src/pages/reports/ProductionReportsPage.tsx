import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { productionService } from '../../services/productionService';
import { ProductionBatch } from '../../types';
import { formatDate, formatQuantity } from '../../utils/formatters';
import { Factory, CheckCircle2, Clock, FileSpreadsheet } from 'lucide-react';
import { exportToCsv } from '../../utils/csvExport';

export const ProductionReportsPage: React.FC = () => {
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [stageFilter, setStageFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productionService.getBatches().then((data) => {
      setBatches(data);
      setLoading(false);
    });
  }, []);

  const filtered = batches.filter((b) => {
    const stage = b.currentStage || (b as any).status || 'PLANNED';
    return stageFilter === 'ALL' || stage === stageFilter;
  });

  const totalPlanned = filtered.reduce((sum, b) => sum + (b.plannedQuantity || 0), 0);
  const totalActual = filtered.reduce(
    (sum, b) => sum + (b.totalFinishedProduced || b.actualMixQuantity || b.plannedQuantity || 0),
    0
  );
  const avgYield = totalPlanned > 0 ? (totalActual / totalPlanned) * 100 : 100;
  const completedBatches = filtered.filter(
    (b) => (b.currentStage || (b as any).status) === 'COMPLETED'
  ).length;
  const inProgressBatches = filtered.filter((b) => {
    const s = b.currentStage || (b as any).status;
    return s === 'AGING' || s === 'AGED' || s === 'FLAVOR_ALLOCATION' || s === 'IN_PROGRESS';
  }).length;

  const handleExport = () => {
    exportToCsv(
      'Production_Reports',
      filtered.map((b) => {
        const stage = b.currentStage || (b as any).status || 'PLANNED';
        const actual = b.totalFinishedProduced || b.actualMixQuantity || b.plannedQuantity;
        return {
          'Batch Code': b.batchCode,
          Recipe: b.recipeName,
          Date: b.productionDate,
          'Planned Qty (LTR)': b.plannedQuantity,
          'Actual Qty (LTR)': actual,
          'Yield %': b.plannedQuantity ? Math.round((actual / b.plannedQuantity) * 100) : 100,
          Stage: String(stage).replace(/_/g, ' '),
          'Aging Start': b.agingStartTime || 'N/A',
          'Aging Complete': b.actualAgingEnd || b.expectedAgingEnd || 'N/A',
        };
      })
    );
  };

  const columns: Column<ProductionBatch>[] = [
    {
      header: 'Batch Code',
      accessorKey: 'batchCode',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary font-monospace">{row.batchCode}</span>,
    },
    {
      header: 'Recipe / Base Mix',
      accessorKey: 'recipeName',
      sortable: true,
      cell: (row) => (
        <div>
          <span className="fw-semibold">{row.recipeName}</span>
          {row.baseProduct && <div className="text-muted extra-small">{row.baseProduct}</div>}
        </div>
      ),
    },
    {
      header: 'Date',
      accessorKey: 'productionDate',
      sortable: true,
      cell: (row) => formatDate(row.productionDate),
    },
    {
      header: 'Planned Output',
      accessorKey: 'plannedQuantity',
      sortable: true,
      align: 'right',
      cell: (row) => `${formatQuantity(row.plannedQuantity)} ${row.unit || 'LTR'}`,
    },
    {
      header: 'Actual Output',
      align: 'right',
      cell: (row) => {
        const actual = row.totalFinishedProduced || row.actualMixQuantity;
        return (
          <span className="fw-bold">
            {actual ? `${formatQuantity(actual)} ${row.unit || 'LTR'}` : <span className="text-muted">In Progress</span>}
          </span>
        );
      },
    },
    {
      header: 'Batch Yield',
      align: 'right',
      cell: (row) => {
        const actual = row.totalFinishedProduced || row.actualMixQuantity;
        if (!actual || !row.plannedQuantity) return <span className="text-muted">Pending</span>;
        const yieldPercent = ((actual / row.plannedQuantity) * 100).toFixed(1);
        const isGood = Number(yieldPercent) >= 98;
        return (
          <span className={`badge ${isGood ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
            {yieldPercent}%
          </span>
        );
      },
    },
    {
      header: 'Stage / Status',
      accessorKey: 'currentStage',
      sortable: true,
      cell: (row) => {
        const stage = row.currentStage || (row as any).status;
        return stage ? <StatusBadge status={stage} /> : <span className="badge bg-secondary-subtle text-secondary">PLANNED</span>;
      },
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Production & Batch Yield Reports"
        subtitle="Manufacturing performance, base mix utilization, aging duration, and SKU output metrics"
        breadcrumbs={[
          { label: 'Reports', path: '/reports/production' },
          { label: 'Production Reports' },
        ]}
        actions={
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => window.print()}>
              Print
            </button>
            <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleExport}>
              <FileSpreadsheet size={16} /> Export CSV
            </button>
          </div>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-primary border-4 p-3 bg-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Total Production</div>
                <div className="h3 fw-bold text-dark mb-0 mt-1">{formatQuantity(totalActual)} LTR</div>
              </div>
              <div className="p-3 bg-primary-subtle text-primary rounded-circle">
                <Factory size={24} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-success border-4 p-3 bg-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Overall Yield %</div>
                <div className="h3 fw-bold text-dark mb-0 mt-1">{avgYield.toFixed(1)}%</div>
              </div>
              <div className="p-3 bg-success-subtle text-success rounded-circle">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-warning border-4 p-3 bg-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Active Aging / Processing</div>
                <div className="h3 fw-bold text-dark mb-0 mt-1">{inProgressBatches}</div>
              </div>
              <div className="p-3 bg-warning-subtle text-warning rounded-circle">
                <Clock size={24} />
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-info border-4 p-3 bg-white">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small fw-medium">Completed Batches</div>
                <div className="h3 fw-bold text-dark mb-0 mt-1">{completedBatches}</div>
              </div>
              <div className="p-3 bg-info-subtle text-info rounded-circle">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
          <h6 className="mb-0 fw-bold">Batch Production Log</h6>
          <div className="d-flex gap-2">
            <select
              className="form-select form-select-sm"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              style={{ minWidth: '160px' }}
            >
              <option value="ALL">All Stages</option>
              <option value="COMPLETED">Completed</option>
              <option value="AGING">Aging (10-12h)</option>
              <option value="AGED">Aged & Ready</option>
              <option value="FLAVOR_ALLOCATION">Flavor Allocation</option>
              <option value="PACKAGING">Packaging</option>
              <option value="PLANNED">Planned</option>
            </select>
          </div>
        </div>
        <div className="card-body p-0">
          <DataTable
            columns={columns}
            data={filtered}
            loading={loading}
            emptyMessage="No production records match the current filters."
          />
        </div>
      </div>
    </div>
  );
};
export default ProductionReportsPage;
