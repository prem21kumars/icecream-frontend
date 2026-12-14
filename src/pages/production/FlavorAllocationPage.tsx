import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Modal } from '../../components/common/Modal';
import { ProductionBatch, FlavorAllocation } from '../../types';
import { productionService } from '../../services/productionService';
import { formatDate, formatQuantity } from '../../utils/formatters';
import { PieChart, Plus, Trash2, CheckCircle2, AlertTriangle, Edit2 } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function getBatchTarget(batch: ProductionBatch | null): number {
  if (!batch) return 0;
  return batch.actualMixQuantity || batch.plannedQuantity || 0;
}

function getBatchPending(batch: ProductionBatch | null): number {
  if (!batch) return 0;
  return Math.max(0, getBatchTarget(batch) - (batch.totalFinishedProduced || 0));
}

export const FlavorAllocationPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedBatchId = searchParams.get('batch') || '';

  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isPartialSave, setIsPartialSave] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [editingAlloc, setEditingAlloc] = useState<FlavorAllocation | null>(null);
  const [editForm, setEditForm] = useState<Partial<FlavorAllocation>>({});
  const [isUpdatingAlloc, setIsUpdatingAlloc] = useState(false);

  const [allocations, setAllocations] = useState<{
    flavorName: string;
    allocatedBaseQty: number;
    essenceQuantity: number;
    toppingDetails: string;
    packagingUnit: string;
    finishedQuantity: number;
    notes: string;
  }[]>([]);

  const isEligible = (b: ProductionBatch) =>
    b.currentStage === 'AGED' || b.currentStage === 'FLAVOR_ALLOCATION' || b.currentStage === 'INCOMPLETE';

  const loadData = async (preferredId?: string) => {
    setLoading(true);
    const bList = await productionService.getBatches();
    setBatches(bList);

    const eligible = bList.filter(isEligible);
    const target =
      (preferredId && eligible.find((b) => b.id === preferredId)) ||
      (requestedBatchId && eligible.find((b) => b.id === requestedBatchId)) ||
      eligible[0] ||
      null;

    if (target) {
      setSelectedBatchId(target.id);
      initializeAllocationsForBatch(target);
    } else {
      setSelectedBatchId('');
      setAllocations([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedBatch = batches.find((b) => b.id === selectedBatchId) || null;

  const initializeAllocationsForBatch = (b: ProductionBatch) => {
    const remaining = getBatchPending(b);
    const baseToSplit = b.currentStage === 'INCOMPLETE' ? remaining : getBatchTarget(b);

    if (b.flavorAllocations && b.flavorAllocations.length > 0 && b.currentStage !== 'INCOMPLETE') {
      setAllocations(
        b.flavorAllocations.map((fa) => ({
          flavorName: fa.flavorName,
          allocatedBaseQty: fa.allocatedBaseQty,
          essenceQuantity: fa.essenceQuantity,
          toppingDetails: fa.toppingDetails || '',
          packagingUnit: fa.packagingUnit,
          finishedQuantity: fa.finishedQuantity,
          notes: fa.notes || '',
        }))
      );
    } else {
      const half = Math.floor(baseToSplit / 2);
      const secondHalf = Math.max(0, baseToSplit - half);
      setAllocations([
        {
          flavorName: 'Vanilla Bean',
          allocatedBaseQty: half,
          essenceQuantity: Number((half * 0.01).toFixed(2)),
          toppingDetails: 'Natural Bourbon Vanilla extract added',
          packagingUnit: 'TUB',
          finishedQuantity: half,
          notes: 'Packed in 500ml printed tubs',
        },
        ...(secondHalf > 0
          ? [
            {
              flavorName: 'Alphonso Mango',
              allocatedBaseQty: secondHalf,
              essenceQuantity: Number((secondHalf * 0.01).toFixed(2)),
              toppingDetails: 'Alphonso Mango pulp swirl injected (15%)',
              packagingUnit: 'TUB',
              finishedQuantity: secondHalf,
              notes: 'Fruit swirl ripple added',
            },
          ]
          : []),
      ]);
    }
  };

  const handleSelectBatch = (batchId: string) => {
    setSelectedBatchId(batchId);
    const b = batches.find((item) => item.id === batchId);
    if (b) initializeAllocationsForBatch(b);
  };

  const handleAddFlavorRow = () => {
    setAllocations([
      ...allocations,
      {
        flavorName: 'Belgian Chocolate',
        allocatedBaseQty: 50,
        essenceQuantity: 0.5,
        toppingDetails: 'Cocoa essence & choco chips',
        packagingUnit: 'TUB',
        finishedQuantity: 50,
        notes: '',
      },
    ]);
  };

  const handleRemoveFlavorRow = (idx: number) => {
    setAllocations(allocations.filter((_, i) => i !== idx));
  };

  const handleAllocationChange = (idx: number, field: string, val: any) => {
    const updated = [...allocations];
    updated[idx] = {
      ...updated[idx],
      [field]:
        field === 'allocatedBaseQty' || field === 'essenceQuantity' || field === 'finishedQuantity'
          ? Number(val)
          : val,
    };
    setAllocations(updated);
  };

  const totalAllocatedBase = allocations.reduce((sum, a) => sum + (Number(a.allocatedBaseQty) || 0), 0);
  const totalFinishedUnits = allocations.reduce((sum, a) => sum + (Number(a.finishedQuantity) || 0), 0);
  const totalTargetMix = getBatchTarget(selectedBatch);
  const alreadyProduced = selectedBatch?.totalFinishedProduced || 0;
  const availableBase = selectedBatch?.currentStage === 'INCOMPLETE' ? getBatchPending(selectedBatch) : totalTargetMix;
  const isAllocationExceeded = totalAllocatedBase > availableBase;

  const handleCompleteProduction = async () => {
    if (!selectedBatch) return;
    setErrorMessage(null);

    if (isAllocationExceeded) {
      setErrorMessage(
        `Total allocated base (${totalAllocatedBase} ${selectedBatch.unit}) exceeds pending available mix (${availableBase} ${selectedBatch.unit})!`
      );
      return;
    }

    try {
      const updated = await productionService.allocateFlavors(selectedBatch.id, allocations);
      const target = getBatchTarget(updated);
      const pendingAfter = getBatchPending(updated);

      setIsSuccess(true);
      if (updated.currentStage === 'COMPLETED') {
        setIsPartialSave(false);
        setSuccessMessage(
          `Production Batch ${updated.batchCode} fully completed (${updated.totalFinishedProduced} / ${target} ${updated.unit})! Finished goods posted to inventory.`
        );
      } else {
        setIsPartialSave(true);
        setSuccessMessage(
          `Partial output recorded for Batch ${updated.batchCode}: ${updated.totalFinishedProduced} / ${target} ${updated.unit} completed, ${pendingAfter} ${updated.unit} remaining pending (Stage: INCOMPLETE).`
        );
      }
      await loadData(updated.currentStage === 'INCOMPLETE' ? updated.id : undefined);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to complete production run');
    }
  };

  const handleOpenEditAlloc = (fa: FlavorAllocation) => {
    setEditingAlloc(fa);
    setEditForm({
      flavorName: fa.flavorName,
      allocatedBaseQty: fa.allocatedBaseQty,
      essenceQuantity: fa.essenceQuantity,
      toppingDetails: fa.toppingDetails || '',
      packagingUnit: fa.packagingUnit || 'TUB',
      finishedQuantity: fa.finishedQuantity,
      notes: fa.notes || '',
    });
  };

  const handleSaveEditAlloc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBatch || !editingAlloc) return;
    setErrorMessage(null);
    setIsUpdatingAlloc(true);
    try {
      const updated = await productionService.updateFlavorAllocation(
        selectedBatch.id,
        editingAlloc.id,
        editForm
      );
      const target = getBatchTarget(updated);
      const pendingAfter = getBatchPending(updated);

      setEditingAlloc(null);
      setIsSuccess(true);
      if (updated.currentStage === 'COMPLETED') {
        setIsPartialSave(false);
        setSuccessMessage(
          `Updated recorded output for ${updated.batchCode}. Batch is now COMPLETED (${updated.totalFinishedProduced} / ${target} ${updated.unit})!`
        );
      } else {
        setIsPartialSave(true);
        setSuccessMessage(
          `Updated recorded output for ${updated.batchCode}: ${updated.totalFinishedProduced} Bulk recorded, ${pendingAfter} ${updated.unit} pending.`
        );
      }
      await loadData(updated.currentStage === 'INCOMPLETE' ? updated.id : undefined);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to update recorded output');
    } finally {
      setIsUpdatingAlloc(false);
    }
  };

  const eligibleBatches = batches.filter(isEligible);

  return (
    <div>
      <PageHeader
        title="Flavor Allocation & Freezing Split"
        subtitle="Divide aged base mixes into individual flavors, add fruit ripples and toppings, and finalize finished goods"
      />

      {isSuccess && (
        <div
          className={`alert ${isPartialSave ? 'alert-warning' : 'alert-success'} py-3 d-flex align-items-center justify-content-between mb-4`}
        >
          <div className="d-flex align-items-center gap-2">
            <CheckCircle2 size={20} className="flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-dark"
            onClick={() => navigate('/production/batches')}
          >
            View Batch Register →
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
          <AlertTriangle size={18} className="flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {!loading && eligibleBatches.length > 0 ? (
        <div className="row g-4">
          {/* Header Configuration */}
          <div className="col-12">
            <div className="card-bms">
              <div className="card-bms-body p-3">
                <div className="row g-3 align-items-center">
                  <div className="col-12 col-md-5">
                    <label className="form-label small fw-semibold">Select Aged / Incomplete Batch *</label>
                    <select
                      className="form-select form-select-sm font-monospace"
                      value={selectedBatchId}
                      onChange={(e) => handleSelectBatch(e.target.value)}
                    >
                      {eligibleBatches.map((b) => {
                        const target = getBatchTarget(b);
                        const pending = getBatchPending(b);
                        return (
                          <option key={b.id} value={b.id}>
                            {b.batchCode} - {b.recipeName} ({pending} / {target} {b.unit} pending) [{b.currentStage}]
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="col-6 col-md-4">
                    <div className="d-flex flex-wrap gap-3">
                      <div>
                        <span className="text-muted small d-block">Total / Produced:</span>
                        <strong className="text-dark">
                          {alreadyProduced} / {totalTargetMix} {selectedBatch?.unit}
                        </strong>
                      </div>
                      <div>
                        <span className="text-muted small d-block">Pending Available Mix:</span>
                        <strong className="fs-5 text-primary">
                          {availableBase} {selectedBatch?.unit}
                        </strong>
                      </div>
                      <div>
                        <span className="text-muted small d-block">Production Date:</span>
                        <strong className="small text-secondary">{formatDate(selectedBatch?.productionDate)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="col-6 col-md-3 text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                      onClick={handleAddFlavorRow}
                    >
                      <Plus size={14} />
                      <span>Add Flavor Split Row</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {selectedBatch && selectedBatch.flavorAllocations.length > 0 && selectedBatch.currentStage === 'INCOMPLETE' && (
            <div className="col-12">
              <div className="card-bms">
                <div className="card-bms-header">
                  <h6 className="card-bms-title">
                    Previously Recorded Output for {selectedBatch.batchCode} ({alreadyProduced} Bulk)
                  </h6>
                </div>
                <div className="table-responsive">
                  <table className="bms-table">
                    <thead>
                      <tr>
                        <th>Flavor</th>
                        <th>Base Used</th>
                        <th>Packaging</th>
                        <th>Output Produced (Bulk)</th>
                        <th style={{ width: 90, textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedBatch.flavorAllocations.map((fa) => (
                        <tr key={fa.id}>
                          <td className="fw-semibold">{fa.flavorName}</td>
                          <td>{formatQuantity(fa.allocatedBaseQty, selectedBatch.unit)}</td>
                          <td>{fa.packagingUnit}</td>
                          <td className="fw-bold text-success">{formatQuantity(fa.finishedQuantity, 'Bulk')}</td>
                          <td className="text-end">
                            <button
                              type="button"
                              className="btn btn-sm btn-light p-1 px-2 d-inline-flex align-items-center gap-1"
                              title="Edit Recorded Output"
                              onClick={() => handleOpenEditAlloc(fa)}
                            >
                              <Edit2 size={14} />
                              <span style={{ fontSize: '0.75rem' }}>Edit</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Allocation Table */}
          <div className="col-12">
            <div className="card-bms">
              <div className="card-bms-header">
                <h6 className="card-bms-title">Flavor Proportions & Packaging Allocation</h6>
                <div className="d-flex align-items-center gap-2">
                  <span className="text-muted small">Total Allocated:</span>
                  <span className={`fw-bold ${isAllocationExceeded ? 'text-danger' : 'text-success'}`}>
                    {totalAllocatedBase} / {availableBase} {selectedBatch?.unit}
                  </span>
                </div>
              </div>

              <div className="table-responsive">
                <table className="bms-table">
                  <thead>
                    <tr>
                      <th style={{ minWidth: 180 }}>Flavor Destination</th>
                      <th style={{ width: 130 }}>Allocated Base ({selectedBatch?.unit})</th>
                      <th style={{ width: 130 }}>Essence / Extract</th>
                      <th style={{ minWidth: 200 }}>Toppings & Inclusions</th>
                      <th style={{ width: 120 }}>Packaging Unit</th>
                      <th style={{ width: 140 }}>Bulk</th>
                      <th style={{ width: 50 }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {allocations.map((row, idx) => (
                      <tr key={idx}>
                        <td>
                          <input
                            type="text"
                            className="form-control form-control-sm fw-semibold"
                            value={row.flavorName}
                            onChange={(e) => handleAllocationChange(idx, 'flavorName', e.target.value)}
                            placeholder="e.g. Vanilla Bean"
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={row.allocatedBaseQty}
                            onWheel={(e) => e.currentTarget.blur()}
                            onChange={(e) => handleAllocationChange(idx, 'allocatedBaseQty', e.target.value)}
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            className="form-control form-control-sm"
                            value={row.essenceQuantity}
                            onWheel={(e) => e.currentTarget.blur()}
                            onChange={(e) => handleAllocationChange(idx, 'essenceQuantity', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={row.toppingDetails}
                            onChange={(e) => handleAllocationChange(idx, 'toppingDetails', e.target.value)}
                            placeholder="e.g. Mango puree swirl 15%"
                          />
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={row.packagingUnit}
                            onChange={(e) => handleAllocationChange(idx, 'packagingUnit', e.target.value)}
                          >
                            <option value="TUB">500ml Tub</option>
                            <option value="1LTR_TUB">1-Liter Tub</option>
                            <option value="4LTR_BULK">4-Liter Bulk Pack</option>
                            <option value="CUP">100ml Cup</option>
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm fw-bold text-success"
                            value={row.finishedQuantity}
                            onWheel={(e) => e.currentTarget.blur()}
                            onChange={(e) => handleAllocationChange(idx, 'finishedQuantity', e.target.value)}
                            required
                          />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-light text-danger p-1"
                            onClick={() => handleRemoveFlavorRow(idx)}
                            disabled={allocations.length <= 1}
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary and Confirmation Bar */}
              <div className="p-3 bg-light border-top d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div>
                  <span className="text-muted small d-block">This Run Output (Bulk) / Batch Completion Status:</span>
                  <strong className="fs-5 text-dark">
                    {alreadyProduced + totalFinishedUnits} Bulk / {totalTargetMix} {selectedBatch?.unit}{' '}
                    <span className="small fw-normal text-muted">
                      ({alreadyProduced + totalFinishedUnits >= totalTargetMix
                        ? 'Will mark COMPLETED'
                        : `${Math.max(0, totalTargetMix - (alreadyProduced + totalFinishedUnits))} remaining — INCOMPLETE`})
                    </span>
                  </strong>
                </div>

                <button
                  type="button"
                  className="btn btn-primary d-flex align-items-center gap-2 px-4"
                  disabled={isAllocationExceeded || totalAllocatedBase === 0 || totalFinishedUnits === 0}
                  onClick={handleCompleteProduction}
                >
                  <CheckCircle2 size={16} />
                  <span>Finalize Batch & Post Finished Goods</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card-bms p-5 text-center">
          <PieChart size={40} className="text-muted mb-2 mx-auto" />
          <h5 className="fw-semibold text-dark">
            {loading ? 'Loading Batches...' : 'No Aged or Incomplete Batches Available for Flavor Split'}
          </h5>
          <p className="text-muted small mb-3">
            To allocate flavors, please first initiate a production batch and mark aging complete (10–12 hours).
          </p>
          <div>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => navigate('/production/entry')}
            >
              Start New Production Batch
            </button>
          </div>
        </div>
      )}
      {/* Edit Recorded Output Modal */}
      <Modal
        isOpen={Boolean(editingAlloc)}
        onClose={() => setEditingAlloc(null)}
        title={`Edit Recorded Output: ${editingAlloc?.flavorName || ''}`}
        maxWidth="620px"
        footer={
          <>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              onClick={() => setEditingAlloc(null)}
              disabled={isUpdatingAlloc}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-alloc-form"
              className="btn btn-sm btn-primary"
              disabled={isUpdatingAlloc}
            >
              {isUpdatingAlloc ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        <form id="edit-alloc-form" onSubmit={handleSaveEditAlloc} className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Flavor Destination *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={editForm.flavorName || ''}
              onChange={(e) => setEditForm({ ...editForm, flavorName: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Packaging Unit</label>
            <select
              className="form-select form-select-sm"
              value={editForm.packagingUnit || 'TUB'}
              onChange={(e) => setEditForm({ ...editForm, packagingUnit: e.target.value })}
            >
              <option value="TUB">500ml Tub</option>
              <option value="1LTR_TUB">1-Liter Tub</option>
              <option value="4LTR_BULK">4-Liter Bulk Pack</option>
              <option value="CUP">100ml Cup</option>
            </select>
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Base Used ({selectedBatch?.unit}) *</label>
            <input
              type="number"
              step="any"
              className="form-control form-control-sm"
              value={editForm.allocatedBaseQty ?? 0}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => setEditForm({ ...editForm, allocatedBaseQty: Number(e.target.value) })}
              required
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Essence / Extract</label>
            <input
              type="number"
              step="0.01"
              className="form-control form-control-sm"
              value={editForm.essenceQuantity ?? 0}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => setEditForm({ ...editForm, essenceQuantity: Number(e.target.value) })}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Bulk Output *</label>
            <input
              type="number"
              step="any"
              className="form-control form-control-sm fw-bold text-success"
              value={editForm.finishedQuantity ?? 0}
              onWheel={(e) => e.currentTarget.blur()}
              onChange={(e) => setEditForm({ ...editForm, finishedQuantity: Number(e.target.value) })}
              required
            />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Toppings & Inclusions</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={editForm.toppingDetails || ''}
              onChange={(e) => setEditForm({ ...editForm, toppingDetails: e.target.value })}
            />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Notes</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={editForm.notes || ''}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
