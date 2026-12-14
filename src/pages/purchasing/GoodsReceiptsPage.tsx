import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { GoodsReceipt, PurchaseOrder } from '../../types';
import { purchasingService } from '../../services/purchasingService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Plus, PackageCheck, Eye, CheckCircle2, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const GoodsReceiptsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [receipts, setReceipts] = useState<GoodsReceipt[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<GoodsReceipt | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (deleteTargetId) {
      await purchasingService.deleteGoodsReceipt(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  // New GRN form state
  const [selectedPoId, setSelectedPoId] = useState('');
  const [receiptDate, setReceiptDate] = useState(new Date().toISOString().split('T')[0]);
  const [grnRemarks, setGrnRemarks] = useState('');
  const [itemsToReceive, setItemsToReceive] = useState<{
    materialId: string;
    materialName: string;
    orderedQuantity: number;
    receivedQuantity: number;
    acceptedQuantity: number;
    rejectedQuantity: number;
    unit: string;
    unitRate: number;
    remarks: string;
  }[]>([]);

  const loadData = async () => {
    setLoading(true);
    const [grnList, poList] = await Promise.all([
      purchasingService.getGoodsReceipts(),
      purchasingService.getPurchaseOrders(),
    ]);
    setReceipts(grnList);
    setPurchaseOrders(poList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter POs eligible for receipt
  const eligiblePOs = purchaseOrders.filter(
    (p) => p.status === 'ORDERED' || p.status === 'PARTIALLY_RECEIVED'
  );

  const handleSelectPO = (poId: string) => {
    setSelectedPoId(poId);
    const po = purchaseOrders.find((p) => p.id === poId);
    if (po) {
      const items = po.items.map((it) => {
        const remaining = Math.max(0, it.quantity - (it.receivedQuantity || 0));
        return {
          materialId: it.materialId,
          materialName: it.materialName,
          orderedQuantity: it.quantity,
          receivedQuantity: remaining,
          acceptedQuantity: remaining,
          rejectedQuantity: 0,
          unit: it.unit,
          unitRate: it.unitRate,
          remarks: 'QC Verified - Passed specifications',
        };
      });
      setItemsToReceive(items);
    } else {
      setItemsToReceive([]);
    }
  };

  const handleOpenAdd = () => {
    const firstPo = eligiblePOs[0];
    if (firstPo) {
      handleSelectPO(firstPo.id);
    } else {
      setSelectedPoId('');
      setItemsToReceive([]);
    }
    setReceiptDate(new Date().toISOString().split('T')[0]);
    setGrnRemarks('Goods received at unloading bay and inspected by QA technician.');
    setIsFormOpen(true);
  };

  const handleItemQtyChange = (idx: number, field: string, val: any) => {
    const updated = [...itemsToReceive];
    const num = Number(val) || 0;
    if (field === 'receivedQuantity') {
      updated[idx].receivedQuantity = num;
      updated[idx].acceptedQuantity = Math.max(0, num - updated[idx].rejectedQuantity);
    } else if (field === 'rejectedQuantity') {
      updated[idx].rejectedQuantity = num;
      updated[idx].acceptedQuantity = Math.max(0, updated[idx].receivedQuantity - num);
    } else if (field === 'acceptedQuantity') {
      updated[idx].acceptedQuantity = num;
    } else if (field === 'remarks') {
      updated[idx].remarks = val;
    }
    setItemsToReceive(updated);
  };

  const handleSaveGRN = async (e: React.FormEvent) => {
    e.preventDefault();
    const po = purchaseOrders.find((p) => p.id === selectedPoId);
    if (!po) {
      alert('Please select an active Purchase Order');
      return;
    }

    await purchasingService.createGoodsReceipt({
      poId: po.id,
      poNumber: po.poNumber,
      vendorId: po.vendorId,
      vendorName: po.vendorName,
      receiptDate,
      items: itemsToReceive,
      remarks: grnRemarks,
    });

    setIsFormOpen(false);
    loadData();
  };

  const columns: Column<GoodsReceipt>[] = [
    {
      header: 'GRN Number',
      accessorKey: 'receiptNumber',
      sortable: true,
      width: '130px',
      cell: (row) => <span className="fw-semibold text-primary">{row.receiptNumber}</span>,
    },
    {
      header: 'Purchase Order #',
      accessorKey: 'poNumber',
      sortable: true,
      cell: (row) => <span className="font-monospace text-dark">{row.poNumber}</span>,
    },
    {
      header: 'Vendor Supplier',
      accessorKey: 'vendorName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.vendorName}</span>,
    },
    {
      header: 'Receipt Date',
      accessorKey: 'receiptDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.receiptDate)}</span>,
    },
    {
      header: 'Materials Accepted',
      cell: (row) => (
        <div>
          {row.items.map((it, idx) => (
            <div key={idx} className="small">
              <strong>{it.acceptedQuantity} {it.unit}</strong> {it.materialName}
              {it.rejectedQuantity > 0 && (
                <span className="text-danger ms-1">({it.rejectedQuantity} rejected)</span>
              )}
            </div>
          ))}
        </div>
      ),
    },
    {
      header: 'Accepted Value',
      accessorKey: 'totalAcceptedValue',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.totalAcceptedValue)}</span>,
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          <button
            type="button"
            className="btn btn-sm btn-light p-1"
            title="View GRN Note"
            onClick={() => {
              setSelectedReceipt(row);
              setIsViewOpen(true);
            }}
          >
            <Eye size={15} />
          </button>
          {canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-light p-1 text-danger"
              title="Delete GRN"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTargetId(row.id);
              }}
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Goods Receipt Notes (GRN)"
        subtitle="Record physical intake of milk tankers, sugar sacks, flavor essences, and cartons into warehouse inventory"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Record Goods Receipt</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={receipts}
        title="Warehouse Inward Gate Receipts"
        searchPlaceholder="Search GRN #, PO #, vendor..."
        searchFilterKeys={['receiptNumber', 'poNumber', 'vendorName']}
        exportFilename="goods_receipts_register"
        onRowClick={(row) => {
          setSelectedReceipt(row);
          setIsViewOpen(true);
        }}
      />

      {/* Record Goods Receipt Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Record Inward Goods Receipt (GRN)"
        subtitle="Saving this receipt automatically increments Raw Material stock and logs Stock In transactions."
        maxWidth="850px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="grn-form" className="btn btn-sm btn-primary">
              Confirm Receipt & Post to Stock
            </button>
          </>
        }
      >
        <form id="grn-form" onSubmit={handleSaveGRN} className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Select Pending Purchase Order *</label>
            <select
              className="form-select form-select-sm"
              value={selectedPoId}
              onChange={(e) => handleSelectPO(e.target.value)}
              required
            >
              <option value="">-- Choose PO awaiting receipt --</option>
              {eligiblePOs.map((po) => (
                <option key={po.id} value={po.id}>
                  {po.poNumber} - {po.vendorName} ({po.status})
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Receipt Date *</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={receiptDate}
              onChange={(e) => setReceiptDate(e.target.value)}
              required
            />
          </div>

          {/* Line items for intake */}
          <div className="col-12 border-top pt-3">
            <h6 className="fw-bold mb-2">Inspect & Verify Delivery Quantities</h6>

            {itemsToReceive.length > 0 ? (
              <div className="table-responsive border rounded mb-2">
                <table className="bms-table">
                  <thead>
                    <tr>
                      <th>Material Component</th>
                      <th>Ordered</th>
                      <th style={{ width: 110 }}>Delivered</th>
                      <th style={{ width: 110 }}>Accepted (Stock In)</th>
                      <th style={{ width: 100 }}>Rejected</th>
                      <th style={{ minWidth: 160 }}>QC Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemsToReceive.map((item, idx) => (
                      <tr key={idx}>
                        <td className="fw-semibold">
                          <div>{item.materialName}</div>
                          <span className="text-muted small">Rate: {formatCurrency(item.unitRate)}</span>
                        </td>
                        <td>
                          {item.orderedQuantity} {item.unit}
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={item.receivedQuantity}
                            onChange={(e) => handleItemQtyChange(idx, 'receivedQuantity', e.target.value)}
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm border-success text-success fw-bold"
                            value={item.acceptedQuantity}
                            onChange={(e) => handleItemQtyChange(idx, 'acceptedQuantity', e.target.value)}
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm border-danger text-danger"
                            value={item.rejectedQuantity}
                            onChange={(e) => handleItemQtyChange(idx, 'rejectedQuantity', e.target.value)}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            className="form-control form-control-sm"
                            value={item.remarks}
                            onChange={(e) => handleItemQtyChange(idx, 'remarks', e.target.value)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-4 text-center bg-light rounded text-muted small">
                {eligiblePOs.length === 0
                  ? 'There are currently no Purchase Orders in ORDERED or PARTIALLY_RECEIVED status.'
                  : 'Please select a Purchase Order from the dropdown above.'}
              </div>
            )}
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Delivery Vehicle & Gate Pass Remarks</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={grnRemarks}
              onChange={(e) => setGrnRemarks(e.target.value)}
              placeholder="e.g. Tanker vehicle MH-12-RN-4820; temp 3.8°C; clean seal verified..."
            />
          </div>
        </form>
      </Modal>

      {/* View GRN Details Modal */}
      {selectedReceipt && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Goods Receipt: ${selectedReceipt.receiptNumber}`}
          subtitle={`PO: ${selectedReceipt.poNumber} | Supplier: ${selectedReceipt.vendorName}`}
          maxWidth="700px"
          footer={
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setIsViewOpen(false)}>
              Close
            </button>
          }
        >
          <div className="row g-3 mb-3">
            <div className="col-6 col-md-3">
              <span className="text-muted small">Receipt Date:</span>
              <div className="fw-semibold">{formatDate(selectedReceipt.receiptDate)}</div>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small">Accepted Value:</span>
              <div className="fw-bold text-success">{formatCurrency(selectedReceipt.totalAcceptedValue)}</div>
            </div>
            <div className="col-12 col-md-6">
              <span className="text-muted small">Inspection Note:</span>
              <div className="small text-secondary">{selectedReceipt.remarks || 'Standard intake verified.'}</div>
            </div>
          </div>

          <h6 className="fw-bold mb-2">Accepted Goods Details</h6>
          <div className="table-responsive border rounded">
            <table className="bms-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Material</th>
                  <th>Delivered</th>
                  <th>Accepted</th>
                  <th>Rejected</th>
                  <th>Quality Remarks</th>
                </tr>
              </thead>
              <tbody>
                {selectedReceipt.items.map((it, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    <td className="fw-semibold">{it.materialName}</td>
                    <td>{it.receivedQuantity} {it.unit}</td>
                    <td className="text-success fw-bold">{it.acceptedQuantity} {it.unit}</td>
                    <td className={it.rejectedQuantity > 0 ? 'text-danger fw-bold' : 'text-muted'}>
                      {it.rejectedQuantity} {it.unit}
                    </td>
                    <td className="small text-muted">{it.remarks || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Goods Receipt (GRN)?"
        message="Are you sure you want to permanently delete this goods receipt note? Received raw material stock will be deducted back from inventory and purchase order statuses will be restored."
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </div>
  );
};

