import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { ProductionRecipe, RawMaterial, ProductionBatch } from '../../types';
import { productionService, IngredientAvailability } from '../../services/productionService';
import { masterService } from '../../services/masterService';
import { useCompany } from '../../context/CompanyContext';
import { formatQuantity, formatDate } from '../../utils/formatters';
import { AlertTriangle, CheckCircle2, Clock, ShieldAlert, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function getBatchTargetQty(batch: ProductionBatch): number {
  return batch.actualMixQuantity || batch.plannedQuantity || 0;
}

function getBatchPendingQty(batch: ProductionBatch): number {
  return Math.max(0, getBatchTargetQty(batch) - (batch.totalFinishedProduced || 0));
}

export const ProductionEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings } = useCompany();

  const [recipes, setRecipes] = useState<ProductionRecipe[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [selectedExistingBatchId, setSelectedExistingBatchId] = useState('');
  const [selectedRecipeId, setSelectedRecipeId] = useState('');
  const [plannedQty, setPlannedQty] = useState(500);
  const [actualQty, setActualQty] = useState(500);
  const [batchCode, setBatchCode] = useState('');
  const [productionDate, setProductionDate] = useState(new Date().toISOString().split('T')[0]);
  const [operatorName, setOperatorName] = useState('Suresh Patil (Senior Plant Operator)');
  const [productionNotes, setProductionNotes] = useState(
    'Pasteurized at 82°C for 25s, homogenized at 2500 PSI, transferred to Aging Silo #1 at 3.8°C.'
  );
  const [overrideStock, setOverrideStock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      masterService.getRecipes(),
      masterService.getRawMaterials(),
      productionService.getBatches(),
    ]).then(([rcpList, rmList, batchList]) => {
      setRecipes(rcpList);
      setRawMaterials(rmList);
      setBatches(batchList);
      if (rcpList.length > 0) {
        setSelectedRecipeId(rcpList[0].id);
        setPlannedQty(rcpList[0].standardBatchQuantity);
        setActualQty(rcpList[0].standardBatchQuantity);
      }
      setBatchCode(productionService.generateBatchCode());
      setLoading(false);
    });
  }, []);

  const incompleteBatches = useMemo(() => {
    return batches.filter(
      (b) =>
        b.currentStage === 'INCOMPLETE' ||
        (b.currentStage !== 'COMPLETED' &&
          b.currentStage !== 'CANCELLED' &&
          getBatchPendingQty(b) > 0 &&
          (b.totalFinishedProduced || 0) > 0)
    );
  }, [batches]);

  const selectedExistingBatch = useMemo(() => {
    return batches.find((b) => b.id === selectedExistingBatchId) || null;
  }, [batches, selectedExistingBatchId]);

  const selectedRecipe = useMemo(() => {
    return recipes.find((r) => r.id === selectedRecipeId) || null;
  }, [recipes, selectedRecipeId]);

  const handleSelectBatchOption = (batchId: string) => {
    setSelectedExistingBatchId(batchId);
    setErrorMessage(null);

    if (!batchId) {
      if (recipes.length > 0) {
        setSelectedRecipeId(recipes[0].id);
        setPlannedQty(recipes[0].standardBatchQuantity);
        setActualQty(recipes[0].standardBatchQuantity);
      }
      setBatchCode(productionService.generateBatchCode());
      setProductionDate(new Date().toISOString().split('T')[0]);
      setOperatorName('Suresh Patil (Senior Plant Operator)');
      setProductionNotes(
        'Pasteurized at 82°C for 25s, homogenized at 2500 PSI, transferred to Aging Silo #1 at 3.8°C.'
      );
      return;
    }

    const batch = batches.find((b) => b.id === batchId);
    if (!batch) return;
    const pendingQty = getBatchPendingQty(batch);
    setSelectedRecipeId(batch.recipeId);
    setBatchCode(batch.batchCode);
    setProductionDate(batch.productionDate || new Date().toISOString().split('T')[0]);
    setOperatorName(batch.operatorName);
    setPlannedQty(pendingQty > 0 ? pendingQty : getBatchTargetQty(batch));
    setActualQty(pendingQty > 0 ? pendingQty : getBatchTargetQty(batch));
    setProductionNotes(batch.notes || '');
  };

  // Recalculate ingredient consumption preview dynamically
  const ingredientPreview: IngredientAvailability[] = useMemo(() => {
    if (!selectedRecipe) return [];
    return productionService.calculateIngredientConsumption(selectedRecipe, plannedQty, rawMaterials);
  }, [selectedRecipe, plannedQty, rawMaterials]);

  const hasInsufficientStock = !selectedExistingBatch && ingredientPreview.some((i) => !i.isAvailable);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecipe) return;
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      if (selectedExistingBatch) {
        await productionService.updateBatchStage(selectedExistingBatch.id, 'INCOMPLETE', {
          productionDate,
          operatorName,
          notes: productionNotes,
        });
        navigate(`/production/flavor-allocation?batch=${selectedExistingBatch.id}`);
        return;
      }

      await productionService.createProductionBatch({
        recipe: selectedRecipe,
        productionDate,
        plannedQuantity: plannedQty,
        actualMixQuantity: actualQty,
        batchCode,
        operatorName,
        notes: productionNotes,
        overrideStockCheck: overrideStock,
      });

      // Navigate to Aging & Processing stage
      navigate('/production/aging');
    } catch (err: any) {
      const msg = err.message || 'Production failed to schedule';
      if (msg.toLowerCase().includes('duplicate entry')) {
        setDuplicateError(msg);
      } else {
        setErrorMessage(msg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Production Entry & Mix Formulation"
        subtitle="Formulate master base mix, verify ingredient inventory availability, and schedule aging"
      />

      {errorMessage && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
          <ShieldAlert size={18} className="flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-4">
          {/* Left Column: Batch Parameters */}
          <div className="col-12 col-lg-5">
            <div className="card-bms mb-3">
              <div className="card-bms-header">
                <h6 className="card-bms-title">Batch & Formulation Details</h6>
              </div>
              <div className="card-bms-body">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold">
                      Select Batch (New or Continue Incomplete Batch)
                    </label>
                    <select
                      className="form-select form-select-sm"
                      value={selectedExistingBatchId}
                      onChange={(e) => handleSelectBatchOption(e.target.value)}
                    >
                      <option value="">+ Create New Production Batch</option>
                      {incompleteBatches.map((b) => {
                        const total = getBatchTargetQty(b);
                        const used = b.totalFinishedProduced || 0;
                        const pending = getBatchPendingQty(b);
                        return (
                          <option key={b.id} value={b.id}>
                            {b.batchCode} — {b.recipeName} (Pending: {pending} / {total} {b.unit} | Used: {used} {b.unit})
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {selectedExistingBatch && (
                    <div className="col-12">
                      <div className="p-2 bg-warning-subtle border border-warning-subtle rounded small">
                        <div className="fw-bold text-warning-emphasis mb-1">
                          Incomplete Batch Selected: {selectedExistingBatch.batchCode}
                        </div>
                        <div className="d-flex flex-wrap gap-3 text-dark">
                          <span>
                            Total Mix: <strong>{formatQuantity(getBatchTargetQty(selectedExistingBatch), selectedExistingBatch.unit)}</strong>
                          </span>
                          <span>
                            Completed: <strong>{formatQuantity(selectedExistingBatch.totalFinishedProduced || 0, selectedExistingBatch.unit)}</strong>
                          </span>
                          <span className="text-danger fw-bold">
                            Pending: {formatQuantity(getBatchPendingQty(selectedExistingBatch), selectedExistingBatch.unit)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Select Master Recipe Formula *</label>
                    <select
                      className="form-select form-select-sm"
                      value={selectedRecipeId}
                      disabled={Boolean(selectedExistingBatch)}
                      onChange={(e) => {
                        const rid = e.target.value;
                        setSelectedRecipeId(rid);
                        const r = recipes.find((item) => item.id === rid);
                        if (r) {
                          setPlannedQty(r.standardBatchQuantity);
                          setActualQty(r.standardBatchQuantity);
                        }
                      }}
                      required
                    >
                      {recipes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Batch Code (Configurable) *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm font-monospace fw-bold"
                      value={batchCode}
                      readOnly={Boolean(selectedExistingBatch)}
                      onChange={(e) => setBatchCode(e.target.value)}
                      required
                    />
                    <span className="text-muted small" style={{ fontSize: '0.7rem' }}>
                      Format: {settings.defaultBatchCodePrefix}-YYYYMMDD-###
                    </span>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Operator / Pasteurizer</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={operatorName}
                      onChange={(e) => setOperatorName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">
                      {selectedExistingBatch ? 'Pending Quantity' : 'Planned Quantity'} ({selectedRecipe?.unit}) *
                    </label>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      value={plannedQty}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setPlannedQty(val);
                        setActualQty(val);
                      }}
                      required
                      min={1}
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Actual Tank Mix Quantity</label>
                    <input
                      type="number"
                      className="form-control form-control-sm"
                      value={actualQty}
                      onWheel={(e) => e.currentTarget.blur()}
                      onChange={(e) => setActualQty(Number(e.target.value))}
                      required
                      min={1}
                    />
                  </div>

                  <div className="col-12">
                    <div className="p-2 bg-light rounded small d-flex justify-content-between">
                      <span className="text-muted">Configured Aging Cycle:</span>
                      <span className="fw-bold text-primary">
                        {settings.defaultAgingHours || 12} Hours Cold Aging (4°C)
                      </span>
                    </div>
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Production Date *</label>
                    <input
                      type="date"
                      className="form-control form-control-sm"
                      value={productionDate}
                      onChange={(e) => setProductionDate(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Pasteurization & QA Notes</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows={2}
                      value={productionNotes}
                      onChange={(e) => setProductionNotes(e.target.value)}
                    />
                  </div>

                  {hasInsufficientStock && (
                    <div className="col-12">
                      <div className="p-3 bg-danger-subtle rounded border border-danger-subtle small">
                        <div className="d-flex align-items-center gap-1 text-danger fw-bold mb-1">
                          <AlertTriangle size={16} />
                          <span>Insufficient Raw Material Inventory</span>
                        </div>
                        <p className="mb-2 text-danger small">
                          One or more required recipe ingredients do not have sufficient stock on hand. The system prevents
                          negative inventory by default.
                        </p>
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="stockOverride"
                            checked={overrideStock}
                            onChange={(e) => setOverrideStock(e.target.checked)}
                          />
                          <label className="form-check-label text-danger fw-semibold" htmlFor="stockOverride">
                            Allow Supervisor Stock Override for this batch run
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="col-12">
                    <button
                      type="submit"
                      className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                      disabled={loading || isSubmitting || (hasInsufficientStock && !overrideStock)}
                    >
                      {selectedExistingBatch ? <ArrowRight size={16} /> : <Clock size={16} />}
                      <span>
                        {isSubmitting
                          ? 'Saving...'
                          : selectedExistingBatch
                            ? `Continue Batch (${getBatchPendingQty(selectedExistingBatch)} ${selectedExistingBatch.unit} Pending) →`
                            : 'Confirm Production Entry & Start Aging (12h)'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Real-time Ingredient Consumption Preview */}
          <div className="col-12 col-lg-7">
            <div className="card-bms">
              <div className="card-bms-header">
                <div>
                  <h6 className="card-bms-title">
                    {selectedExistingBatch
                      ? `Pending Batch Balance & Consumed Ingredients (${selectedExistingBatch.batchCode})`
                      : 'Real-Time Ingredient Consumption Preview'}
                  </h6>
                  <span className="text-muted small">
                    {selectedExistingBatch
                      ? `Production Date: ${formatDate(productionDate)} | Pending: ${formatQuantity(getBatchPendingQty(selectedExistingBatch), selectedExistingBatch.unit)}`
                      : `Dynamically scaled for ${plannedQty} ${selectedRecipe?.unit} batch output`}
                  </span>
                </div>
                <span className="badge bg-light text-secondary border">
                  Formula: {selectedRecipe?.code}
                </span>
              </div>

              {selectedExistingBatch && (
                <div className="px-3 pt-3">
                  <div className="alert alert-info py-2 small mb-0">
                    Raw materials for <strong>{selectedExistingBatch.batchCode}</strong> were deducted during initial entry.{' '}
                    <strong>{formatQuantity(selectedExistingBatch.totalFinishedProduced || 0, selectedExistingBatch.unit)}</strong> finished output has been recorded so far, leaving{' '}
                    <strong>{formatQuantity(getBatchPendingQty(selectedExistingBatch), selectedExistingBatch.unit)}</strong> pending before this batch is marked completed.
                  </div>
                </div>
              )}

              <div className="table-responsive">
                <table className="bms-table">
                  <thead>
                    <tr>
                      <th>Ingredient Component</th>
                      <th style={{ textAlign: 'right' }}>Required Qty</th>
                      <th style={{ textAlign: 'right' }}>Available Stock</th>
                      <th style={{ textAlign: 'right' }}>Estimated Left</th>
                      <th style={{ textAlign: 'center' }}>Stock Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ingredientPreview.map((item, idx) => (
                      <tr key={idx}>
                        <td className="fw-semibold">{item.materialName}</td>
                        <td className="text-end fw-bold">
                          {formatQuantity(item.requiredQty, item.unit)}
                        </td>
                        <td className="text-end text-muted">
                          {formatQuantity(item.availableQty, item.unit)}
                        </td>
                        <td className="text-end">
                          <span className={item.remainingQty < 0 ? 'text-danger fw-bold' : 'text-dark'}>
                            {formatQuantity(item.remainingQty, item.unit)}
                          </span>
                        </td>
                        <td className="text-center">
                          {selectedExistingBatch ? (
                            <span className="badge bg-info-subtle text-info small">Deducted on Initial Entry</span>
                          ) : item.isAvailable ? (
                            <span className="badge bg-success-subtle text-success small d-inline-flex align-items-center gap-1">
                              <CheckCircle2 size={12} /> In Stock
                            </span>
                          ) : (
                            <span className="badge bg-danger-subtle text-danger small d-inline-flex align-items-center gap-1">
                              <AlertTriangle size={12} /> Deficit
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-3 bg-light border-top small text-muted">
                <strong>Quality Assurance Protocol:</strong> After batch initialization, mix is held in chilled aging tanks
                at 3–4°C for 10–12 hours. Milk fat crystallizes and proteins hydrate, developing optimal whipping overrun and
                silky mouthfeel before flavor addition.
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Duplicate Entry Modal */}
      <DuplicateEntryModal
        isOpen={!!duplicateError}
        onClose={() => setDuplicateError(null)}
        message={duplicateError}
      />
    </div>
  );
};
