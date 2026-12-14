import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { masterService, StockLocationRecord } from '../../services/masterService';
import { Plus, Thermometer, Edit2, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const StockLocationsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [locations, setLocations] = useState<StockLocationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<StockLocationRecord | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<StockLocationRecord>>({
    code: '',
    name: '',
    type: 'COLD_ROOM',
    temperature: '-20°C',
    capacity: '10,000 Tubs',
    status: 'ACTIVE',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await masterService.getLocations();
      setLocations(data);
    } catch (err) {
      console.error('Failed to load stock locations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setSelectedLocation(null);
    setFormData({
      code: `LOC-${String(locations.length + 1).padStart(2, '0')}`,
      name: '',
      type: 'COLD_ROOM',
      temperature: '-20°C',
      capacity: '10,000 Tubs',
      status: 'ACTIVE',
    });
    setIsFormOpen(true);
  };

  const handleOpenEdit = (loc: StockLocationRecord) => {
    setSelectedLocation(loc);
    setFormData({ ...loc });
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = formData.code?.trim() || '';
    const name = formData.name?.trim() || '';
    if (!code || !name) return;

    const dup = locations.find(
      (l) =>
        l.id !== selectedLocation?.id &&
        (l.code.toLowerCase() === code.toLowerCase() || l.name.toLowerCase() === name.toLowerCase())
    );
    if (dup) {
      setDuplicateError(`Duplicate Entry: Stock location '${name}' (${code}) already exists.`);
      return;
    }

    try {
      await masterService.saveLocation({
        ...formData,
        id: selectedLocation?.id,
        code,
        name,
      });
      setIsFormOpen(false);
      await loadData();
    } catch (err: any) {
      if (err?.isDuplicate || err?.message?.toLowerCase().includes('duplicate')) {
        setDuplicateError(err.message || 'Duplicate Entry: Location already exists.');
      } else {
        alert(err?.message || 'Failed to save stock location.');
      }
    }
  };

  const handleDelete = async () => {
    if (deleteTargetId) {
      await masterService.deleteLocation(deleteTargetId);
      setDeleteTargetId(null);
      await loadData();
    }
  };

  const columns: Column<StockLocationRecord>[] = [
    {
      header: 'Code',
      accessorKey: 'code',
      sortable: true,
      width: '100px',
      cell: (row) => <span className="fw-semibold text-primary">{row.code}</span>,
    },
    {
      header: 'Location / Tank Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.name}</span>,
    },
    {
      header: 'Zone Type',
      accessorKey: 'type',
      sortable: true,
      cell: (row) => <span className="badge bg-light text-secondary border">{String(row.type || '').replace(/_/g, ' ')}</span>,
    },
    {
      header: 'Controlled Temperature',
      accessorKey: 'temperature',
      cell: (row) => (
        <span className="badge bg-info-subtle text-info d-inline-flex align-items-center gap-1">
          <Thermometer size={12} />
          {row.temperature}
        </span>
      ),
    },
    {
      header: 'Design Capacity',
      accessorKey: 'capacity',
      cell: (row) => <span className="text-muted small">{row.capacity}</span>,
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
              <button
                type="button"
                className="btn btn-sm btn-light p-1"
                title="Edit Location"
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
                title="Delete Location"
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
        title="Stock Locations & Cold Storage Tanks"
        subtitle="Manage temperature-controlled cold rooms, aging silos, and dry warehouses"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Add Location</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={locations}
        isLoading={loading}
        title="Physical Warehouses & Aging Silos"
        searchPlaceholder="Search locations..."
        searchFilterKeys={['name', 'code', 'type']}
        exportFilename="stock_locations_master"
      />

      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={selectedLocation ? `Edit Stock Location: ${selectedLocation.name}` : 'Add Stock Location'}
        maxWidth="500px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="loc-form" className="btn btn-sm btn-primary">
              {selectedLocation ? 'Update Location' : 'Save Location'}
            </button>
          </>
        }
      >
        <form id="loc-form" onSubmit={handleSave} className="row g-3">
          <div className="col-6">
            <label className="form-label small fw-semibold">Location Code *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              required
            />
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold">Zone Type</label>
            <select
              className="form-select form-select-sm"
              value={formData.type || 'COLD_ROOM'}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            >
              <option value="COLD_ROOM">Cold Storage Room</option>
              <option value="AGING_TANK">Aging Tank / Silo</option>
              <option value="DRY_WAREHOUSE">Ambient Dry Store</option>
              <option value="TRANSIT">Dispatch Staging / Transit</option>
            </select>
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Location Name *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Cold Room #3 (Blast Staging)"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold">Target Temperature</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. -20°C to -22°C"
              value={formData.temperature || ''}
              onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
            />
          </div>
          <div className="col-6">
            <label className="form-label small fw-semibold">Capacity</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. 20,000 Tubs"
              value={formData.capacity || ''}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Stock Location?"
        message="Are you sure you want to permanently remove this stock location from the database?"
        confirmLabel="Yes, Delete"
        variant="danger"
      />

      <DuplicateEntryModal
        isOpen={Boolean(duplicateError)}
        onClose={() => setDuplicateError(null)}
        message={duplicateError || 'Duplicate Entry: A stock location with these details already exists.'}
      />
    </div>
  );
};
