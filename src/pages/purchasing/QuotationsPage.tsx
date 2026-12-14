import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { VendorQuotation, Vendor, RawMaterial } from '../../types';
import { purchasingService } from '../../services/purchasingService';
import { vendorService } from '../../services/vendorService';
import { masterService } from '../../services/masterService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Plus, FileSpreadsheet, Paperclip, Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const QuotationsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [quotations, setQuotations] = useState<VendorQuotation[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<VendorQuotation>>({
    quotationNumber: '',
    vendorId: '',
    vendorName: '',
    quotationDate: new Date().toISOString().split('T')[0],
    validityDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    materialId: '',
    materialName: '',
    quotedUnitPrice: 0,
    quantity: 1000,
    unit: 'KG',
    taxPercent: 5,
    notes: '',
    status: 'ACTIVE',
  });

  const loadData = async () => {
    setLoading(true);
    const [qList, vList, mList] = await Promise.all([
      purchasingService.getQuotations(),
      vendorService.getAll(),
      masterService.getRawMaterials(),
    ]);
    setQuotations(qList);
    setVendors(vList);
    setRawMaterials(mList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    const v = vendors[0];
    const m = rawMaterials[0];
    setFormData({
      quotationNumber: `QT-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      vendorId: v ? v.id : '',
      vendorName: v ? v.name : '',
      quotationDate: new Date().toISOString().split('T')[0],
      validityDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      materialId: m ? m.id : '',
      materialName: m ? m.name : '',
      quotedUnitPrice: m ? m.lastPurchaseRate : 50,
      quantity: 1000,
      unit: m ? m.unit : 'KG',
      taxPercent: 5,
      notes: '',
      status: 'ACTIVE',
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (q: VendorQuotation) => {
    setEditingId(q.id);
    setFormData({
      id: q.id,
      quotationNumber: q.quotationNumber,
      vendorId: q.vendorId,
      vendorName: q.vendorName,
      quotationDate: q.quotationDate,
      validityDate: q.validityDate,
      materialId: q.materialId,
      materialName: q.materialName,
      quotedUnitPrice: q.quotedUnitPrice,
      quantity: q.quantity,
      unit: q.unit,
      taxPercent: q.taxPercent,
      notes: q.notes,
      status: q.status,
    });
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (deleteTargetId) {
      await purchasingService.deleteQuotation(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vendorName || !formData.materialName) {
      alert('Please select vendor and raw material');
      return;
    }

    // Duplicate check on quote number for new quotes
    if (!editingId && quotations.some((q) => q.quotationNumber.trim().toLowerCase() === formData.quotationNumber?.trim().toLowerCase())) {
      setDuplicateError(`Duplicate Entry: A quotation with number '${formData.quotationNumber}' already exists.`);
      return;
    }

    try {
      await purchasingService.saveQuotation({
        ...formData,
        id: editingId || undefined,
      } as any);
      setIsFormOpen(false);
      loadData();
    } catch (err: any) {
      if (err?.isDuplicate || err?.message?.toLowerCase().includes('duplicate')) {
        setDuplicateError(err.message || 'Duplicate Entry: A quotation with these details already exists.');
      } else {
        alert(err?.message || 'Failed to save quotation.');
      }
    }
  };

  const columns: Column<VendorQuotation>[] = [
    {
      header: 'Quote #',
      accessorKey: 'quotationNumber',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="fw-semibold text-primary">{row.quotationNumber}</span>,
    },
    {
      header: 'Vendor Name',
      accessorKey: 'vendorName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.vendorName}</span>,
    },
    {
      header: 'Material / Component',
      accessorKey: 'materialName',
      sortable: true,
      cell: (row) => <span>{row.materialName}</span>,
    },
    {
      header: 'Quoted Unit Rate',
      accessorKey: 'quotedUnitPrice',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className="fw-bold text-dark">
          {formatCurrency(row.quotedUnitPrice)} / {row.unit}
        </span>
      ),
    },
    {
      header: 'Validity Date',
      accessorKey: 'validityDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.validityDate)}</span>,
    },
    {
      header: 'Tax %',
      accessorKey: 'taxPercent',
      cell: (row) => <span className="badge bg-light text-secondary border">{row.taxPercent}%</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          {canEdit && (
            <>
              <button
                type="button"
                className="btn btn-sm btn-light p-1"
                title="Edit Quotation"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEdit(row);
                }}
              >
                <Edit2 size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-light p-1 text-danger"
                title="Delete Quotation"
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteTargetId(row.id);
                }}
              >
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Vendor Quotation Management"
        subtitle="Record raw material bids, price validity, packaging quotes, and vendor negotiations"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Record Quotation</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={quotations}
        title="Vendor Quotations Register"
        searchPlaceholder="Search quotation #, vendor, material..."
        searchFilterKeys={['quotationNumber', 'vendorName', 'materialName']}
        exportFilename="vendor_quotations"
      />

      {/* Add / Edit Quotation Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingId ? 'Edit Vendor Quotation' : 'Record Vendor Quotation'}
        maxWidth="650px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="quote-form" className="btn btn-sm btn-primary">
              {editingId ? 'Update Quotation' : 'Save Quotation'}
            </button>
          </>
        }
      >
        <form id="quote-form" onSubmit={handleSave} className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Quotation Number *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.quotationNumber || ''}
              onChange={(e) => setFormData({ ...formData, quotationNumber: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Vendor *</label>
            <select
              className="form-select form-select-sm"
              value={formData.vendorId || ''}
              onChange={(e) => {
                const vid = e.target.value;
                const ven = vendors.find((v) => v.id === vid);
                setFormData({
                  ...formData,
                  vendorId: vid,
                  vendorName: ven ? ven.name : '',
                });
              }}
              required
            >
              <option value="">-- Select Vendor --</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.code})
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Quotation Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={formData.quotationDate || ''}
              onChange={(e) => setFormData({ ...formData, quotationDate: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Price Validity Expiry Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={formData.validityDate || ''}
              onChange={(e) => setFormData({ ...formData, validityDate: e.target.value })}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Raw Material / Component *</label>
            <select
              className="form-select form-select-sm"
              value={formData.materialId || ''}
              onChange={(e) => {
                const mid = e.target.value;
                const mat = rawMaterials.find((m) => m.id === mid);
                setFormData({
                  ...formData,
                  materialId: mid,
                  materialName: mat ? mat.name : '',
                  unit: mat ? mat.unit : formData.unit,
                });
              }}
              required
            >
              <option value="">-- Select Material --</option>
              {rawMaterials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.code})
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Quoted Unit Rate (₹) *</label>
            <input
              type="number"
              step="0.01"
              className="form-control form-control-sm"
              value={formData.quotedUnitPrice ?? 0}
              onChange={(e) => setFormData({ ...formData, quotedUnitPrice: Number(e.target.value) })}
              required
            />
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Unit</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.unit || 'KG'}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Applicable Tax (%)</label>
            <input
              type="number"
              className="form-control form-control-sm"
              value={formData.taxPercent ?? 5}
              onChange={(e) => setFormData({ ...formData, taxPercent: Number(e.target.value) })}
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Status</label>
            <select
              className="form-select form-select-sm"
              value={formData.status || 'ACTIVE'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            >
              <option value="ACTIVE">Active</option>
              <option value="ACCEPTED">Accepted / Finalized</option>
              <option value="EXPIRED">Expired</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Quotation Attachment (Demo)</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text">
                <Paperclip size={14} />
              </span>
              <input type="file" className="form-control form-control-sm" />
            </div>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Notes & Freight Terms</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Free delivery to plant; minimum order quantity 1,000 Ltr..."
            />
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Vendor Quotation?"
        message="Are you sure you want to permanently delete this quotation record?"
        confirmLabel="Yes, Delete"
        variant="danger"
      />

      <DuplicateEntryModal
        isOpen={Boolean(duplicateError)}
        onClose={() => setDuplicateError(null)}
        message={duplicateError || 'Duplicate Entry: A quotation with this number already exists.'}
      />
    </div>
  );
};

