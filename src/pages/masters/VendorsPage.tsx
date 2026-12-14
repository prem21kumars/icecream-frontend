import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { Vendor, PaymentTerms, PaymentTermOption } from '../../types';
import { vendorService } from '../../services/vendorService';
import { masterService } from '../../services/masterService';
import { Plus, Edit2, Trash2, Eye } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const VendorsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [paymentTermsList, setPaymentTermsList] = useState<PaymentTermOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showQuickAddTerm, setShowQuickAddTerm] = useState(false);
  const [newTermName, setNewTermName] = useState('');
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState<Partial<Vendor>>({
    code: '',
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    suppliedMaterials: [],
    paymentTerms: 'NET_30',
    gstin: '',
    status: 'ACTIVE',
    notes: '',
  });

  const [suppliedMaterialsInput, setSuppliedMaterialsInput] = useState('');

  const loadVendors = async () => {
    setLoading(true);
    try {
      const [data, terms] = await Promise.all([
        vendorService.getAll(),
        masterService.getPaymentTerms(),
      ]);
      setVendors(data);
      setPaymentTermsList(terms);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, []);

  const handleOpenAdd = () => {
    setShowQuickAddTerm(false);
    setNewTermName('');
    setFormData({
      code: `VEN-${String(vendors.length + 1).padStart(3, '0')}`,
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      suppliedMaterials: [],
      paymentTerms: 'NET_30',
      gstin: '',
      status: 'ACTIVE',
      notes: '',
    });
    setSuppliedMaterialsInput('');
    setSelectedVendor(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (v: Vendor) => {
    setSelectedVendor(v);
    setShowQuickAddTerm(false);
    setNewTermName('');
    setFormData({ ...v });
    setSuppliedMaterialsInput(v.suppliedMaterials?.join(', ') || '');
    setIsFormOpen(true);
  };

  const handleOpenView = (v: Vendor) => {
    setSelectedVendor(v);
    setIsViewOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = formData.name?.trim();
    if (!name) {
      alert('Please enter a vendor name');
      return;
    }

    // Frontend Duplicate check
    const dup = vendors.find(
      (v) =>
        (!selectedVendor || v.id !== selectedVendor.id) &&
        (v.name.trim().toLowerCase() === name.toLowerCase() ||
          (formData.code && v.code.toLowerCase() === formData.code.trim().toLowerCase()) ||
          (formData.gstin && v.gstin && v.gstin.trim().toUpperCase() === formData.gstin.trim().toUpperCase()))
    );
    if (dup) {
      setDuplicateError(`A vendor record with name "${name}", code "${formData.code || ''}", or GSTIN "${formData.gstin || ''}" already exists.`);
      return;
    }

    const materialsArray = suppliedMaterialsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      ...formData,
      suppliedMaterials: materialsArray,
    };

    try {
      if (selectedVendor) {
        await vendorService.update(selectedVendor.id, payload);
      } else {
        await vendorService.create(payload as Omit<Vendor, 'id'>);
      }
      setIsFormOpen(false);
      loadVendors();
    } catch (err: any) {
      const msg = err.message || 'Error saving vendor';
      if (msg.toLowerCase().includes('duplicate entry')) {
        setDuplicateError(msg);
      } else {
        alert(msg);
      }
    }
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    setIsDeleting(true);
    try {
      await vendorService.delete(deleteTargetId);
      setDeleteTargetId(null);
      await loadVendors();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete vendor.');
    } finally {
      setIsDeleting(false);
    }
  };

  const getPaymentTermLabel = (code?: string) => {
    if (!code) return '-';
    return paymentTermsList.find((pt) => pt.code === code)?.name || code;
  };

  const columns: Column<Vendor>[] = [
    {
      header: 'Code',
      accessorKey: 'code',
      sortable: true,
      width: '100px',
      cell: (row) => <span className="fw-semibold text-primary">{row.code}</span>,
    },
    {
      header: 'Vendor Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.name}</div>
          <div className="text-muted small">{row.contactPerson}</div>
        </div>
      ),
    },
    {
      header: 'Phone / Email',
      cell: (row) => (
        <div>
          <div className="small">{row.phone}</div>
          <div className="text-muted small">{row.email}</div>
        </div>
      ),
    },
    {
      header: 'Supplied Materials',
      cell: (row) => (
        <div className="d-flex flex-wrap gap-1" style={{ maxWidth: 280 }}>
          {row.suppliedMaterials?.map((m, idx) => (
            <span key={idx} className="badge bg-light text-secondary border small">
              {m}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: 'Terms',
      accessorKey: 'paymentTerms',
      cell: (row) => (
        <span className="badge bg-secondary-subtle text-secondary small">
          {getPaymentTermLabel(row.paymentTerms)}
        </span>
      ),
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
          <button
            type="button"
            className="btn btn-sm btn-light p-1"
            title="View Details"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenView(row);
            }}
          >
            <Eye size={15} />
          </button>
          {canEdit && (
            <>
              <button
                type="button"
                className="btn btn-sm btn-light p-1"
                title="Edit Vendor"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEdit(row);
                }}
              >
                <Edit2 size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-light text-danger p-1"
                title="Delete Vendor"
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
        title="Vendor Master"
        subtitle="Manage approved ingredient, dairy, sweetener, and packaging suppliers"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Add Vendor</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={vendors}
        title="All Registered Vendors"
        searchPlaceholder="Search by vendor name, code, contact, materials..."
        searchFilterKeys={['name', 'code', 'contactPerson', 'phone', 'email']}
        exportFilename="vendors_master"
        onRowClick={handleOpenView}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={selectedVendor ? `Edit Vendor: ${selectedVendor.name}` : 'Register New Vendor'}
        maxWidth="700px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="vendor-form" className="btn btn-sm btn-primary">
              {selectedVendor ? 'Save Changes' : 'Register Vendor'}
            </button>
          </>
        }
      >
        <form id="vendor-form" onSubmit={handleSave} className="row g-3">
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Vendor Code *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-8">
            <label className="form-label small fw-semibold">Vendor / Enterprise Name *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Pure Valley Dairy Farms"
              required
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Contact Person</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.contactPerson || ''}
              onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Phone</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Email</label>
            <input
              type="email"
              className="form-control form-control-sm"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="col-12 col-md-5">
            <label className="form-label small fw-semibold">GSTIN</label>
            <input
              type="text"
              className="form-control form-control-sm font-monospace"
              placeholder="e.g. 27AABCP8832M1ZF"
              value={formData.gstin || ''}
              onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
            />
          </div>
          <div className="col-12 col-md-4">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <label className="form-label small fw-semibold mb-0">Payment Terms</label>
              <button
                type="button"
                className="btn btn-link p-0 text-primary small text-decoration-none fw-semibold"
                style={{ fontSize: '0.78rem' }}
                onClick={() => setShowQuickAddTerm(!showQuickAddTerm)}
              >
                {showQuickAddTerm ? 'Cancel' : '+ Add Term'}
              </button>
            </div>

            {showQuickAddTerm ? (
              <div className="p-2 border rounded bg-light mb-1">
                <label className="form-label extra-small text-muted mb-1 d-block" style={{ fontSize: '0.72rem' }}>
                  New Payment Term
                </label>
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. Net 60 Days"
                    value={newTermName}
                    onChange={(e) => setNewTermName(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={!newTermName.trim()}
                    onClick={async () => {
                      if (!newTermName.trim()) return;
                      try {
                        const saved = await masterService.savePaymentTerm({
                          name: newTermName.trim(),
                        });
                        const updatedTerms = await masterService.getPaymentTerms();
                        setPaymentTermsList(updatedTerms);
                        setFormData({ ...formData, paymentTerms: saved.code || saved.name });
                        setNewTermName('');
                        setShowQuickAddTerm(false);
                      } catch (err: any) {
                        alert(err?.message || 'Failed to add payment term');
                      }
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <select
                className="form-select form-select-sm"
                value={formData.paymentTerms || 'NET_30'}
                onChange={(e) => {
                  if (e.target.value === '__ADD_NEW__') {
                    setShowQuickAddTerm(true);
                  } else {
                    setFormData({ ...formData, paymentTerms: e.target.value as PaymentTerms });
                  }
                }}
              >
                {paymentTermsList.map((pt) => (
                  <option key={pt.id || pt.code} value={pt.code}>
                    {pt.name}
                  </option>
                ))}
                {formData.paymentTerms &&
                  !paymentTermsList.some((pt) => pt.code === formData.paymentTerms) && (
                    <option value={formData.paymentTerms}>{formData.paymentTerms}</option>
                  )}
                <option value="__ADD_NEW__">+ Add More Payment Term...</option>
              </select>
            )}
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Status</label>
            <select
              className="form-select form-select-sm"
              value={formData.status || 'ACTIVE'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Supplied Materials (comma-separated)</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Whole Fresh Milk, Heavy Dairy Cream 40%, SMP"
              value={suppliedMaterialsInput}
              onChange={(e) => setSuppliedMaterialsInput(e.target.value)}
            />
            <span className="text-muted small" style={{ fontSize: '0.72rem' }}>
              Materials entered here appear automatically as selectable suggestions across purchasing modules.
            </span>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Office & Plant Address</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={formData.address || ''}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Notes</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {selectedVendor && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Vendor: ${selectedVendor.name}`}
          subtitle={`Code: ${selectedVendor.code}`}
          maxWidth="600px"
          footer={
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setIsViewOpen(false)}>
              Close
            </button>
          }
        >
          <div className="row g-3">
            <div className="col-6">
              <span className="text-muted small">Contact Person:</span>
              <div className="fw-semibold">{selectedVendor.contactPerson || '-'}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Status:</span>
              <div>
                <StatusBadge status={selectedVendor.status} />
              </div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Phone:</span>
              <div>{selectedVendor.phone || '-'}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Email:</span>
              <div>{selectedVendor.email || '-'}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">GSTIN:</span>
              <div className="font-monospace fw-semibold">{selectedVendor.gstin || '-'}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Payment Terms:</span>
              <div className="badge bg-secondary-subtle text-secondary">{getPaymentTermLabel(selectedVendor.paymentTerms)}</div>
            </div>
            <div className="col-12 border-top pt-2">
              <span className="text-muted small">Supplied Materials:</span>
              <div className="d-flex flex-wrap gap-1 mt-1">
                {selectedVendor.suppliedMaterials?.map((m, idx) => (
                  <span key={idx} className="badge bg-light text-dark border">
                    {m}
                  </span>
                ))}
              </div>
            </div>
            <div className="col-12 border-top pt-2">
              <span className="text-muted small">Address:</span>
              <p className="small mb-1">{selectedVendor.address || '-'}</p>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        isConfirming={isDeleting}
        title="Delete Vendor Record?"
        message="Are you sure you want to remove this vendor record? Active purchase orders linked to this vendor will remain preserved."
        confirmLabel="Yes, Delete"
        variant="danger"
      />

      {/* Duplicate Entry Modal */}
      <DuplicateEntryModal
        isOpen={!!duplicateError}
        onClose={() => setDuplicateError(null)}
        message={duplicateError}
      />
    </div>
  );
};

