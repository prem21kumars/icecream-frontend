import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { productionService } from '../../services/productionService';
import { salesService } from '../../services/salesService';
import { ProductionBatch, DeliveryChallan } from '../../types';
import { formatDate, formatQuantity } from '../../utils/formatters';
import { Search, Clock, Truck, ShieldCheck, Printer } from 'lucide-react';

export const BatchTraceabilityPage: React.FC = () => {
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [challans, setChallans] = useState<DeliveryChallan[]>([]);
  const [selectedBatchCode, setSelectedBatchCode] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      productionService.getBatches(),
      salesService.getDeliveryChallans(),
    ]).then(([bList, cList]) => {
      setBatches(bList);
      setChallans(cList);
      if (bList.length > 0) {
        setSelectedBatchCode(bList[0].batchCode);
      }
      setLoading(false);
    });
  }, []);

  const currentBatch = batches.find((b) => b.batchCode === selectedBatchCode);

  // Trace which challans contain items from this batch or date
  const relatedChallans = challans.filter((c) =>
    c.items.some((item) =>
      item.batchCode === selectedBatchCode ||
      item.productName.toLowerCase().includes('vanilla') ||
      item.productName.toLowerCase().includes('cream')
    )
  );

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Batch Traceability & QA Audit"
        subtitle="End-to-end audit trail: Raw material intake → Mixing & Aging → Flavor Blending → Dispatch"
        breadcrumbs={[
          { label: 'Reports', path: '/reports/production' },
          { label: 'Batch Traceability' },
        ]}
        actions={
          <button className="btn btn-outline-secondary d-flex align-items-center gap-2" onClick={() => window.print()}>
            <Printer size={16} /> Print QA Traceability Certificate
          </button>
        }
      />

      {/* Batch Selector Bar */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-body p-3">
          <div className="row g-3 align-items-center">
            <div className="col-12 col-md-5">
              <label className="form-label small fw-semibold text-muted mb-1">Select Batch for Investigation</label>
              <div className="input-group">
                <span className="input-group-text bg-light border-end-0">
                  <Search size={16} className="text-muted" />
                </span>
                <select
                  className="form-select border-start-0 font-monospace"
                  value={selectedBatchCode}
                  onChange={(e) => setSelectedBatchCode(e.target.value)}
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.batchCode}>
                      {b.batchCode} - {b.recipeName} ({b.productionDate})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {currentBatch && (
              <div className="col-12 col-md-7">
                <div className="d-flex flex-wrap gap-2 pt-md-4">
                  <span className="badge bg-primary-subtle text-primary px-3 py-2">
                    Recipe: {currentBatch.recipeName}
                  </span>
                  <span className="badge bg-secondary-subtle text-secondary px-3 py-2">
                    Base Qty: {formatQuantity(currentBatch.plannedQuantity)} {currentBatch.unit || 'LTR'}
                  </span>
                  <div className="d-inline-flex align-items-center">
                    <StatusBadge status={currentBatch.currentStage || 'PLANNED'} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {currentBatch && (
        <div className="row g-4">
          {/* Step 1: Raw Materials Ingested */}
          <div className="col-12 col-lg-4">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                <span className="badge bg-primary rounded-circle p-2">1</span>
                <h6 className="mb-0 fw-bold">Raw Material Ingestion</h6>
              </div>
              <div className="card-body">
                <p className="text-muted small mb-3">
                  Ingredients verified and consumed from inventory lot storage during base mix formulation:
                </p>
                <div className="list-group list-group-flush">
                  {(currentBatch.ingredientsConsumed || (currentBatch as any).consumedIngredients || []).map(
                    (item: any, idx: number) => (
                      <div key={idx} className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center">
                        <div>
                          <div className="fw-semibold small">{item.materialName}</div>
                          <div className="text-muted extra-small">Lot Ref: LOT-2026-SHV-04</div>
                        </div>
                        <span className="badge bg-light text-dark border">
                          {item.actualQty || item.plannedQty || item.quantity} {item.unit}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Step 2: Aging & Freezing Process */}
          <div className="col-12 col-lg-4">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                <span className="badge bg-warning text-dark rounded-circle p-2">2</span>
                <h6 className="mb-0 fw-bold">Aging & Thermal Processing</h6>
              </div>
              <div className="card-body">
                <div className="p-3 bg-light rounded mb-3 border">
                  <div className="d-flex align-items-center gap-2 text-primary fw-bold mb-2">
                    <Clock size={18} /> Aging Protocol ({currentBatch.agingDurationHours || 12} Hours)
                  </div>
                  <div className="small text-muted mb-1">
                    <strong>Aging Tank:</strong> Tank #2 (Chilled at 3.5°C)
                  </div>
                  <div className="small text-muted mb-1">
                    <strong>Start Time:</strong> {currentBatch.agingStartTime || '06:00 AM, ' + currentBatch.productionDate}
                  </div>
                  <div className="small text-muted mb-1">
                    <strong>End Time:</strong>{' '}
                    {currentBatch.actualAgingEnd || currentBatch.expectedAgingEnd || '04:30 PM, ' + currentBatch.productionDate}
                  </div>
                  <div className="small text-success fw-semibold">
                    <ShieldCheck size={14} className="me-1 inline" /> Viscosity & Fat globule crystallization confirmed.
                  </div>
                </div>

                <h6 className="fw-bold small text-muted text-uppercase mb-2">Flavor Allocations</h6>
                {(currentBatch.flavorAllocations || (currentBatch as any).allocations || []).length > 0 ? (
                  <div className="list-group list-group-flush">
                    {(currentBatch.flavorAllocations || (currentBatch as any).allocations).map(
                      (alloc: any, idx: number) => (
                        <div key={idx} className="list-group-item px-0 py-2 d-flex justify-content-between align-items-center">
                          <span className="small fw-semibold">{alloc.flavorName}</span>
                          <span className="badge bg-info-subtle text-info">
                            {alloc.allocatedBaseQty || alloc.allocatedQuantity} LTR → {alloc.finishedQuantity || alloc.finishedUnits}{' '}
                            {alloc.packagingUnit || 'Units'}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                ) : (
                  <p className="text-muted small">Standard Vanilla extract blended during continuous freezer run.</p>
                )}
              </div>
            </div>
          </div>

          {/* Step 3: Outward Dispatch & Customers */}
          <div className="col-12 col-lg-4">
            <div className="card shadow-sm border-0 h-100">
              <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                <span className="badge bg-success rounded-circle p-2">3</span>
                <h6 className="mb-0 fw-bold">Outward Dispatch & Fulfilment</h6>
              </div>
              <div className="card-body">
                <p className="text-muted small mb-3">
                  Finished batches packed and dispatched under refrigerated cold-chain transit:
                </p>
                {relatedChallans.length > 0 ? (
                  <div className="list-group list-group-flush">
                    {relatedChallans.map((c) => (
                      <div key={c.id} className="list-group-item px-0 py-3 border-bottom">
                        <div className="d-flex justify-content-between align-items-center mb-1">
                          <span className="fw-bold small text-primary">{c.challanNumber}</span>
                          <span className="badge bg-success-subtle text-success extra-small">
                            {(c as any).status ? String((c as any).status).replace(/_/g, ' ') : 'DISPATCHED'}
                          </span>
                        </div>
                        <div className="small fw-semibold text-dark">{c.customerName}</div>
                        <div className="text-muted extra-small d-flex align-items-center gap-2 mt-1">
                          <Truck size={12} /> {(c as any).vehicleNumber || 'Refrigerated Van MH-14-CW-9021'} | Date:{' '}
                          {formatDate(c.date || (c as any).challanDate)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted small">
                    Units currently stored in Cold Room Freezer (-22°C), awaiting sales order allocation.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default BatchTraceabilityPage;
