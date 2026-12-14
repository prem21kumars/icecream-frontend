import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { masterService } from '../../services/masterService';
import { ItemCategory } from '../../types';
import { Plus, Tag, Edit2, Trash2, Check, X, Layers, Boxes, Package } from 'lucide-react';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<ItemCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<'ALL' | 'RAW_MATERIAL' | 'FINISHED_PRODUCT'>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ItemCategory | null>(null);
  const [deleteTargetCat, setDeleteTargetCat] = useState<ItemCategory | null>(null);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<ItemCategory>>({
    name: '',
    code: '',
    type: 'RAW_MATERIAL',
    description: '',
    status: 'ACTIVE',
  });

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await masterService.getCategories();
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleOpenAdd = (type: 'RAW_MATERIAL' | 'FINISHED_PRODUCT' = 'RAW_MATERIAL') => {
    setEditingCategory(null);
    setFormData({
      name: '',
      code: '',
      type,
      description: '',
      status: 'ACTIVE',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: ItemCategory) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      code: cat.code,
      type: cat.type,
      description: cat.description || '',
      status: cat.status,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async () => {
    if (deleteTargetCat) {
      await masterService.deleteCategory(deleteTargetCat.id);
      setDeleteTargetCat(null);
      loadCategories();
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = formData.name?.trim();
    if (!name) return;

    const catType = (formData.type || 'RAW_MATERIAL') as 'RAW_MATERIAL' | 'FINISHED_PRODUCT';

    // Frontend Duplicate check
    const dup = categories.find(
      (c) =>
        (!editingCategory || c.id !== editingCategory.id) &&
        c.type === catType &&
        c.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (dup) {
      setDuplicateError(
        `A category named "${name}" already exists under ${catType === 'RAW_MATERIAL' ? 'Raw Materials' : 'Finished Products'}. Duplicate entries are not permitted.`
      );
      return;
    }

    const code = formData.code?.trim() || name.toUpperCase().replace(/[^A-Z0-9]/g, '_');

    try {
      await masterService.saveCategory({
        id: editingCategory?.id,
        name,
        code,
        type: catType,
        description: formData.description?.trim() || '',
        status: formData.status || 'ACTIVE',
      });

      setIsModalOpen(false);
      loadCategories();
    } catch (err: any) {
      const msg = err.message || 'Error saving category';
      if (msg.toLowerCase().includes('duplicate entry')) {
        setDuplicateError(msg);
      } else {
        alert(msg);
      }
    }
  };

  const filteredCategories = categories.filter((c) => {
    if (selectedType === 'ALL') return true;
    return c.type === selectedType;
  });

  const columns: Column<ItemCategory>[] = [
    {
      header: 'Category Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div className="d-flex align-items-center gap-2">
          <div className={`p-1 rounded ${row.type === 'RAW_MATERIAL' ? 'bg-primary-subtle text-primary' : 'bg-success-subtle text-success'}`}>
            <Tag size={15} />
          </div>
          <div>
            <span className="fw-bold text-dark">{row.name}</span>
            <div className="extra-small text-muted font-monospace" style={{ fontSize: '0.72rem' }}>
              Code: {row.code}
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Applies To',
      accessorKey: 'type',
      sortable: true,
      cell: (row) => (
        <span
          className={`badge ${
            row.type === 'RAW_MATERIAL'
              ? 'bg-primary-subtle text-primary border border-primary-subtle'
              : 'bg-success-subtle text-success border border-success-subtle'
          } px-2 py-1`}
        >
          {row.type === 'RAW_MATERIAL' ? 'Raw Material / Ingredient' : 'Finished Product SKU'}
        </span>
      ),
    },
    {
      header: 'Description & Example Items',
      accessorKey: 'description',
      cell: (row) => <span className="small text-secondary">{row.description || '—'}</span>,
    },
    {
      header: 'System Default',
      accessorKey: 'isSystem',
      cell: (row) =>
        row.isSystem ? (
          <span className="badge bg-secondary-subtle text-secondary small">System Standard</span>
        ) : (
          <span className="badge bg-info-subtle text-info small">Custom User Category</span>
        ),
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (row) => (
        <span className={`badge ${row.status === 'ACTIVE' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
          {row.status}
        </span>
      ),
    },
    {
      header: 'Actions',
      accessorKey: 'id',
      cell: (row) => (
        <div className="d-flex align-items-center gap-1">
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary p-1"
            onClick={() => handleOpenEdit(row)}
            title="Edit Category"
          >
            <Edit2 size={13} />
          </button>
          {!row.isSystem && (
            <button
              type="button"
              className="btn btn-sm btn-outline-danger p-1"
              onClick={() => setDeleteTargetCat(row)}
              title="Delete Category"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Item & Product Categories Master"
        subtitle="Manage classifications for Raw Materials (Dairy, Sweeteners, Flavors, Packaging) and Finished Goods (Bulk, Tubs, Cups)"
        breadcrumbs={[
          { label: 'Masters', path: '/masters/raw-materials' },
          { label: 'Item Categories' },
        ]}
        actions={
          <div className="d-flex align-items-center gap-2">
            <button className="btn btn-outline-primary d-flex align-items-center gap-1" onClick={() => handleOpenAdd('RAW_MATERIAL')}>
              <Plus size={15} /> Add Raw Material Category
            </button>
            <button className="btn btn-primary d-flex align-items-center gap-1" onClick={() => handleOpenAdd('FINISHED_PRODUCT')}>
              <Plus size={15} /> Add Finished Product Category
            </button>
          </div>
        }
      />

      {/* Filter Tabs */}
      <div className="card shadow-sm border-0 mb-4">
        <div className="card-header bg-white py-2 border-bottom d-flex align-items-center justify-content-between">
          <ul className="nav nav-pills card-header-pills">
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-1 px-3 small ${selectedType === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedType('ALL')}
              >
                All Categories ({categories.length})
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-1 px-3 small d-flex align-items-center gap-1 ${
                  selectedType === 'RAW_MATERIAL' ? 'active' : ''
                }`}
                onClick={() => setSelectedType('RAW_MATERIAL')}
              >
                <Boxes size={14} /> Raw Materials ({categories.filter((c) => c.type === 'RAW_MATERIAL').length})
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`nav-link py-1 px-3 small d-flex align-items-center gap-1 ${
                  selectedType === 'FINISHED_PRODUCT' ? 'active' : ''
                }`}
                onClick={() => setSelectedType('FINISHED_PRODUCT')}
              >
                <Package size={14} /> Finished Products ({categories.filter((c) => c.type === 'FINISHED_PRODUCT').length})
              </button>
            </li>
          </ul>

          <span className="text-muted extra-small d-none d-sm-inline">
            Categories appear automatically in Raw Materials & Finished Products forms
          </span>
        </div>

        <div className="card-body p-0">
          <DataTable
            columns={columns}
            data={filteredCategories}
            isLoading={loading}
            searchPlaceholder="Search categories..."
            searchFilterKeys={['name', 'code', 'description']}
          />
        </div>
      </div>

      {/* Add / Edit Category Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? `Edit Category: ${editingCategory.name}` : 'Add New Category'}
        maxWidth="600px"
      >
        <form onSubmit={handleSave}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Category Type *</label>
            <select
              className="form-select"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as 'RAW_MATERIAL' | 'FINISHED_PRODUCT' })}
              disabled={!!editingCategory?.isSystem}
            >
              <option value="RAW_MATERIAL">Raw Material (Ingredients, Dairy, Packaging, Stabilizers)</option>
              <option value="FINISHED_PRODUCT">Finished Product (Bulk Tubs, Retail Cups, Bars, Desserts)</option>
            </select>
            <small className="text-muted">Determines where this category appears in entry forms.</small>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Category Name *</label>
            <input
              type="text"
              className="form-control"
              required
              value={formData.name || ''}
              onChange={(e) => {
                const name = e.target.value;
                const autoCode = name.toUpperCase().replace(/[^A-Z0-9]/g, '_');
                setFormData({
                  ...formData,
                  name,
                  code: formData.code ? formData.code : autoCode,
                });
              }}
              placeholder="e.g. Nuts & Dry Fruits, Choco Inclusions, 100ml Cups"
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Category Code</label>
            <input
              type="text"
              className="form-control font-monospace"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="e.g. NUTS_INCLUSIONS"
            />
            <small className="text-muted">Unique machine-readable identifier (auto-generated if left blank).</small>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Description & Examples</label>
            <textarea
              className="form-control"
              rows={2}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g. Almonds, Cashews, Pistachios, Roasted Hazelnuts, Choco Chips"
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Status</label>
            <select
              className="form-select"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-4 pt-2 border-top">
            <button type="button" className="btn btn-outline-secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary px-4">
              {editingCategory ? 'Update Category' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetCat)}
        onClose={() => setDeleteTargetCat(null)}
        onConfirm={handleDelete}
        title="Delete Category?"
        message={`Are you sure you want to delete category "${deleteTargetCat?.name}"?`}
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

export default CategoriesPage;
