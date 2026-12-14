import React, { useState, useEffect } from 'react';
import { Modal } from '../common/Modal';
import {
  RawMaterial,
  Vendor,
  ItemCategory,
  UnitOfMeasurement,
  UomCode,
} from '../../types';
import { masterService } from '../../services/masterService';

export const MATERIAL_TYPE_OPTIONS = [
  'Flavor Essence / Extract',
  'Dairy Liquid / Milk',
  'Dairy Fat / Cream',
  'Dairy Powder (SMP / WMP)',
  'Sweetener / Sugar / Glucose',
  'Stabilizer & Emulsifier Blend',
  'Fruit Puree / Crush / Pulp',
  'Nuts & Dry Fruits Inclusion',
  'Food Color & Additive',
  'Packaging Container / Box',
  'Cleaning & Sanitizing Chemical',
  'Other / Consumable',
];

const FALLBACK_UOMS: { code: string; name: string }[] = [
  { code: 'KG', name: 'Kilograms (KG)' },
  { code: 'LTR', name: 'Liters (LTR)' },
  { code: 'GM', name: 'Grams (GM)' },
  { code: 'ML', name: 'Milliliters (ML)' },
  { code: 'PCS', name: 'Pieces (PCS)' },
  { code: 'BOX', name: 'Boxes / Cartons' },
  { code: 'TUB', name: 'Tubs' },
];

export interface RawMaterialFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
  onDuplicateError: (message: string) => void;
  selectedMaterial: RawMaterial | null;
  existingMaterials: RawMaterial[];
  vendors: Vendor[];
  categories: ItemCategory[];
  onCategoriesUpdated: (categories: ItemCategory[]) => void;
  uoms?: UnitOfMeasurement[];
  mode?: 'raw_material' | 'flavor';
}

function getNextMaterialCode(existingMaterials: RawMaterial[]): string {
  let maxNum = existingMaterials.length;
  for (const m of existingMaterials) {
    const match = /RM-MAT-(\d+)$/i.exec(m.code || '');
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `RM-MAT-${String(maxNum + 1).padStart(2, '0')}`;
}

/**
 * Shared modal form for Create/Edit Raw Material and Register/Edit Flavor & Ingredient.
 * Both Masters operate on the same underlying raw material catalog in the database.
 */
export const RawMaterialFormModal: React.FC<RawMaterialFormModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  onDuplicateError,
  selectedMaterial,
  existingMaterials,
  vendors,
  categories,
  onCategoriesUpdated,
  uoms = [],
  mode = 'raw_material',
}) => {
  const [showQuickAddCat, setShowQuickAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<Partial<RawMaterial>>({});

  useEffect(() => {
    if (!isOpen) return;
    setShowQuickAddCat(false);
    setNewCatName('');

    if (selectedMaterial) {
      setFormData({
        ...selectedMaterial,
        hsnSacCode: selectedMaterial.hsnSacCode || '',
        brandName: selectedMaterial.brandName || '',
        manufacturerName: selectedMaterial.manufacturerName || '',
        materialType: selectedMaterial.materialType || 'Dairy Liquid / Milk',
        unitQty: selectedMaterial.unitQty ?? 0,
        amount: selectedMaterial.amount ?? selectedMaterial.lastPurchaseRate ?? 0,
        gstPercent: selectedMaterial.gstPercent ?? (selectedMaterial.isNoGst ? 0 : 5),
        isNoGst: Boolean(selectedMaterial.isNoGst),
        stockOnHand: selectedMaterial.stockOnHand ?? selectedMaterial.currentStock ?? 0,
      });
    } else {
      const defaultCategory =
        mode === 'flavor'
          ? categories.find((c) => c.code === 'FLAVORING')?.code || categories[0]?.code || 'FLAVORING'
          : categories[0]?.code || 'DAIRY_BASE';

      setFormData({
        code: getNextMaterialCode(existingMaterials),
        hsnSacCode: '',
        name: '',
        brandName: '',
        manufacturerName: '',
        category: defaultCategory,
        materialType: mode === 'flavor' ? 'Flavor Essence / Extract' : 'Dairy Liquid / Milk',
        unitQty: 0,
        unit: 'KG',
        amount: 0,
        gstPercent: 5,
        isNoGst: false,
        currentStock: 0,
        openingStock: 0,
        stockOnHand: 0,
        minStockLevel: 50,
        preferredVendorId: vendors[0]?.id || '',
        preferredVendorName: vendors[0]?.name || '',
        lastPurchaseRate: 0,
        status: 'ACTIVE',
      });
    }
  }, [isOpen, selectedMaterial, mode]);

  const uomOptions = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const u of uoms) {
      if (u.code) {
        map.set(u.code, u.name ? `${u.name} (${u.code})` : u.code);
      }
    }
    for (const f of FALLBACK_UOMS) {
      if (!map.has(f.code)) {
        map.set(f.code, f.name);
      }
    }
    if (formData.unit && !map.has(formData.unit)) {
      map.set(formData.unit, formData.unit);
    }
    return Array.from(map.entries()).map(([code, label]) => ({ code, label }));
  }, [uoms, formData.unit]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = formData.name?.trim();
    if (!name) {
      alert('Please enter material / flavor name');
      return;
    }

    const dup = existingMaterials.find(
      (m) =>
        (!selectedMaterial || m.id !== selectedMaterial.id) &&
        (m.name.trim().toLowerCase() === name.toLowerCase() ||
          (formData.code && m.code.toLowerCase() === formData.code.trim().toLowerCase()))
    );
    if (dup) {
      onDuplicateError(
        `A raw material / ingredient with name "${name}" or code "${formData.code || ''}" already exists in the system.`
      );
      return;
    }

    const ven = vendors.find((v) => v.id === formData.preferredVendorId);
    const amt = Number(formData.amount ?? 0);
    const payload = {
      ...formData,
      id: selectedMaterial?.id,
      name,
      unitQty: Number(formData.unitQty ?? 0),
      amount: amt,
      lastPurchaseRate: formData.lastPurchaseRate ? Number(formData.lastPurchaseRate) : amt,
      currentStock: Number(formData.currentStock ?? 0),
      openingStock: Number(formData.openingStock ?? 0),
      stockOnHand: Number(formData.stockOnHand ?? formData.currentStock ?? 0),
      preferredVendorName: ven ? ven.name : formData.preferredVendorName,
    };

    setIsSaving(true);
    try {
      await masterService.saveRawMaterial(payload as any);
      onClose();
      await onSaved();
    } catch (err: any) {
      const msg = err?.message || 'Error saving record';
      if (msg.toLowerCase().includes('duplicate entry')) {
        onDuplicateError(msg);
      } else {
        alert(msg);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const modalTitle =
    mode === 'flavor'
      ? selectedMaterial
        ? `Edit Flavor / Ingredient: ${selectedMaterial.name}`
        : 'Register Flavor / Ingredient'
      : selectedMaterial
        ? `Edit Material: ${selectedMaterial.name}`
        : 'Create Raw Material';

  const submitLabel = isSaving
    ? 'Saving...'
    : selectedMaterial
      ? 'Save Changes'
      : mode === 'flavor'
        ? 'Register Flavor / Ingredient'
        : 'Create Material';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={modalTitle}
      maxWidth="820px"
      footer={
        <>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </button>
          <button type="submit" form="mat-form" className="btn btn-sm btn-primary px-3" disabled={isSaving}>
            {submitLabel}
          </button>
        </>
      }
    >
      <form id="mat-form" onSubmit={handleSave} className="row g-3">
        {/* Row 1: Code, HSN/SAC Code, Material / Flavor Name */}
        <div className="col-12 col-md-3">
          <label className="form-label small fw-semibold">Material Code *</label>
          <input
            type="text"
            className="form-control form-control-sm font-monospace"
            value={formData.code || ''}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            required
          />
        </div>
        <div className="col-12 col-md-3">
          <label className="form-label small fw-semibold">
            HSN/SAC CODE <span className="extra-small text-muted">(Max 16)</span>
          </label>
          <input
            type="text"
            className="form-control form-control-sm font-monospace"
            placeholder="e.g. 04012000"
            maxLength={16}
            value={formData.hsnSacCode || ''}
            onChange={(e) => {
              const val = e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 16);
              setFormData({ ...formData, hsnSacCode: val });
            }}
          />
        </div>
        <div className="col-12 col-md-6">
          <label className="form-label small fw-semibold">Material / Flavor Name *</label>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="e.g. Heavy Dairy Cream 40% or Alphonso Mango Puree"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
        </div>

        {/* Row 2: Brand Name, Manufacturer Name */}
        <div className="col-12 col-md-6">
          <label className="form-label small fw-semibold">Brand Name</label>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="e.g. Amul, Aavin, Barry Callebaut, Dodla"
            value={formData.brandName || ''}
            onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
          />
        </div>
        <div className="col-12 col-md-6">
          <label className="form-label small fw-semibold">Manufacturer Name</label>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="e.g. Dodla Dairy Ltd, Hatsun Agro Product Ltd"
            value={formData.manufacturerName || ''}
            onChange={(e) => setFormData({ ...formData, manufacturerName: e.target.value })}
          />
        </div>

        {/* Row 3: Category, Type, Unit (number), UOM */}
        <div className="col-12 col-md-3">
          <div className="d-flex align-items-center justify-content-between mb-1">
            <label className="form-label small fw-semibold mb-0">Category</label>
            <button
              type="button"
              className="btn btn-link p-0 text-primary small text-decoration-none fw-semibold"
              style={{ fontSize: '0.75rem' }}
              onClick={() => setShowQuickAddCat(!showQuickAddCat)}
            >
              {showQuickAddCat ? 'Cancel' : '+ Add Category'}
            </button>
          </div>

          {showQuickAddCat ? (
            <div className="p-2 border rounded bg-light mb-1">
              <label className="form-label extra-small text-muted mb-1 d-block" style={{ fontSize: '0.72rem' }}>
                New Category
              </label>
              <div className="input-group input-group-sm">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="e.g. Nuts & Dry Fruits"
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
                    try {
                      const saved = await masterService.saveCategory({
                        name: newCatName.trim(),
                        type: 'RAW_MATERIAL',
                      });
                      const updatedCats = await masterService.getCategories('RAW_MATERIAL');
                      onCategoriesUpdated(updatedCats);
                      setFormData({ ...formData, category: saved.code || saved.name });
                      setNewCatName('');
                      setShowQuickAddCat(false);
                    } catch (err: any) {
                      alert(err?.message || 'Failed to add category');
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
              value={formData.category || 'DAIRY_BASE'}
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
          <label className="form-label small fw-semibold">Type (Flavor / Ingredient Type)</label>
          <select
            className="form-select form-select-sm"
            value={formData.materialType || 'Flavor Essence / Extract'}
            onChange={(e) => setFormData({ ...formData, materialType: e.target.value })}
          >
            {MATERIAL_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-2">
          <label className="form-label small fw-semibold">Unit</label>
          <input
            type="number"
            step="any"
            min="0"
            className="form-control form-control-sm"
            placeholder="0"
            value={formData.unitQty ?? 0}
            onChange={(e) => setFormData({ ...formData, unitQty: Number(e.target.value) })}
          />
        </div>

        <div className="col-12 col-md-3">
          <label className="form-label small fw-semibold">Unit of Measurement (UOM)</label>
          <select
            className="form-select form-select-sm"
            value={formData.unit || 'KG'}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value as UomCode })}
          >
            {uomOptions.map((u) => (
              <option key={u.code} value={u.code}>
                {u.label}
              </option>
            ))}
          </select>
        </div>

        {/* Row 4: Amount, GST Percentage & NO GST checkbox, Last Purchase Rate */}
        <div className="col-12 col-md-4">
          <label className="form-label small fw-semibold">Amount (₹)</label>
          <input
            type="number"
            step="0.01"
            className="form-control form-control-sm"
            placeholder="0.00"
            value={formData.amount ?? 0}
            onChange={(e) => {
              const val = Number(e.target.value);
              setFormData({ ...formData, amount: val, lastPurchaseRate: formData.lastPurchaseRate || val });
            }}
          />
        </div>

        <div className="col-12 col-md-4">
          <div className="d-flex align-items-center justify-content-between mb-1">
            <label className="form-label small fw-semibold mb-0">GST Percentage (%)</label>
            <div className="form-check form-check-inline mb-0">
              <input
                className="form-check-input"
                type="checkbox"
                id="noGstCheckbox"
                checked={Boolean(formData.isNoGst)}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setFormData({
                    ...formData,
                    isNoGst: checked,
                    gstPercent: checked ? 0 : (formData.gstPercent || 5),
                  });
                }}
              />
              <label
                className="form-check-label small fw-bold text-danger"
                htmlFor="noGstCheckbox"
                style={{ cursor: 'pointer' }}
              >
                NO GST
              </label>
            </div>
          </div>
          <select
            className="form-select form-select-sm"
            disabled={Boolean(formData.isNoGst)}
            value={formData.isNoGst ? 0 : (formData.gstPercent ?? 5)}
            onChange={(e) => setFormData({ ...formData, gstPercent: Number(e.target.value) })}
          >
            <option value={0}>0% (Nil / Exempted)</option>
            <option value={5}>5% (Standard Dairy / Food)</option>
            <option value={12}>12% (Processed Mix / Flavors)</option>
            <option value={18}>18% (Packaging / Supplies)</option>
            <option value={28}>28% (Luxury / Specific)</option>
          </select>
        </div>

        <div className="col-12 col-md-4">
          <label className="form-label small fw-semibold">Last Purchase Rate (₹)</label>
          <input
            type="number"
            step="0.01"
            className="form-control form-control-sm"
            value={formData.lastPurchaseRate ?? 0}
            onChange={(e) => setFormData({ ...formData, lastPurchaseRate: Number(e.target.value) })}
          />
        </div>

        {/* Row 5: Current Stock, Opening Stock, Stock on Hand, Min Stock Alert Level */}
        <div className="col-12 col-md-3">
          <label className="form-label small fw-semibold">Current Stock</label>
          <input
            type="number"
            step="any"
            className="form-control form-control-sm"
            value={formData.currentStock ?? 0}
            onChange={(e) => setFormData({ ...formData, currentStock: Number(e.target.value) })}
          />
        </div>
        <div className="col-12 col-md-3">
          <label className="form-label small fw-semibold">Opening Stock</label>
          <input
            type="number"
            step="any"
            className="form-control form-control-sm"
            value={formData.openingStock ?? 0}
            onChange={(e) => setFormData({ ...formData, openingStock: Number(e.target.value) })}
          />
        </div>
        <div className="col-12 col-md-3">
          <label className="form-label small fw-semibold">Stock on Hand</label>
          <input
            type="number"
            step="any"
            className="form-control form-control-sm"
            value={formData.stockOnHand ?? 0}
            onChange={(e) => setFormData({ ...formData, stockOnHand: Number(e.target.value) })}
          />
        </div>
        <div className="col-12 col-md-3">
          <label className="form-label small fw-semibold">Min Stock Alert Level</label>
          <input
            type="number"
            step="any"
            className="form-control form-control-sm"
            value={formData.minStockLevel ?? 50}
            onChange={(e) => setFormData({ ...formData, minStockLevel: Number(e.target.value) })}
          />
        </div>

        {/* Row 6: Preferred Vendor, Status */}
        <div className="col-12 col-md-8">
          <label className="form-label small fw-semibold">Preferred Vendor</label>
          <select
            className="form-select form-select-sm"
            value={formData.preferredVendorId || ''}
            onChange={(e) => {
              const vid = e.target.value;
              const v = vendors.find((item) => item.id === vid);
              setFormData({
                ...formData,
                preferredVendorId: vid,
                preferredVendorName: v ? v.name : '',
              });
            }}
          >
            <option value="">-- Select Preferred Vendor --</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.code})
              </option>
            ))}
          </select>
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
  );
};
