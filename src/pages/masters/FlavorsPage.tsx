import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { RawMaterialFormModal } from '../../components/masters/RawMaterialFormModal';
import { RawMaterial, Vendor, ItemCategory, UnitOfMeasurement } from '../../types';
import { masterService } from '../../services/masterService';
import { vendorService } from '../../services/vendorService';
import { formatCurrency, formatQuantity } from '../../utils/formatters';
import { Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const FlavorsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [items, setItems] = useState<RawMaterial[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [categories, setCategories] = useState<ItemCategory[]>([]);
  const [uoms, setUoms] = useState<UnitOfMeasurement[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<RawMaterial | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RawMaterial | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [matList, venList, catList, uomList] = await Promise.all([
        masterService.getRawMaterials(),
        vendorService.getAll(),
        masterService.getCategories('RAW_MATERIAL'),
        masterService.getUOMs(),
      ]);
      setItems(matList);
      setVendors(venList);
      setCategories(catList);
      setUoms(uomList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setSelectedItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: RawMaterial) => {
    setSelectedItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await masterService.deleteRawMaterial(deleteTarget.id);
      setDeleteTarget(null);
      await loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete flavor / ingredient.');
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: Column<RawMaterial>[] = [
    {
      header: 'Code',
      accessorKey: 'code',
      sortable: true,
      width: '120px',
      cell: (row) => (
        <div>
          <span className="fw-semibold text-primary">{row.code}</span>
          {row.hsnSacCode && (
            <div className="font-monospace text-muted extra-small" style={{ fontSize: '0.68rem' }}>
              HSN: {row.hsnSacCode}
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Flavor / Ingredient',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold text-dark">{row.name}</div>
          <div className="d-flex align-items-center gap-1 flex-wrap mt-0.5">
            {row.brandName && (
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle extra-small" style={{ fontSize: '0.68rem' }}>
                {row.brandName}
              </span>
            )}
            <span className="badge bg-light text-secondary border extra-small" style={{ fontSize: '0.68rem' }}>
              {String(row.category || '').replace(/_/g, ' ')}
            </span>
            {row.materialType && (
              <span className="badge bg-info-subtle text-info extra-small" style={{ fontSize: '0.68rem' }}>
                {row.materialType}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      header: 'Unit',
      accessorKey: 'unit',
      width: '100px',
      cell: (row) => (
        <span className="badge bg-secondary-subtle text-secondary">
          {row.unitQty ? `${row.unitQty} ${row.unit}` : row.unit}
        </span>
      ),
    },
    {
      header: 'Amount & GST',
      accessorKey: 'amount',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <div className="text-end">
          <div className="fw-semibold">{formatCurrency(row.amount ?? row.lastPurchaseRate ?? 0)}</div>
          {row.isNoGst ? (
            <span className="badge bg-danger-subtle text-danger extra-small" style={{ fontSize: '0.65rem' }}>
              NO GST
            </span>
          ) : (
            <span className="badge bg-success-subtle text-success extra-small" style={{ fontSize: '0.65rem' }}>
              GST {row.gstPercent ?? 5}%
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Current Stock',
      accessorKey: 'currentStock',
      sortable: true,
      align: 'right',
      cell: (row) => {
        const isLow = row.currentStock <= row.minStockLevel;
        return (
          <div className="text-end">
            <span className={`fw-bold ${isLow ? 'text-danger' : 'text-dark'}`}>
              {formatQuantity(row.currentStock, row.unit)}
            </span>
            {isLow && (
              <div className="text-danger small d-flex align-items-center justify-content-end gap-1">
                <AlertTriangle size={12} />
                <span>Low</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: 'Min Safety Level',
      accessorKey: 'minStockLevel',
      align: 'right',
      cell: (row) => <span>{formatQuantity(row.minStockLevel, row.unit)}</span>,
    },
    {
      header: 'Preferred Vendor',
      accessorKey: 'preferredVendorName',
      cell: (row) => <span className="text-secondary small">{row.preferredVendorName || '-'}</span>,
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
                title="Edit Flavor / Ingredient"
                onClick={() => handleOpenEdit(row)}
              >
                <Edit2 size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-light text-danger p-1"
                title="Delete Flavor / Ingredient"
                onClick={() => setDeleteTarget(row)}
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
        title="Flavors & Ingredients Master"
        subtitle="Synced with Raw Materials Master — view, register, or modify ingredients, essences, purees, and toppings"
        actions={
          canEdit && (
            <button type="button" className="btn btn-sm btn-primary d-flex align-items-center gap-1" onClick={handleOpenAdd}>
              <Plus size={16} />
              <span>Add Flavor / Ingredient</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={items}
        isLoading={loading}
        title="Flavoring & Ingredients Catalog"
        searchPlaceholder="Search flavor / ingredient name, code, category, vendor..."
        searchFilterKeys={['name', 'code', 'category', 'materialType', 'brandName', 'preferredVendorName']}
        exportFilename="flavors_master"
      />

      <RawMaterialFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSaved={loadData}
        onDuplicateError={(msg) => setDuplicateError(msg)}
        selectedMaterial={selectedItem}
        existingMaterials={items}
        vendors={vendors}
        categories={categories}
        onCategoriesUpdated={setCategories}
        uoms={uoms}
        mode="flavor"
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isConfirming={isDeleting}
        title="Delete Flavor / Ingredient?"
        message={`Are you sure you want to remove "${deleteTarget?.name || 'this item'}"? Deleting it here will also remove it from Raw Material Master.`}
        confirmLabel="Yes, Delete"
        variant="danger"
      />

      <DuplicateEntryModal
        isOpen={Boolean(duplicateError)}
        onClose={() => setDuplicateError(null)}
        message={duplicateError || 'Duplicate Entry: Flavor or material already exists.'}
      />
    </div>
  );
};
