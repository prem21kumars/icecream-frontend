import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { ProductionBatch } from '../../types';
import { productionService } from '../../services/productionService';
import { formatQuantity, formatDateTime } from '../../utils/formatters';
import { Factory, Clock, PieChart, CheckCircle2, Plus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../../components/common/StatusBadge';

export const ProductionOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    productionService
      .getBatches()
      .then((data) => {
        setBatches(data);
      })
      .catch((err) => {
        console.error('Failed to load production batches:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const agingBatches = batches.filter((b) => b.currentStage === 'AGING');
  const agedBatches = batches.filter((b) => b.currentStage === 'AGED');
  const flavorAllocBatches = batches.filter((b) => b.currentStage === 'FLAVOR_ALLOCATION' || b.currentStage === 'INCOMPLETE');
  const completedBatches = batches.filter((b) => b.currentStage === 'COMPLETED');

  return (
    <div>
      <PageHeader
        title="Manufacturing & Production Overview"
        subtitle="Manage master base mix pasteurization, cold aging tanks (10-12h), flavor splits, and freezing"
        actions={
          <button
            type="button"
            className="btn btn-sm btn-primary d-flex align-items-center gap-1"
            onClick={() => navigate('/production/entry')}
          >
            <Plus size={16} />
            <span>+ New Production Batch</span>
          </button>
        }
      />

      {/* Production Pipeline Stages Visual Flow */}
      <div className="card-bms mb-4">
        <div className="card-bms-header">
          <h6 className="card-bms-title">Cold Chain Production Pipeline</h6>
          <span className="badge bg-light text-secondary border">Active Operations</span>
        </div>
        <div className="card-bms-body p-3">
          <div className="row g-3 text-center">
            {/* Stage 1: Cold Aging */}
            <div className="col-12 col-md-3">
              <div
                className="p-3 border rounded bg-white h-100 cursor-pointer hover-shadow"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate('/production/aging')}
              >
                <div className="d-flex align-items-center justify-content-center text-primary mb-2">
                  <Clock size={28} />
                </div>
                <h6 className="fw-bold mb-1">1. Cold Aging Tank</h6>
                <div className="text-muted small mb-2">10–12 Hours Cold Soak (4°C)</div>
                <div className="badge bg-warning-subtle text-warning fs-6 px-3 py-1">
                  {agingBatches.length} Batches Aging
                </div>
              </div>
            </div>

            {/* Stage 2: Aged & Ready */}
            <div className="col-12 col-md-3">
              <div
                className="p-3 border rounded bg-white h-100 cursor-pointer hover-shadow"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate('/production/flavor-allocation')}
              >
                <div className="d-flex align-items-center justify-content-center text-success mb-2">
                  <CheckCircle2 size={28} />
                </div>
                <h6 className="fw-bold mb-1">2. Aged & Ready</h6>
                <div className="text-muted small mb-2">Viscosity & Texture Mature</div>
                <div className="badge bg-success-subtle text-success fs-6 px-3 py-1">
                  {agedBatches.length} Batches Ready
                </div>
              </div>
            </div>

            {/* Stage 3: Flavor Allocation */}
            <div className="col-12 col-md-3">
              <div
                className="p-3 border rounded bg-white h-100 cursor-pointer hover-shadow"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate('/production/flavor-allocation')}
              >
                <div className="d-flex align-items-center justify-content-center text-info mb-2">
                  <PieChart size={28} />
                </div>
                <h6 className="fw-bold mb-1">3. Flavor Allocation</h6>
                <div className="text-muted small mb-2">Vanilla / Mango / Choco Split</div>
                <div className="badge bg-info-subtle text-info fs-6 px-3 py-1">
                  {flavorAllocBatches.length} Allocating
                </div>
              </div>
            </div>

            {/* Stage 4: Finished Goods */}
            <div className="col-12 col-md-3">
              <div
                className="p-3 border rounded bg-white h-100 cursor-pointer hover-shadow"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate('/inventory/finished-goods')}
              >
                <div className="d-flex align-items-center justify-content-center text-primary mb-2">
                  <Factory size={28} />
                </div>
                <h6 className="fw-bold mb-1">4. Packed & Frozen</h6>
                <div className="text-muted small mb-2">Blast Frozen at -35°C</div>
                <div className="badge bg-primary-subtle text-primary fs-6 px-3 py-1">
                  {completedBatches.length} Runs Completed
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Batches Table Preview */}
      <div className="card-bms">
        <div className="card-bms-header">
          <h6 className="card-bms-title">Active Plant Batches</h6>
          <button
            type="button"
            className="btn btn-sm btn-link text-primary text-decoration-none p-0"
            onClick={() => navigate('/production/batches')}
          >
            All Batches Register →
          </button>
        </div>
        <div className="table-responsive">
          <table className="bms-table">
            <thead>
              <tr>
                <th>Batch Code</th>
                <th>Production Date</th>
                <th>Formula / Recipe</th>
                <th>Mix Quantity</th>
                <th>Stage</th>
                <th>Aging Progress</th>
                <th>Operator</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b.id}>
                  <td className="font-monospace fw-bold text-primary">{b.batchCode}</td>
                  <td>{b.productionDate}</td>
                  <td>{b.recipeName}</td>
                  <td>
                    {formatQuantity(b.actualMixQuantity, b.unit)}
                    {b.currentStage === 'INCOMPLETE' && (
                      <div className="small text-warning-emphasis fw-semibold">
                        {formatQuantity(Math.max(0, (b.actualMixQuantity || b.plannedQuantity) - (b.totalFinishedProduced || 0)), b.unit)} Pending
                      </div>
                    )}
                  </td>
                  <td>
                    <StatusBadge status={b.currentStage} />
                  </td>
                  <td>
                    {b.currentStage === 'AGING' ? (
                      <span className="small text-warning fw-semibold">
                        Aging in Tank (~10–12h)
                      </span>
                    ) : b.currentStage === 'AGED' ? (
                      <span className="small text-success fw-semibold">
                        Aging Completed
                      </span>
                    ) : b.currentStage === 'INCOMPLETE' ? (
                      <span className="small text-warning-emphasis fw-semibold">
                        Incomplete ({formatQuantity(b.totalFinishedProduced || 0, b.unit)} done)
                      </span>
                    ) : (
                      <span className="small text-muted">Finished Processing</span>
                    )}
                  </td>
                  <td>{b.operatorName}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary py-0 px-2"
                      style={{ fontSize: '0.75rem' }}
                      onClick={() => {
                        if (b.currentStage === 'AGING' || b.currentStage === 'AGED') {
                          navigate('/production/aging');
                        } else if (b.currentStage === 'INCOMPLETE') {
                          navigate(`/production/flavor-allocation?batch=${b.id}`);
                        } else {
                          navigate('/production/batches');
                        }
                      }}
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

