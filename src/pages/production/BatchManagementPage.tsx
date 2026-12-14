import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { ProductionBatch } from '../../types';
import { productionService } from '../../services/productionService';
import { formatDate, formatDateTime, formatQuantity } from '../../utils/formatters';
import { Package, Eye, QrCode, Printer, Clock, History, Truck, ArrowRight, Trash2, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { CHILLMOUNT_LOGO } from '../../constants/assets';

export const BatchManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const { canEdit } = useAuth();
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedBatch, setSelectedBatch] = useState<ProductionBatch | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isLabelOpen, setIsLabelOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    productionService.getBatches().then((data) => {
      setBatches(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async () => {
    if (deleteTargetId) {
      await productionService.deleteBatch(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  const handleOpenView = (b: ProductionBatch) => {
    setSelectedBatch(b);
    setIsViewOpen(true);
  };

  const handleOpenLabel = (b: ProductionBatch) => {
    setSelectedBatch(b);
    setIsLabelOpen(true);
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
      header: 'Output Produced (Bulk)',
      cell: (row) => {
        const target = row.actualMixQuantity || row.plannedQuantity || 0;
        const produced = row.totalFinishedProduced || 0;
        const pending = Math.max(0, target - produced);
        return (
          <div>
            <span className="fw-semibold">
              {formatQuantity(produced, 'Bulk')} / {formatQuantity(target, row.unit)}
            </span>
            {row.currentStage === 'INCOMPLETE' && pending > 0 && (
              <div className="text-warning-emphasis small fw-semibold">
                {formatQuantity(pending, row.unit)} Pending
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: 'Available Stock',
      accessorKey: 'currentAvailableQuantity',
      align: 'right',
      cell: (row) => (
        <span className="fw-bold text-success">
          {formatQuantity(row.currentAvailableQuantity, row.unit)}
        </span>
      ),
    },
    {
      header: 'Operator',
      accessorKey: 'operatorName',
      cell: (row) => <span className="text-secondary small">{row.operatorName}</span>,
    },
    {
      header: 'Current Stage',
      accessorKey: 'currentStage',
      sortable: true,
      cell: (row) => <StatusBadge status={row.currentStage} />,
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          <button
            type="button"
            className="btn btn-sm btn-light p-1"
            title="View Traceability Details"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenView(row);
            }}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-light p-1 text-primary"
            title="Batch QA Label Preview"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenLabel(row);
            }}
          >
            <QrCode size={15} />
          </button>
          {canEdit && row.currentStage === 'INCOMPLETE' && (
            <button
              type="button"
              className="btn btn-sm btn-warning p-1 px-2 d-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.72rem' }}
              title="Complete Remaining Pending Batch"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/production/flavor-allocation?batch=${row.id}`);
              }}
            >
              <ArrowRight size={13} />
              <span>Allocate Pending</span>
            </button>
          )}
          {canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-light p-1 text-danger"
              title="Delete Batch"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTargetId(row.id);
              }}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Batch Register & Full Traceability"
        subtitle="End-to-end auditability from raw milk pasteurization to aging, flavor splits, and dispatched orders"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={() => navigate('/production/entry')}
            >
              <Plus size={16} />
              <span>New Production Batch</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={batches}
        title="Manufacturing Batches Register"
        searchPlaceholder="Search batch code, recipe, base mix, operator..."
        searchFilterKeys={['batchCode', 'recipeName', 'baseProduct', 'operatorName']}
        exportFilename="batch_register"
        onRowClick={handleOpenView}
      />

      {/* Batch Details & Traceability Modal */}
      {selectedBatch && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Batch Traceability: ${selectedBatch.batchCode}`}
          subtitle={`Formula: ${selectedBatch.recipeName} | Output: ${selectedBatch.actualMixQuantity} ${selectedBatch.unit}`}
          maxWidth="750px"
          footer={
            <div className="d-flex justify-content-between w-100">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={() => {
                  setIsViewOpen(false);
                  setIsLabelOpen(true);
                }}
              >
                <QrCode size={14} className="me-1" />
                Print QA Batch Label
              </button>
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => setIsViewOpen(false)}>
                Close
              </button>
            </div>
          }
        >
          {/* Traceability Timeline */}
          <div className="p-3 bg-light rounded mb-3">
            <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
              <History size={16} className="text-primary" />
              Traceability Journey & Processing Timeline
            </h6>

            <div className="d-flex flex-column gap-3 position-relative ps-4 border-start ms-2">
              <div>
                <span className="badge bg-primary small mb-1">Step 1: Raw Materials Inward & Formulation</span>
                <p className="small text-secondary mb-0">
                  Produced on {formatDate(selectedBatch.productionDate)} by {selectedBatch.operatorName}. Consumed milk
                  base components, cream, sugars, and stabilizer blend.
                </p>
              </div>

              <div>
                <span className="badge bg-warning small mb-1">Step 2: 12-Hour Cold Aging</span>
                <p className="small text-secondary mb-0">
                  Transferred to Aging Silo. Started {selectedBatch.agingStartTime ? formatDateTime(selectedBatch.agingStartTime) : 'Scheduled'}.{' '}
                  {selectedBatch.actualAgingEnd ? `Aging completed at ${formatDateTime(selectedBatch.actualAgingEnd)}.` : 'In Aging Tank.'}
                </p>
              </div>

              <div>
                <span className="badge bg-info small mb-1">Step 3: Churning & Flavor Allocation</span>
                <p className="small text-secondary mb-0">
                  {selectedBatch.flavorAllocations.length > 0
                    ? `Base mix split into: ${selectedBatch.flavorAllocations.map((f) => `${f.flavorName} (${f.finishedQuantity} Bulk)`).join(', ')}.`
                    : 'Awaiting flavor split.'}
                  {selectedBatch.currentStage === 'INCOMPLETE' && (
                    <span className="d-block text-warning-emphasis fw-semibold mt-1">
                      Incomplete batch: {formatQuantity(Math.max(0, (selectedBatch.actualMixQuantity || selectedBatch.plannedQuantity) - (selectedBatch.totalFinishedProduced || 0)), selectedBatch.unit)} remaining pending.
                    </span>
                  )}
                </p>
              </div>

              <div>
                <span className="badge bg-success small mb-1">Step 4: Blast Freezing & Commercial Fulfillment</span>
                <p className="small text-secondary mb-0">
                  Remaining available stock: <strong>{selectedBatch.currentAvailableQuantity} {selectedBatch.unit}</strong>.
                  Dispatched portions assigned via Sales Order Delivery Challans with cold-chain temp logger validation.
                </p>
              </div>
            </div>
          </div>

          {/* Consumed Ingredients */}
          <h6 className="fw-bold mb-2">Ingredients Consumed from Inventory</h6>
          <div className="table-responsive border rounded mb-3">
            <table className="bms-table">
              <thead>
                <tr>
                  <th>Component</th>
                  <th>Planned</th>
                  <th>Actual Consumed</th>
                  <th>UOM</th>
                </tr>
              </thead>
              <tbody>
                {selectedBatch.ingredientsConsumed.map((ing, i) => (
                  <tr key={i}>
                    <td className="fw-semibold">{ing.materialName}</td>
                    <td>{ing.plannedQty}</td>
                    <td className="text-danger fw-semibold">-{ing.actualQty}</td>
                    <td>
                      <span className="badge bg-light text-secondary border">{ing.unit}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}

      {/* Printable Batch QA Label Modal */}
      {selectedBatch && (
        <Modal
          isOpen={isLabelOpen}
          onClose={() => setIsLabelOpen(false)}
          title="Print-Friendly Batch QA Label"
          maxWidth="500px"
          footer={
            <div className="d-flex justify-content-between w-100">
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsLabelOpen(false)}>
                Close
              </button>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}>
                <Printer size={14} className="me-1" />
                Print Label
              </button>
            </div>
          }
        >
          <div className="p-3 border rounded border-2 border-dark printable-card bg-white">
            <div className="d-flex justify-content-between align-items-start border-bottom pb-2 mb-2">
              <div className="d-flex align-items-center gap-2">
                <img
                  src={CHILLMOUNT_LOGO}
                  alt="Chillmount"
                  className="rounded-circle"
                  style={{ width: 34, height: 34, objectFit: 'cover', border: '1px solid #d4af37' }}
                />
                <div>
                  <h6 className="fw-bold mb-0 text-dark">MOUNTAIN ENTERPRISES</h6>
                  <div className="small text-muted" style={{ fontSize: '0.7rem' }}>
                    FSSAI Lic: 11521034000512 | Thirumullaivoyal, Chennai
                  </div>
                </div>
              </div>
              <div className="badge bg-dark text-white font-monospace">BATCH QA LABEL</div>
            </div>

            <div className="text-center my-3 py-2 bg-light rounded">
              <div className="text-muted small text-uppercase fw-bold">Internal Batch Code</div>
              <h4 className="fw-bold font-monospace text-primary mb-0">{selectedBatch.batchCode}</h4>
            </div>

            <div className="row g-2 small mb-3">
              <div className="col-6">
                <span className="text-muted">Master Formula:</span>
                <div className="fw-semibold text-truncate">{selectedBatch.recipeName}</div>
              </div>
              <div className="col-6">
                <span className="text-muted">Production Date:</span>
                <div className="fw-semibold">{formatDate(selectedBatch.productionDate)}</div>
              </div>
              <div className="col-6">
                <span className="text-muted">Total Run Output:</span>
                <div className="fw-semibold">{formatQuantity(selectedBatch.actualMixQuantity, selectedBatch.unit)}</div>
              </div>
              <div className="col-6">
                <span className="text-muted">Storage Protocol:</span>
                <div className="fw-semibold text-danger">Keep Frozen at -18°C</div>
              </div>
            </div>

            {/* Mock QR Code representation */}
            <div className="d-flex align-items-center justify-content-between p-2 border rounded bg-light">
              <div className="d-flex align-items-center gap-2">
                <div className="p-2 bg-white border rounded">
                  <QrCode size={38} className="text-dark" />
                </div>
                <div className="small">
                  <div className="fw-bold">GS1 / 2D Barcode Placeholder</div>
                  <div className="text-muted" style={{ fontSize: '0.68rem' }}>
                    Future backend scan integration
                  </div>
                </div>
              </div>
              <span className="badge bg-success-subtle text-success">QC PASSED</span>
            </div>
          </div>
        </Modal>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Production Batch?"
        message="Are you sure you want to permanently delete this batch? Consumed raw materials will be restored back to inventory and batch traceability records will be removed."
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </div>
  );
};

