import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { StockAdjustment, RawMaterial, FinishedProduct } from '../../types';
import { inventoryService } from '../../services/inventoryService';
import { masterService } from '../../services/masterService';
import { formatDateTime, formatQuantity } from '../../utils/formatters';
import { Plus, SlidersHorizontal, AlertCircle, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const StockAdjustmentsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [finishedProducts, setFinishedProducts] = useState<FinishedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [formData, setFormData] = useState<{
    itemId: string;
    itemName: string;
    category: 'RAW_MATERIAL' | 'FINISHED_GOOD';
    currentStock: number;
    adjustmentType: 'ADDITION' | 'DEDUCTION';
    quantity: number;
    unit: string;
    reason: StockAdjustment['reason'];
    notes: string;
  }>({
    itemId: '',
    itemName: '',
    category: 'RAW_MATERIAL',
    currentStock: 0,
    adjustmentType: 'DEDUCTION',
    quantity: 10,
    unit: 'KG',
    reason: 'INVENTORY_AUDIT',
    notes: '',
  });

  const loadData = async () => {
    setLoading(true);
    const [rmList, fpList, txList] = await Promise.all([
      masterService.getRawMaterials(),
      masterService.getFinishedProducts(),
      inventoryService.getStockTransactions(),
    ]);
    setRawMaterials(rmList);
    setFinishedProducts(fpList);

    // Filter adjustments from transactions or local state
    const adjTx = txList
      .filter((t) => t.transactionType === 'STOCK_ADJUSTMENT')
      .map((t) => ({
        id: t.id,
        adjustmentNumber: t.referenceDocument,
        date: t.date,
        itemId: t.itemId,
        itemName: t.itemName,
        category: t.itemCategory as any,
        currentStock: t.balanceAfter,
        adjustmentType: t.stockIn > 0 ? ('ADDITION' as const) : ('DEDUCTION' as const),
        quantity: t.stockIn > 0 ? t.stockIn : t.stockOut,
        unit: t.unit,
        reason: 'INVENTORY_AUDIT' as const,
        notes: t.notes,
      }));
    setAdjustments(adjTx);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    const firstMat = rawMaterials[0];
    setFormData({
      itemId: firstMat ? firstMat.id : '',
      itemName: firstMat ? firstMat.name : '',
      category: 'RAW_MATERIAL',
      currentStock: firstMat ? firstMat.currentStock : 0,
      adjustmentType: 'DEDUCTION',
      quantity: 10,
      unit: firstMat ? firstMat.unit : 'KG',
      reason: 'INVENTORY_AUDIT',
      notes: '',
    });
    setIsFormOpen(true);
  };

  const handleItemSelect = (itemId: string, category: 'RAW_MATERIAL' | 'FINISHED_GOOD') => {
    if (category === 'RAW_MATERIAL') {
      const mat = rawMaterials.find((m) => m.id === itemId);
      setFormData({
        ...formData,
        itemId,
        itemName: mat ? mat.name : '',
        category,
        currentStock: mat ? mat.currentStock : 0,
        unit: mat ? mat.unit : 'KG',
      });
    } else {
      const prod = finishedProducts.find((p) => p.id === itemId);
      setFormData({
        ...formData,
        itemId,
        itemName: prod ? prod.name : '',
        category,
        currentStock: prod ? prod.currentStock : 0,
        unit: prod ? prod.unit : 'TUB',
      });
    }
  };

  const handlePreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.itemId || formData.quantity <= 0) {
      alert('Please select an item and enter a valid adjustment quantity');
      return;
    }
    setShowConfirmModal(true);
  };

  const handleConfirmCommit = async () => {
    await inventoryService.createStockAdjustment({
      itemId: formData.itemId,
      itemName: formData.itemName,
      category: formData.category,
      currentStock: formData.currentStock,
      adjustmentType: formData.adjustmentType,
      quantity: Number(formData.quantity),
      unit: formData.unit,
      reason: formData.reason,
      notes: formData.notes,
    });

    setShowConfirmModal(false);
    setIsFormOpen(false);
    loadData();
  };

  const columns: Column<StockAdjustment>[] = [
    {
      header: 'Adjustment #',
      accessorKey: 'adjustmentNumber',
      sortable: true,
      width: '130px',
      cell: (row) => <span className="font-monospace fw-semibold text-primary">{row.adjustmentNumber}</span>,
    },
    {
      header: 'Date & Time',
      accessorKey: 'date',
      sortable: true,
      cell: (row) => <span className="small text-secondary">{formatDateTime(row.date)}</span>,
    },
    {
      header: 'Item Adjusted',
      accessorKey: 'itemName',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.itemName}</div>
          <span className="badge bg-light text-secondary border small">{String(row.category || '').replace(/_/g, ' ')}</span>
        </div>
      ),
    },
    {
      header: 'Adjustment Type',
      accessorKey: 'adjustmentType',
      sortable: true,
      cell: (row) => (
        <span
          className={`badge ${
            row.adjustmentType === 'ADDITION'
              ? 'bg-success-subtle text-success border border-success-subtle'
              : 'bg-danger-subtle text-danger border border-danger-subtle'
          }`}
        >
          {row.adjustmentType === 'ADDITION' ? '+ Increase Stock' : '- Decrease Stock'}
        </span>
      ),
    },
    {
      header: 'Quantity Adjusted',
      accessorKey: 'quantity',
      align: 'right',
      cell: (row) => (
        <span className={`fw-bold ${row.adjustmentType === 'ADDITION' ? 'text-success' : 'text-danger'}`}>
          {row.adjustmentType === 'ADDITION' ? '+' : '-'}
          {formatQuantity(row.quantity, row.unit)}
        </span>
      ),
    },
    {
      header: 'Reason',
      accessorKey: 'reason',
      cell: (row) => <span className="badge bg-light text-dark border small">{String(row.reason || '').replace(/_/g, ' ')}</span>,
    },
    {
      header: 'Audit Notes',
      accessorKey: 'notes',
      cell: (row) => <span className="small text-muted">{row.notes || '-'}</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Stock Adjustments & Write-Offs"
        subtitle="Record physical inventory count reconciliations, melting/spoilage write-downs, and sample testing deductions"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>New Stock Adjustment</span>
            </button>
          )
        }
      />

      <div className="alert alert-info py-2 small d-flex align-items-center gap-2 mb-3">
        <Info size={16} className="flex-shrink-0" />
        <span>
          <strong>Simulated Stock Reconciliation:</strong> Committing an adjustment updates the live mock stock and posts an
          audit log entry. Real accounting entries will be dispatched to the Spring Boot ledger upon future integration.
        </span>
      </div>

      <DataTable
        columns={columns}
        data={adjustments}
        title="Inventory Adjustment Log"
        searchPlaceholder="Search adjustment #, item name, reason..."
        searchFilterKeys={['adjustmentNumber', 'itemName', 'reason']}
        exportFilename="stock_adjustments_log"
      />

      {/* Adjustment Form Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Record Stock Adjustment"
        maxWidth="600px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="adj-form" className="btn btn-sm btn-primary">
              Review & Commit Adjustment
            </button>
          </>
        }
      >
        <form id="adj-form" onSubmit={handlePreSubmit} className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Item Category *</label>
            <select
              className="form-select form-select-sm"
              value={formData.category}
              onChange={(e) => {
                const cat = e.target.value as any;
                const first = cat === 'RAW_MATERIAL' ? rawMaterials[0] : finishedProducts[0];
                if (first) handleItemSelect(first.id, cat);
              }}
            >
              <option value="RAW_MATERIAL">Raw Material Component</option>
              <option value="FINISHED_GOOD">Finished Ice Cream Product</option>
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Select Item *</label>
            <select
              className="form-select form-select-sm"
              value={formData.itemId}
              onChange={(e) => handleItemSelect(e.target.value, formData.category)}
              required
            >
              <option value="">-- Choose Item --</option>
              {formData.category === 'RAW_MATERIAL'
                ? rawMaterials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} (Current: {m.currentStock} {m.unit})
                    </option>
                  ))
                : finishedProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Current: {p.currentStock} {p.unit})
                    </option>
                  ))}
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Current System Stock</label>
            <input
              type="text"
              className="form-control form-control-sm bg-light"
              value={`${formData.currentStock} ${formData.unit}`}
              disabled
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Adjustment Action *</label>
            <select
              className="form-select form-select-sm"
              value={formData.adjustmentType}
              onChange={(e) => setFormData({ ...formData, adjustmentType: e.target.value as any })}
            >
              <option value="DEDUCTION">Deduction / Write-Off (-)</option>
              <option value="ADDITION">Addition / Found Stock (+)</option>
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Adjustment Quantity *</label>
            <input
              type="number"
              step="0.1"
              className="form-control form-control-sm"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
              required
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Reason for Adjustment *</label>
            <select
              className="form-select form-select-sm"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value as any })}
            >
              <option value="INVENTORY_AUDIT">Physical Count Reconciliation</option>
              <option value="SPOILAGE">Temperature Excursion / Spoilage</option>
              <option value="DAMAGED_PACKAGING">Damaged Tub / Packaging Puncture</option>
              <option value="QUALITY_REJECT">QA Laboratory Reject</option>
              <option value="SAMPLE_TESTING">R&D / Client Tasting Sample</option>
              <option value="OTHER">Other Auxiliary Reason</option>
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Estimated Resulting Stock</label>
            <input
              type="text"
              className="form-control form-control-sm bg-light fw-bold"
              value={`${
                formData.adjustmentType === 'ADDITION'
                  ? formData.currentStock + Number(formData.quantity)
                  : Math.max(0, formData.currentStock - Number(formData.quantity))
              } ${formData.unit}`}
              disabled
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Audit Notes & Inspection Reference</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Cold storage physical cycle count conducted on 29-Oct..."
            />
          </div>
        </form>
      </Modal>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onConfirm={handleConfirmCommit}
        title="Commit Stock Adjustment?"
        message={`Are you sure you want to commit a ${formData.adjustmentType} of ${formData.quantity} ${formData.unit} for ${formData.itemName}? This will immediately update the live mock inventory.`}
        confirmLabel="Commit Adjustment"
        variant={formData.adjustmentType === 'ADDITION' ? 'primary' : 'danger'}
      />
    </div>
  );
};

