import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { FinishedProduct, ProductCategory, ItemCategory } from '../../types';
import { masterService } from '../../services/masterService';
import { formatCurrency, formatQuantity } from '../../utils/formatters';
import { Plus, Edit2, Trash2, Eye, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const FinishedProductsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [products, setProducts] = useState<FinishedProduct[]>([]);
  const [categories, setCategories] = useState<ItemCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const DEFAULT_PRODUCT_TYPES = [
    'Low fat',
    'Medium fat',
    'Premium',
    'Standard Commercial',
    'Sugar-Free / Keto',
    'Vegan / Plant-Based',
  ];

  const DEFAULT_PACKAGING_UNITS = [
    'TUB',
    'CUP',
    'BOX',
    'CONE',
    'BAR',
    'PCS',
    'PACK',
    'CARTON',
    'LTR',
    'ML',
    'KG',
  ];

  const [productTypes, setProductTypes] = useState<string[]>(DEFAULT_PRODUCT_TYPES);
  const [packagingUnits, setPackagingUnits] = useState<string[]>(DEFAULT_PACKAGING_UNITS);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showQuickAddCat, setShowQuickAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [showQuickAddType, setShowQuickAddType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [showQuickAddUnit, setShowQuickAddUnit] = useState(false);
  const [newUnitName, setNewUnitName] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<FinishedProduct | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<FinishedProduct>>({
    code: '',
    name: '',
    category: 'ICE_CREAM_TUB',
    productType: 'Low fat',
    unit: 'TUB',
    isShop: false,
    isDistributor: false,
    flavorsSupported: [],
    storageInfo: 'Store at -18°C to -22°C',
    currentStock: 0,
    minStockLevel: 100,
    sellingPrice: 180,
    status: 'ACTIVE',
  });

  const [flavorsInput, setFlavorsInput] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    const [data, catList, uomList] = await Promise.all([
      masterService.getFinishedProducts(),
      masterService.getCategories('FINISHED_PRODUCT'),
      masterService.getUOMs(),
    ]);
    setProducts(data);
    setCategories(catList);
    const dbTypes = data.map((p) => p.productType).filter(Boolean) as string[];
    setProductTypes(Array.from(new Set([...DEFAULT_PRODUCT_TYPES, ...dbTypes])));
    const dbUnits = [
      ...uomList.map((u) => u.code).filter(Boolean),
      ...data.map((p) => p.unit).filter(Boolean),
    ];
    setPackagingUnits(Array.from(new Set([...DEFAULT_PACKAGING_UNITS, ...dbUnits])));
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleOpenAdd = () => {
    setSelectedProduct(null);
    setShowQuickAddCat(false);
    setShowQuickAddType(false);
    setShowQuickAddUnit(false);
    setNewCatName('');
    setNewTypeName('');
    setNewUnitName('');
    setFormData({
      code: `FP-PROD-${String(products.length + 1).padStart(2, '0')}`,
      name: '',
      category: 'ICE_CREAM_TUB',
      productType: 'Low fat',
      unit: 'TUB',
      isShop: false,
      isDistributor: false,
      flavorsSupported: ['Vanilla Bean', 'Belgian Chocolate'],
      storageInfo: 'Store at -18°C to -22°C',
      currentStock: 0,
      minStockLevel: 100,
      sellingPrice: 180,
      status: 'ACTIVE',
    });
    setFlavorsInput('Vanilla Bean, Belgian Chocolate, Alphonso Mango');
    setIsFormOpen(true);
  };

  const handleOpenEdit = (p: FinishedProduct) => {
    setSelectedProduct(p);
    setShowQuickAddCat(false);
    setShowQuickAddType(false);
    setShowQuickAddUnit(false);
    setNewCatName('');
    setNewTypeName('');
    setNewUnitName('');
    setFormData({
      ...p,
      isShop: Boolean(p.isShop),
      isDistributor: Boolean(p.isDistributor),
    });
    setFlavorsInput(p.flavorsSupported?.join(', ') || '');
    if (p.productType && !productTypes.includes(p.productType)) {
      setProductTypes((prev) => [...prev, p.productType]);
    }
    if (p.unit && !packagingUnits.includes(p.unit)) {
      setPackagingUnits((prev) => [...prev, p.unit]);
    }
    setIsFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = formData.name?.trim();
    if (!name) {
      alert('Please enter product name');
      return;
    }

    // Frontend Duplicate check
    const dup = products.find(
      (p) =>
        (!selectedProduct || p.id !== selectedProduct.id) &&
        (p.name.trim().toLowerCase() === name.toLowerCase() ||
          (formData.code && p.code.toLowerCase() === formData.code.trim().toLowerCase()))
    );
    if (dup) {
      setDuplicateError(`A finished product SKU with name "${name}" or code "${formData.code || ''}" already exists in the system.`);
      return;
    }

    const flavors = flavorsInput
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    const payload = {
      ...formData,
      flavorsSupported: flavors,
    };

    try {
      await masterService.saveFinishedProduct(payload as any);
      setIsFormOpen(false);
      loadProducts();
    } catch (err: any) {
      const msg = err.message || 'Error saving finished product';
      if (msg.toLowerCase().includes('duplicate entry')) {
        setDuplicateError(msg);
      } else {
        alert(msg);
      }
    }
  };

  const handleDelete = async () => {
    if (deleteTargetId) {
      await masterService.deleteFinishedProduct(deleteTargetId);
      setDeleteTargetId(null);
      loadProducts();
    }
  };

  const columns: Column<FinishedProduct>[] = [
    {
      header: 'Code',
      accessorKey: 'code',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="fw-semibold text-primary">{row.code}</span>,
    },
    {
      header: 'Product Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.name}</div>
          <div className="d-flex align-items-center gap-1 flex-wrap mt-0.5">
            <span className="badge bg-light text-secondary border small">{String(row.category || '').replace(/_/g, ' ')}</span>
            {row.isShop && (
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle small" style={{ fontSize: '0.68rem' }}>
                Shop
              </span>
            )}
            {row.isDistributor && (
              <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle small" style={{ fontSize: '0.68rem' }}>
                Distributor
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      header: 'Type / Unit',
      cell: (row) => (
        <div>
          <span className="badge bg-info-subtle text-info small me-1">{row.productType}</span>
          <span className="badge bg-secondary-subtle text-secondary small">{row.unit}</span>
        </div>
      ),
    },
    {
      header: 'Supported Flavors',
      cell: (row) => (
        <div className="d-flex flex-wrap gap-1" style={{ maxWidth: 280 }}>
          {row.flavorsSupported?.map((f, i) => (
            <span key={i} className="badge bg-light text-dark border small" style={{ fontSize: '0.68rem' }}>
              {f}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: 'Current Stock',
      accessorKey: 'currentStock',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className={`fw-bold ${row.currentStock <= row.minStockLevel ? 'text-danger' : 'text-dark'}`}>
          {formatQuantity(row.currentStock, row.unit)}
        </span>
      ),
    },
    {
      header: 'Selling Price',
      accessorKey: 'sellingPrice',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.sellingPrice)}</span>,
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
                title="Edit Product"
                onClick={() => handleOpenEdit(row)}
              >
                <Edit2 size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-light text-danger p-1"
                title="Delete Product"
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
        title="Finished Product Master"
        subtitle="Configure finished manufactured SKUs, tub packaging sizes, supported flavors, and selling prices"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Add Finished Product</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={products}
        title="Manufactured Product SKUs"
        searchPlaceholder="Search product name, code, flavor, category..."
        searchFilterKeys={['name', 'code', 'category', 'productType']}
        exportFilename="finished_products_master"
      />

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={selectedProduct ? `Edit Product: ${selectedProduct.name}` : 'Create Finished Product'}
        maxWidth="680px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="fp-form" className="btn btn-sm btn-primary">
              {selectedProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </>
        }
      >
        <form id="fp-form" onSubmit={handleSave} className="row g-3">
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Product Code *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-8">
            <label className="form-label small fw-semibold">Product Name *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Artisanal Ice Cream Tub 500ml"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="col-12 col-md-4">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <label className="form-label small fw-semibold mb-0">Category</label>
              <button
                type="button"
                className="btn btn-link p-0 text-primary small text-decoration-none fw-semibold"
                style={{ fontSize: '0.78rem' }}
                onClick={() => setShowQuickAddCat(!showQuickAddCat)}
              >
                {showQuickAddCat ? 'Cancel' : '+ New'}
              </button>
            </div>

            {showQuickAddCat ? (
              <div className="p-2 border rounded bg-light mb-1">
                <label className="form-label extra-small text-muted mb-1 d-block" style={{ fontSize: '0.72rem' }}>
                  New Product Category
                </label>
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. Specialty Sundaes"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={!newCatName.trim()}
                    onClick={async () => {
                      if (!newCatName.trim()) return;
                      const saved = await masterService.saveCategory({
                        name: newCatName.trim(),
                        type: 'FINISHED_PRODUCT',
                      });
                      const updatedCats = await masterService.getCategories('FINISHED_PRODUCT');
                      setCategories(updatedCats);
                      setFormData({ ...formData, category: saved.code || saved.name });
                      setNewCatName('');
                      setShowQuickAddCat(false);
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <select
                className="form-select form-select-sm"
                value={formData.category || 'ICE_CREAM_TUB'}
                onChange={(e) => {
                  if (e.target.value === '__ADD_NEW__') {
                    setShowQuickAddCat(true);
                  } else {
                    setFormData({ ...formData, category: e.target.value });
                  }
                }}
              >
                {categories.map((c) => (
                  <option key={c.id || c.code} value={c.code || c.name}>
                    {c.name}
                  </option>
                ))}
                <option value="__ADD_NEW__">+ Add More Category...</option>
              </select>
            )}
          </div>

          <div className="col-12 col-md-4">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <label className="form-label small fw-semibold mb-0">Product Type</label>
              <button
                type="button"
                className="btn btn-link p-0 text-primary small text-decoration-none fw-semibold"
                style={{ fontSize: '0.78rem' }}
                onClick={() => setShowQuickAddType(!showQuickAddType)}
              >
                {showQuickAddType ? 'Cancel' : '+ New Type'}
              </button>
            </div>

            {showQuickAddType ? (
              <div className="p-2 border rounded bg-light mb-1">
                <label className="form-label extra-small text-muted mb-1 d-block" style={{ fontSize: '0.72rem' }}>
                  New Product Type
                </label>
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. Low fat, Gelato, Artisanal"
                    value={newTypeName}
                    onChange={(e) => setNewTypeName(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={!newTypeName.trim()}
                    onClick={() => {
                      const trimmed = newTypeName.trim();
                      if (!trimmed) return;
                      if (!productTypes.includes(trimmed)) {
                        setProductTypes([...productTypes, trimmed]);
                      }
                      setFormData({ ...formData, productType: trimmed });
                      setNewTypeName('');
                      setShowQuickAddType(false);
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <select
                className="form-select form-select-sm"
                value={formData.productType || 'Low fat'}
                onChange={(e) => {
                  if (e.target.value === '__ADD_NEW__') {
                    setShowQuickAddType(true);
                  } else {
                    setFormData({ ...formData, productType: e.target.value });
                  }
                }}
              >
                {productTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
                <option value="__ADD_NEW__">+ Add More Product Type...</option>
              </select>
            )}
          </div>

          <div className="col-12 col-md-4">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <label className="form-label small fw-semibold mb-0">Packaging Unit</label>
              <button
                type="button"
                className="btn btn-link p-0 text-primary small text-decoration-none fw-semibold"
                style={{ fontSize: '0.78rem' }}
                onClick={() => setShowQuickAddUnit(!showQuickAddUnit)}
              >
                {showQuickAddUnit ? 'Cancel' : '+ New Unit'}
              </button>
            </div>

            {showQuickAddUnit ? (
              <div className="p-2 border rounded bg-light mb-1">
                <label className="form-label extra-small text-muted mb-1 d-block" style={{ fontSize: '0.72rem' }}>
                  New Packaging Unit
                </label>
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="e.g. JAR, POUCH, TIN"
                    value={newUnitName}
                    onChange={(e) => setNewUnitName(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={!newUnitName.trim()}
                    onClick={async () => {
                      const trimmed = newUnitName.trim().toUpperCase();
                      if (!trimmed) return;
                      try {
                        await masterService.saveUOM({
                          code: trimmed,
                          name: trimmed,
                          type: 'CONTAINER',
                          baseUnit: trimmed,
                          conversionFactor: 1,
                          status: 'ACTIVE',
                        });
                      } catch (err: any) {
                        if (!err?.isDuplicate && !err?.message?.toLowerCase().includes('duplicate')) {
                          alert(err?.message || 'Failed to save packaging unit to database.');
                          return;
                        }
                      }
                      if (!packagingUnits.includes(trimmed)) {
                        setPackagingUnits([...packagingUnits, trimmed]);
                      }
                      setFormData({ ...formData, unit: trimmed });
                      setNewUnitName('');
                      setShowQuickAddUnit(false);
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <select
                className="form-select form-select-sm"
                value={formData.unit || 'TUB'}
                onChange={(e) => {
                  if (e.target.value === '__ADD_NEW__') {
                    setShowQuickAddUnit(true);
                  } else {
                    setFormData({ ...formData, unit: e.target.value });
                  }
                }}
              >
                {packagingUnits.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
                <option value="__ADD_NEW__">+ Add More Packaging Unit...</option>
              </select>
            )}
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold d-block mb-1">Channel Availability</label>
            <div className="d-flex align-items-center gap-4">
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="fpShopCheckbox"
                  checked={Boolean(formData.isShop)}
                  onChange={(e) => setFormData({ ...formData, isShop: e.target.checked })}
                />
                <label className="form-check-label small fw-semibold" htmlFor="fpShopCheckbox" style={{ cursor: 'pointer' }}>
                  Shop
                </label>
              </div>
              <div className="form-check">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="fpDistributorCheckbox"
                  checked={Boolean(formData.isDistributor)}
                  onChange={(e) => setFormData({ ...formData, isDistributor: e.target.checked })}
                />
                <label className="form-check-label small fw-semibold" htmlFor="fpDistributorCheckbox" style={{ cursor: 'pointer' }}>
                  Distributor
                </label>
              </div>
            </div>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Supported Flavors (comma-separated)</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Vanilla Bean, Belgian Chocolate, Alphonso Mango, Strawberry Swirl"
              value={flavorsInput}
              onChange={(e) => setFlavorsInput(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Selling Price (₹) *</label>
            <input
              type="number"
              step="0.01"
              className="form-control form-control-sm"
              value={formData.sellingPrice ?? 180}
              onChange={(e) => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Min Stock Alert Level</label>
            <input
              type="number"
              className="form-control form-control-sm"
              value={formData.minStockLevel ?? 100}
              onChange={(e) => setFormData({ ...formData, minStockLevel: Number(e.target.value) })}
            />
          </div>

          <div className="col-12 col-md-8">
            <label className="form-label small fw-semibold">Cold Storage Conditions</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.storageInfo || ''}
              onChange={(e) => setFormData({ ...formData, storageInfo: e.target.value })}
              placeholder="e.g. Store at -18°C to -22°C"
            />
          </div>

          <div className="col-12 col-md-4">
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
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Finished Product?"
        message="Are you sure you want to delete this finished product? Existing sales orders and dispatch records will remain preserved."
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

