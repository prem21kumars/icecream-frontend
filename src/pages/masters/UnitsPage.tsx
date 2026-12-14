import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { UnitOfMeasurement } from '../../types';
import { masterService } from '../../services/masterService';
import { Plus, Info, Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const UnitsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [uoms, setUoms] = useState<UnitOfMeasurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedUom, setSelectedUom] = useState<UnitOfMeasurement | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<UnitOfMeasurement>>({
    code: '',
    name: '',
    type: 'WEIGHT',
    baseUnit: 'KG',
    conversionFactor: 1.0,
    status: 'ACTIVE',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await masterService.getUOMs();
      setUoms(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenEdit = (u: UnitOfMeasurement) => {
    setSelectedUom(u);
    setFormData({ ...u });
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = formData.code?.trim().toUpperCase() || '';
    const name = formData.name?.trim() || '';
    if (!code || !name) return;

    const dup = uoms.find(
      (u) =>
        u.id !== selectedUom?.id &&
        (u.code.toLowerCase() === code.toLowerCase() || u.name.toLowerCase() === name.toLowerCase())
    );
    if (dup) {
      setDuplicateError(`Duplicate Entry: Unit of Measurement '${name}' (${code}) already exists.`);
      return;
    }

    try {
      await masterService.saveUOM({
        ...formData,
        id: selectedUom?.id,
        code,
        name,
      } as any);
      setIsFormOpen(false);
      await loadData();
    } catch (err: any) {
      if (err?.isDuplicate || err?.message?.toLowerCase().includes('duplicate')) {
        setDuplicateError(err.message || 'Duplicate Entry: Unit already exists.');
      } else {
        alert(err?.message || 'Failed to save unit.');
      }
    }
  };

  const handleDelete = async () => {
    if (deleteTargetId) {
      await masterService.deleteUOM(deleteTargetId);
      setDeleteTargetId(null);
      await loadData();
    }
  };

  const columns: Column<UnitOfMeasurement>[] = [
    {
      header: 'Code',
      accessorKey: 'code',
      sortable: true,
      width: '100px',
      cell: (row) => <span className="fw-semibold text-primary font-monospace">{row.code}</span>,
    },
    {
      header: 'Unit Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.name}</span>,
    },
    {
      header: 'Type',
      accessorKey: 'type',
      sortable: true,
      cell: (row) => <span className="badge bg-light text-secondary border">{row.type}</span>,
    },
    {
      header: 'Base Reference Unit',
      accessorKey: 'baseUnit',
      cell: (row) => <span className="badge bg-secondary-subtle text-secondary">{row.baseUnit || '-'}</span>,
    },
    {
      header: 'Conversion Factor',
      accessorKey: 'conversionFactor',
      cell: (row) => <span className="font-monospace">{row.conversionFactor}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          {canEdit && (
            <>
              <button type="button" className="btn btn-sm btn-light p-1" title="Edit Unit" onClick={() => handleOpenEdit(row)}>
                <Edit2 size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-light text-danger p-1"
                title="Delete Unit"
                onClick={() => setDeleteTargetId(row.id)}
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
        title="Units of Measurement (UOM)"
        subtitle="Manage approved manufacturing weight, volume, container, and count units"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={() => {
                setSelectedUom(null);
                setFormData({
                  code: '',
                  name: '',
                  type: 'WEIGHT',
                  baseUnit: 'KG',
                  conversionFactor: 1.0,
                  status: 'ACTIVE',
                });
                setIsFormOpen(true);
              }}
            >
              <Plus size={16} />
              <span>Add Unit</span>
            </button>
          )
        }
      />

      <div className="alert alert-info py-2 small d-flex align-items-center gap-2 mb-3">
        <Info size={16} className="flex-shrink-0" />
        <span>
          <strong>Unit Conversion Policy:</strong> Conversions are strictly calculated using configured multiplier
          rules. Unmapped conversions are prevented to avoid manufacturing variance.
        </span>
      </div>

      <DataTable
        columns={columns}
        data={uoms}
        isLoading={loading}
        title="Approved Units"
        searchPlaceholder="Search UOM code or name..."
        searchFilterKeys={['code', 'name', 'type']}
        exportFilename="uom_master"
      />

      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={selectedUom ? `Edit Unit: ${selectedUom.code}` : 'Configure Unit of Measurement'}
        maxWidth="500px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="uom-form" className="btn btn-sm btn-primary">
              {selectedUom ? 'Update Unit' : 'Save Unit'}
            </button>
          </>
        }
      >
        <form id="uom-form" onSubmit={handleSave} className="row g-3">
          <div className="col-6">
            <label className="form-label small fw-semibold">UOM Code *</label>
            <input
              type="text"
              className="form-control form-control-sm text-uppercase"
              placeholder="e.g. CARTON"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              required
            />
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold">Full Name *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Master Carton"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold">Type</label>
            <select
              className="form-select form-select-sm"
              value={formData.type || 'WEIGHT'}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
            >
              <option value="WEIGHT">Weight</option>
              <option value="VOLUME">Volume</option>
              <option value="COUNT">Count / Quantity</option>
              <option value="CONTAINER">Container / Packaging</option>
            </select>
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold">Conversion Multiplier</label>
            <input
              type="number"
              step="0.0001"
              className="form-control form-control-sm"
              value={formData.conversionFactor ?? 1}
              onChange={(e) => setFormData({ ...formData, conversionFactor: Number(e.target.value) })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Unit of Measurement?"
        message="Are you sure you want to permanently remove this unit from the database?"
        confirmLabel="Yes, Delete"
        variant="danger"
      />

      <DuplicateEntryModal
        isOpen={Boolean(duplicateError)}
        onClose={() => setDuplicateError(null)}
        message={duplicateError || 'Duplicate Entry: This unit already exists.'}
      />
    </div>
  );
};
