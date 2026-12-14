import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { ProductionRecipe, RecipeIngredient, RawMaterial } from '../../types';
import { masterService } from '../../services/masterService';
import { Plus, Trash2, Edit2, Eye, PlusCircle, ScrollText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const RecipesPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [recipes, setRecipes] = useState<ProductionRecipe[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState<ProductionRecipe | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deleteIngredientIdx, setDeleteIngredientIdx] = useState<number | null>(null);

  // Form state
  const [formData, setFormData] = useState<Partial<ProductionRecipe>>({
    code: '',
    name: '',
    baseProduct: 'Standard White Base Mix',
    standardBatchQuantity: 500,
    unit: 'LTR',
    expectedOutput: 500,
    expectedYield: 98,
    wastageAllowance: 2,
    version: '1.0',
    effectiveDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
    notes: '',
  });

  const [ingredientsList, setIngredientsList] = useState<RecipeIngredient[]>([]);

  const loadData = async () => {
    setLoading(true);
    const [rcpList, matList] = await Promise.all([
      masterService.getRecipes(),
      masterService.getRawMaterials(),
    ]);
    setRecipes(rcpList);
    setRawMaterials(matList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    setSelectedRecipe(null);
    setFormData({
      code: `RCP-BASE-${String(recipes.length + 1).padStart(2, '0')}`,
      name: '',
      baseProduct: 'Standard White Base Mix',
      standardBatchQuantity: 500,
      unit: 'LTR',
      expectedOutput: 500,
      expectedYield: 98,
      wastageAllowance: 2,
      version: '1.0',
      effectiveDate: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
      notes: '',
    });
    // Default initial ingredient rows
    if (rawMaterials.length > 0) {
      setIngredientsList([
        {
          materialId: rawMaterials[0].id,
          materialName: rawMaterials[0].name,
          quantity: 280,
          unit: rawMaterials[0].unit,
        },
      ]);
    } else {
      setIngredientsList([]);
    }
    setIsFormOpen(true);
  };

  const handleOpenEdit = (r: ProductionRecipe) => {
    setSelectedRecipe(r);
    setFormData({ ...r });
    setIngredientsList([...r.ingredients]);
    setIsFormOpen(true);
  };

  const handleOpenView = (r: ProductionRecipe) => {
    setSelectedRecipe(r);
    setIsViewOpen(true);
  };

  const handleAddIngredientRow = () => {
    const firstMat = rawMaterials[0];
    setIngredientsList([
      ...ingredientsList,
      {
        materialId: firstMat ? firstMat.id : '',
        materialName: firstMat ? firstMat.name : '',
        quantity: 10,
        unit: firstMat ? firstMat.unit : 'KG',
      },
    ]);
  };

  const handleRemoveIngredientRow = (idx: number) => {
    setIngredientsList(ingredientsList.filter((_, i) => i !== idx));
  };

  const handleIngredientChange = (idx: number, field: string, value: any) => {
    const updated = [...ingredientsList];
    if (field === 'materialId') {
      const mat = rawMaterials.find((m) => m.id === value);
      updated[idx] = {
        ...updated[idx],
        materialId: value,
        materialName: mat ? mat.name : '',
        unit: mat ? mat.unit : updated[idx].unit,
      };
    } else {
      updated[idx] = {
        ...updated[idx],
        [field]: field === 'quantity' ? Number(value) : value,
      };
    }
    setIngredientsList(updated);
  };

  // Calculated totals
  const totalIngredientQty = ingredientsList.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = formData.name?.trim();
    if (!name) {
      alert('Please enter a recipe name');
      return;
    }
    if (ingredientsList.length === 0) {
      alert('Please add at least one ingredient to the recipe formula');
      return;
    }

    // Frontend Duplicate check
    const dup = recipes.find(
      (r) =>
        (!selectedRecipe || r.id !== selectedRecipe.id) &&
        (r.name.trim().toLowerCase() === name.toLowerCase() ||
          (formData.code && r.code.toLowerCase() === formData.code.trim().toLowerCase()))
    );
    if (dup) {
      setDuplicateError(`A production recipe formula with name "${name}" or code "${formData.code || ''}" already exists in the system.`);
      return;
    }

    const payload = {
      ...formData,
      ingredients: ingredientsList,
    };

    try {
      await masterService.saveRecipe(payload as any);
      setIsFormOpen(false);
      loadData();
    } catch (err: any) {
      const msg = err.message || 'Error saving recipe formula';
      if (msg.toLowerCase().includes('duplicate entry')) {
        setDuplicateError(msg);
      } else {
        alert(msg);
      }
    }
  };

  const handleDelete = async () => {
    if (deleteTargetId) {
      await masterService.deleteRecipe(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  const columns: Column<ProductionRecipe>[] = [
    {
      header: 'Recipe Code',
      accessorKey: 'code',
      sortable: true,
      width: '130px',
      cell: (row) => <span className="fw-semibold text-primary">{row.code}</span>,
    },
    {
      header: 'Formula Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.name}</div>
          <span className="badge bg-light text-secondary border small">{row.baseProduct}</span>
        </div>
      ),
    },
    {
      header: 'Batch Quantity',
      cell: (row) => (
        <span className="fw-semibold">
          {row.standardBatchQuantity} {row.unit}
        </span>
      ),
    },
    {
      header: 'Ingredients Count',
      cell: (row) => (
        <span className="badge bg-primary-subtle text-primary">{row.ingredients.length} Ingredients</span>
      ),
    },
    {
      header: 'Expected Yield',
      accessorKey: 'expectedYield',
      cell: (row) => <span className="badge bg-success-subtle text-success">{row.expectedYield}%</span>,
    },
    {
      header: 'Version',
      accessorKey: 'version',
      width: '80px',
      cell: (row) => <span className="font-monospace small">v{row.version}</span>,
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
            title="View Recipe Formula"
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
                title="Edit Recipe"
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
                title="Delete Recipe"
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
        title="Production Recipe Master"
        subtitle="Formulate standardized master dairy base mixes, fat balances, ingredient ratios, and pasteurization yield"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Create Recipe</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={recipes}
        title="Standard Batch Formulations"
        searchPlaceholder="Search recipe name, code, base mix..."
        searchFilterKeys={['name', 'code', 'baseProduct']}
        exportFilename="recipes_master"
        onRowClick={handleOpenView}
      />

      {/* Dynamic Recipe Formula Editor Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={selectedRecipe ? `Edit Formula: ${selectedRecipe.name}` : 'Formulate New Production Recipe'}
        maxWidth="850px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="rcp-form" className="btn btn-sm btn-primary">
              {selectedRecipe ? 'Save Recipe Updates' : 'Save New Recipe'}
            </button>
          </>
        }
      >
        <form id="rcp-form" onSubmit={handleSave} className="row g-3">
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Recipe Code *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Recipe Formula Name *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. Master White Dairy Ice Cream Base (14% Fat)"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Base Mix Category</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.baseProduct || ''}
              onChange={(e) => setFormData({ ...formData, baseProduct: e.target.value })}
            />
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Batch Standard Size</label>
            <input
              type="number"
              className="form-control form-control-sm"
              value={formData.standardBatchQuantity ?? 500}
              onChange={(e) => setFormData({ ...formData, standardBatchQuantity: Number(e.target.value) })}
              required
            />
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Batch Unit</label>
            <select
              className="form-select form-select-sm"
              value={formData.unit || 'LTR'}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            >
              <option value="LTR">Liters (LTR)</option>
              <option value="KG">Kilograms (KG)</option>
            </select>
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Expected Output</label>
            <input
              type="number"
              className="form-control form-control-sm"
              value={formData.expectedOutput ?? 500}
              onChange={(e) => setFormData({ ...formData, expectedOutput: Number(e.target.value) })}
            />
          </div>
          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Expected Yield (%)</label>
            <input
              type="number"
              step="0.1"
              className="form-control form-control-sm"
              value={formData.expectedYield ?? 98}
              onChange={(e) => setFormData({ ...formData, expectedYield: Number(e.target.value) })}
            />
          </div>

          {/* Dynamic Ingredients Section */}
          <div className="col-12 border-top pt-3">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div>
                <h6 className="fw-bold mb-0">Formula Ingredients & Proportions</h6>
                <span className="text-muted small">
                  Specify raw materials consumed per standard {formData.standardBatchQuantity} {formData.unit} run
                </span>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                onClick={handleAddIngredientRow}
              >
                <PlusCircle size={14} />
                <span>Add Ingredient Row</span>
              </button>
            </div>

            <div className="table-responsive border rounded mb-2">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th style={{ minWidth: 220 }}>Raw Material Component</th>
                    <th style={{ width: 140 }}>Quantity Required</th>
                    <th style={{ width: 100 }}>Unit</th>
                    <th style={{ width: 50 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {ingredientsList.map((item, idx) => (
                    <tr key={idx}>
                      <td className="text-muted small">{idx + 1}</td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={item.materialId}
                          onChange={(e) => handleIngredientChange(idx, 'materialId', e.target.value)}
                          required
                        >
                          <option value="">-- Select Material --</option>
                          {rawMaterials.map((rm) => (
                            <option key={rm.id} value={rm.id}>
                              {rm.name} ({rm.code}) - Avail: {rm.currentStock} {rm.unit}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          step="0.01"
                          className="form-control form-control-sm"
                          value={item.quantity}
                          onChange={(e) => handleIngredientChange(idx, 'quantity', e.target.value)}
                          required
                        />
                      </td>
                      <td>
                        <span className="badge bg-light text-secondary border">{item.unit}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-light text-danger p-1"
                          onClick={() => setDeleteIngredientIdx(idx)}
                          disabled={ingredientsList.length <= 1}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total Ingredient Calculated Banner */}
            <div className="p-2 bg-light rounded d-flex justify-content-between align-items-center px-3 small">
              <span className="text-muted">Total Formulated Ingredient Weight / Volume:</span>
              <span className="fw-bold text-dark">
                {totalIngredientQty.toFixed(2)} Components Sum (Std Output: {formData.expectedOutput} {formData.unit})
              </span>
            </div>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Version</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.version || '1.0'}
              onChange={(e) => setFormData({ ...formData, version: e.target.value })}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Effective Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={formData.effectiveDate || ''}
              onChange={(e) => setFormData({ ...formData, effectiveDate: e.target.value })}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Status</label>
            <select
              className="form-select form-select-sm"
              value={formData.status || 'ACTIVE'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
            >
              <option value="ACTIVE">Active (Production Approved)</option>
              <option value="INACTIVE">Archived / Inactive</option>
            </select>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Standard Operating Procedures / Notes</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Pasteurize at 82°C for 25s, homogenize at 2500 PSI, age at 4°C for 12 hours..."
            />
          </div>
        </form>
      </Modal>

      {/* View Modal */}
      {selectedRecipe && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Recipe: ${selectedRecipe.name}`}
          subtitle={`Formula Code: ${selectedRecipe.code} (v${selectedRecipe.version})`}
          maxWidth="700px"
          footer={
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setIsViewOpen(false)}>
              Close
            </button>
          }
        >
          <div className="row g-3 mb-3">
            <div className="col-6 col-md-3">
              <span className="text-muted small">Standard Batch:</span>
              <div className="fw-bold">
                {selectedRecipe.standardBatchQuantity} {selectedRecipe.unit}
              </div>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small">Expected Output:</span>
              <div className="fw-bold">
                {selectedRecipe.expectedOutput} {selectedRecipe.unit}
              </div>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small">Target Yield:</span>
              <div>
                <span className="badge bg-success-subtle text-success">{selectedRecipe.expectedYield}%</span>
              </div>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small">Status:</span>
              <div>
                <StatusBadge status={selectedRecipe.status} />
              </div>
            </div>
          </div>

          <h6 className="fw-bold mb-2">Recipe Ingredient Breakdown</h6>
          <div className="table-responsive border rounded mb-3">
            <table className="bms-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Ingredient Component</th>
                  <th>Quantity Required</th>
                  <th>UOM</th>
                </tr>
              </thead>
              <tbody>
                {selectedRecipe.ingredients.map((ing, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td className="fw-semibold">{ing.materialName}</td>
                    <td>{ing.quantity}</td>
                    <td>
                      <span className="badge bg-light text-secondary border">{ing.unit}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedRecipe.notes && (
            <div className="p-3 bg-light rounded small">
              <span className="fw-semibold d-block mb-1">Standard Operating Notes:</span>
              <p className="mb-0 text-secondary">{selectedRecipe.notes}</p>
            </div>
          )}
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Recipe Formula?"
        message="Are you sure you want to remove this recipe formula? Any past completed batches produced with this formula will remain preserved in batch history."
        confirmLabel="Yes, Delete"
        variant="danger"
      />

      <ConfirmModal
        isOpen={deleteIngredientIdx !== null}
        onClose={() => setDeleteIngredientIdx(null)}
        onConfirm={() => {
          if (deleteIngredientIdx !== null) {
            handleRemoveIngredientRow(deleteIngredientIdx);
            setDeleteIngredientIdx(null);
          }
        }}
        title="Remove Formula Ingredient?"
        message="Are you sure you want to remove this ingredient row from the recipe?"
        confirmLabel="Yes, Remove"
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

