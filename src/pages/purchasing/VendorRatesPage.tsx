import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { VendorRateHistory, Vendor, RawMaterial } from '../../types';
import { purchasingService } from '../../services/purchasingService';
import { vendorService } from '../../services/vendorService';
import { masterService } from '../../services/masterService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { TrendingUp, TrendingDown, Minus, Plus, ArrowUpDown, Filter, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const VendorRatesPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [rates, setRates] = useState<VendorRateHistory[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedVendorId, setSelectedVendorId] = useState('ALL');
  const [selectedMaterialId, setSelectedMaterialId] = useState('ALL');

  // Modal for new rate adjustment
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (deleteTargetId) {
      await purchasingService.deleteRateHistory(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };
  const [formData, setFormData] = useState({
    materialId: '',
    materialName: '',
    vendorId: '',
    vendorName: '',
    previousRate: 0,
    currentRate: 0,
    effectiveDate: new Date().toISOString().split('T')[0],
  });

  const loadData = async () => {
    setLoading(true);
    const [rateList, venList, matList] = await Promise.all([
      purchasingService.getRateHistories(),
      vendorService.getAll(),
      masterService.getRawMaterials(),
    ]);
    setRates(rateList);
    setVendors(venList);
    setRawMaterials(matList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredRates = useMemo(() => {
    return rates.filter((r) => {
      const matchVendor = selectedVendorId === 'ALL' || r.vendorId === selectedVendorId;
      const matchMat = selectedMaterialId === 'ALL' || r.materialId === selectedMaterialId;
      return matchVendor && matchMat;
    });
  }, [rates, selectedVendorId, selectedMaterialId]);

  const handleOpenAdd = () => {
    const mat = rawMaterials[0];
    const ven = vendors[0];
    setFormData({
      materialId: mat ? mat.id : '',
      materialName: mat ? mat.name : '',
      vendorId: ven ? ven.id : '',
      vendorName: ven ? ven.name : '',
      previousRate: mat ? mat.lastPurchaseRate : 40,
      currentRate: mat ? mat.lastPurchaseRate + 2 : 42,
      effectiveDate: new Date().toISOString().split('T')[0],
    });
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.materialName || !formData.vendorName) return;
    await purchasingService.recordRateChange(formData);
    setIsFormOpen(false);
    loadData();
  };

  const columns: Column<VendorRateHistory>[] = [
    {
      header: 'Raw Material',
      accessorKey: 'materialName',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-dark">{row.materialName}</span>,
    },
    {
      header: 'Vendor Enterprise',
      accessorKey: 'vendorName',
      sortable: true,
      cell: (row) => <span className="text-secondary">{row.vendorName}</span>,
    },
    {
      header: 'Previous Rate',
      accessorKey: 'previousRate',
      align: 'right',
      cell: (row) => <span className="text-muted">{formatCurrency(row.previousRate)}</span>,
    },
    {
      header: 'New / Current Rate',
      accessorKey: 'currentRate',
      align: 'right',
      sortable: true,
      cell: (row) => <span className="fw-bold">{formatCurrency(row.currentRate)}</span>,
    },
    {
      header: 'Absolute Diff',
      accessorKey: 'absoluteDiff',
      align: 'right',
      cell: (row) => {
        const isInc = row.absoluteDiff > 0;
        const isDec = row.absoluteDiff < 0;
        return (
          <span className={`fw-semibold ${isInc ? 'text-danger' : isDec ? 'text-success' : 'text-muted'}`}>
            {isInc ? `+₹${row.absoluteDiff.toFixed(2)}` : `₹${row.absoluteDiff.toFixed(2)}`}
          </span>
        );
      },
    },
    {
      header: 'Change %',
      accessorKey: 'percentDiff',
      align: 'right',
      sortable: true,
      cell: (row) => {
        const isInc = row.percentDiff > 0;
        const isDec = row.percentDiff < 0;
        return (
          <span
            className={`badge d-inline-flex align-items-center gap-1 ${
              isInc ? 'bg-danger-subtle text-danger' : isDec ? 'bg-success-subtle text-success' : 'bg-light text-secondary'
            }`}
          >
            {isInc ? <TrendingUp size={12} /> : isDec ? <TrendingDown size={12} /> : <Minus size={12} />}
            {isInc ? `+${row.percentDiff}%` : `${row.percentDiff}%`}
          </span>
        );
      },
    },
    {
      header: 'Effective Date',
      accessorKey: 'effectiveDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.effectiveDate)}</span>,
    },
    {
      header: 'Trend Indicator',
      accessorKey: 'changeType',
      cell: (row) => {
        if (row.changeType === 'INCREASE') {
          return <span className="badge bg-danger">Cost Hike</span>;
        }
        if (row.changeType === 'DECREASE') {
          return <span className="badge bg-success">Cost Reduction</span>;
        }
        return <span className="badge bg-secondary">Unchanged</span>;
      },
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          {canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-light p-1 text-danger"
              title="Delete Rate Change"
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
        title="Vendor Rate History & Price Variations"
        subtitle="Track historical price escalations, milk tanker tariff shifts, and packaging cost trends"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Record Price Update</span>
            </button>
          )
        }
      />

      {/* Comparison Top Banner */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card-bms p-3 text-center">
            <span className="text-muted small text-uppercase fw-semibold">Whole Milk Purchase Index</span>
            <h4 className="fw-bold text-dark mt-1 mb-0">₹38.50 / Ltr</h4>
            <span className="badge bg-danger-subtle text-danger small mt-1">+5.48% vs Last Quarter</span>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card-bms p-3 text-center">
            <span className="text-muted small text-uppercase fw-semibold">Heavy Dairy Cream 40%</span>
            <h4 className="fw-bold text-dark mt-1 mb-0">₹195.00 / Ltr</h4>
            <span className="badge bg-success-subtle text-success small mt-1">-4.88% Bulk Discount</span>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card-bms p-3 text-center">
            <span className="text-muted small text-uppercase fw-semibold">Refined Cane Sugar (Kolhapur)</span>
            <h4 className="fw-bold text-dark mt-1 mb-0">₹42.00 / Kg</h4>
            <span className="badge bg-danger-subtle text-danger small mt-1">+5.00% Seasonal Shift</span>
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredRates}
        title="Historical Price Logs"
        searchPlaceholder="Filter materials or vendors..."
        searchFilterKeys={['materialName', 'vendorName']}
        exportFilename="vendor_rate_history"
        extraFilters={
          <div className="d-flex align-items-center gap-2">
            <select
              className="form-select form-select-sm"
              value={selectedVendorId}
              onChange={(e) => setSelectedVendorId(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="ALL">All Vendors</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>

            <select
              className="form-select form-select-sm"
              value={selectedMaterialId}
              onChange={(e) => setSelectedMaterialId(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="ALL">All Materials</option>
              {rawMaterials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        }
      />

      {/* Record Rate Change Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Record Raw Material Rate Change"
        maxWidth="550px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="rate-form" className="btn btn-sm btn-primary">
              Record Rate Update
            </button>
          </>
        }
      >
        <form id="rate-form" onSubmit={handleSave} className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold">Raw Material Component *</label>
            <select
              className="form-select form-select-sm"
              value={formData.materialId}
              onChange={(e) => {
                const mid = e.target.value;
                const m = rawMaterials.find((item) => item.id === mid);
                setFormData({
                  ...formData,
                  materialId: mid,
                  materialName: m ? m.name : '',
                  previousRate: m ? m.lastPurchaseRate : 0,
                  currentRate: m ? m.lastPurchaseRate : 0,
                });
              }}
              required
            >
              <option value="">-- Select Material --</option>
              {rawMaterials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (Current: ₹{m.lastPurchaseRate})
                </option>
              ))}
            </select>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Vendor Enterprise *</label>
            <select
              className="form-select form-select-sm"
              value={formData.vendorId}
              onChange={(e) => {
                const vid = e.target.value;
                const v = vendors.find((item) => item.id === vid);
                setFormData({
                  ...formData,
                  vendorId: vid,
                  vendorName: v ? v.name : '',
                });
              }}
              required
            >
              <option value="">-- Select Vendor --</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6">
            <label className="form-label small fw-semibold">Previous Contract Rate (₹)</label>
            <input
              type="number"
              step="0.01"
              className="form-control form-control-sm"
              value={formData.previousRate}
              onChange={(e) => setFormData({ ...formData, previousRate: Number(e.target.value) })}
              required
            />
          </div>

          <div className="col-6">
            <label className="form-label small fw-semibold">New Adjusted Rate (₹) *</label>
            <input
              type="number"
              step="0.01"
              className="form-control form-control-sm"
              value={formData.currentRate}
              onChange={(e) => setFormData({ ...formData, currentRate: Number(e.target.value) })}
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Effective Date *</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={formData.effectiveDate}
              onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
              required
            />
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Rate Change Record?"
        message="Are you sure you want to permanently delete this rate variation record from the audit log?"
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </div>
  );
};

