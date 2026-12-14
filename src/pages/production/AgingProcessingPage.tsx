import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ProductionBatch } from '../../types';
import { productionService } from '../../services/productionService';
import { useCompany } from '../../context/CompanyContext';
import { formatDate, formatDateTime, formatQuantity } from '../../utils/formatters';
import { Clock, CheckCircle2, PieChart, Info, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AgingProcessingPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings } = useCompany();
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedBatch, setSelectedBatch] = useState<ProductionBatch | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('Aging temperature held stable at 3.5°C. Viscosity and overrun index passed QA specifications.');

  const loadBatches = async () => {
    setLoading(true);
    const list = await productionService.getBatches();
    setBatches(list);
    setLoading(false);
  };

  useEffect(() => {
    loadBatches();
  }, []);

  const handleOpenCompleteModal = (batch: ProductionBatch) => {
    setSelectedBatch(batch);
    setIsModalOpen(true);
  };

  const handleMarkAged = async () => {
    if (!selectedBatch) return;
    await productionService.updateBatchStage(selectedBatch.id, 'AGED', { agingNotes: completionNotes });
    setIsModalOpen(false);
    loadBatches();
  };

  const columns: Column<ProductionBatch>[] = [
    {
      header: 'Batch Code',
      accessorKey: 'batchCode',
      sortable: true,
      width: '180px',
      cell: (row) => <span className="font-monospace fw-bold text-primary">{row.batchCode}</span>,
    },
    {
      header: 'Recipe / Base Mix',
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
      header: 'Mix Quantity',
      cell: (row) => <span className="fw-semibold">{formatQuantity(row.actualMixQuantity, row.unit)}</span>,
    },
    {
      header: 'Aging Started At',
      accessorKey: 'agingStartTime',
      cell: (row) => <span className="small">{formatDateTime(row.agingStartTime)}</span>,
    },
    {
      header: 'Expected Completion (~12h)',
      accessorKey: 'expectedAgingEnd',
      cell: (row) => <span className="small text-secondary">{formatDateTime(row.expectedAgingEnd)}</span>,
    },
    {
      header: 'Actual Completion',
      accessorKey: 'actualAgingEnd',
      cell: (row) => (
        <span className="small text-success fw-semibold">
          {row.actualAgingEnd ? formatDateTime(row.actualAgingEnd) : 'In Cold Soak Tank'}
        </span>
      ),
    },
    {
      header: 'Stage',
      accessorKey: 'currentStage',
      sortable: true,
      cell: (row) => <StatusBadge status={row.currentStage} />,
    },
    {
      header: 'Workflow Action',
      align: 'right',
      cell: (row) => {
        if (row.currentStage === 'AGING') {
          return (
            <button
              type="button"
              className="btn btn-sm btn-success p-1 px-2 d-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.75rem' }}
              onClick={() => handleOpenCompleteModal(row)}
            >
              <CheckCircle2 size={13} />
              <span>Mark Aging Complete</span>
            </button>
          );
        }
        if (row.currentStage === 'AGED') {
          return (
            <button
              type="button"
              className="btn btn-sm btn-primary p-1 px-2 d-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.75rem' }}
              onClick={() => navigate('/production/flavor-allocation')}
            >
              <PieChart size={13} />
              <span>Allocate Flavors →</span>
            </button>
          );
        }
        return (
          <span className="badge bg-light text-secondary border small">Stage Complete</span>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Aging & Processing Control"
        subtitle="Monitor refrigerated aging silos, milk-fat crystallization, and temperature stability"
      />

      <div className="alert alert-info py-3 small d-flex align-items-start gap-2 mb-3">
        <Info size={18} className="flex-shrink-0 mt-1" />
        <div>
          <strong>Configurable Aging Parameter:</strong> Meeting notes specify approximately 10–12 hours of cold
          aging before flavor addition and packaging. This is displayed as a configurable default
          (currently set to <strong>{settings.defaultAgingHours || 12} hours</strong>), not an inflexible business rule.
        </div>
      </div>

      <DataTable
        columns={columns}
        data={batches.filter((b) => b.currentStage !== 'COMPLETED' && b.currentStage !== 'CANCELLED')}
        title="Aging Silos & Processing Stage Register"
        searchPlaceholder="Search batch code or recipe..."
        searchFilterKeys={['batchCode', 'recipeName']}
        exportFilename="aging_batches"
      />

      {/* Confirmation Modal to Complete Aging */}
      {selectedBatch && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={`Mark Aging Complete: ${selectedBatch.batchCode}`}
          maxWidth="550px"
          footer={
            <>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-sm btn-success" onClick={handleMarkAged}>
                Confirm Aging Completion
              </button>
            </>
          }
        >
          <div className="row g-3">
            <div className="col-12">
              <p className="small text-secondary mb-2">
                Marking aging complete verifies that the base mix has matured for the required time in the chilled tank
                and is ready for churning and flavor allocation.
              </p>
            </div>
            <div className="col-6">
              <span className="text-muted small">Batch Code:</span>
              <div className="fw-bold font-monospace">{selectedBatch.batchCode}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Base Mix Quantity:</span>
              <div className="fw-bold">{formatQuantity(selectedBatch.actualMixQuantity, selectedBatch.unit)}</div>
            </div>
            <div className="col-12">
              <label className="form-label small fw-semibold">Quality Inspection & Viscosity Notes</label>
              <textarea
                className="form-control form-control-sm"
                rows={3}
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

