import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { PurchaseOrder, POLineItem, Vendor, RawMaterial, POStatus } from '../../types';
import { purchasingService } from '../../services/purchasingService';
import { vendorService } from '../../services/vendorService';
import { masterService } from '../../services/masterService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Plus, Eye, CheckCircle2, XCircle, ShoppingCart, Trash2, PlusCircle, PackageCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const PurchaseOrdersPage: React.FC = () => {
  const { canEdit } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [rawMaterials, setRawMaterials] = useState<RawMaterial[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (deleteTargetId) {
      await purchasingService.deletePurchaseOrder(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  // New PO form state
  const [poVendorId, setPoVendorId] = useState('');
  const [poVendorName, setPoVendorName] = useState('');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [expectedDate, setExpectedDate] = useState(new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0]);
  const [poNotes, setPoNotes] = useState('');
  const [lineItems, setLineItems] = useState<{
    materialId: string;
    materialName: string;
    quantity: number;
    unit: string;
    unitRate: number;
    discountPercent: number;
    taxPercent: number;
  }[]>([]);

  const loadData = async () => {
    setLoading(true);
    const [poList, vList, mList] = await Promise.all([
      purchasingService.getPurchaseOrders(),
      vendorService.getAll(),
      masterService.getRawMaterials(),
    ]);
    setOrders(poList);
    setVendors(vList);
    setRawMaterials(mList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const getMaterialTaxPercent = (mat?: RawMaterial): number => {
    if (!mat) return 5;
    if (mat.isNoGst) return 0;
    return mat.gstPercent ?? 5;
  };

  const handleOpenAdd = () => {
    const v = vendors[0];
    const m = rawMaterials[0];
    setPoVendorId(v ? v.id : '');
    setPoVendorName(v ? v.name : '');
    setOrderDate(new Date().toISOString().split('T')[0]);
    setExpectedDate(new Date(Date.now() + 5 * 86400000).toISOString().split('T')[0]);
    setPoNotes('');
    if (m) {
      setLineItems([
        {
          materialId: m.id,
          materialName: m.name,
          quantity: 1000,
          unit: m.unit,
          unitRate: m.lastPurchaseRate || m.amount || 0,
          discountPercent: 0,
          taxPercent: getMaterialTaxPercent(m),
        },
      ]);
    } else {
      setLineItems([]);
    }
    setIsFormOpen(true);
  };

  const handleAddLineRow = () => {
    const m = rawMaterials[0];
    if (!m) return;
    setLineItems([
      ...lineItems,
      {
        materialId: m.id,
        materialName: m.name,
        quantity: 500,
        unit: m.unit,
        unitRate: m.lastPurchaseRate || m.amount || 0,
        discountPercent: 0,
        taxPercent: getMaterialTaxPercent(m),
      },
    ]);
  };

  const handleRemoveLineRow = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (index: number, field: string, val: any) => {
    const updated = [...lineItems];
    if (field === 'materialId') {
      const mat = rawMaterials.find((m) => m.id === val);
      updated[index] = {
        ...updated[index],
        materialId: val,
        materialName: mat ? mat.name : '',
        unit: mat ? mat.unit : updated[index].unit,
        unitRate: mat ? (mat.lastPurchaseRate || mat.amount || 0) : updated[index].unitRate,
        taxPercent: mat ? getMaterialTaxPercent(mat) : updated[index].taxPercent,
      };
    } else if (field === 'taxPercent') {
      const selectedMat = rawMaterials.find((m) => m.id === updated[index].materialId);
      if (selectedMat?.isNoGst) {
        updated[index] = {
          ...updated[index],
          taxPercent: 0,
        };
      } else {
        updated[index] = {
          ...updated[index],
          taxPercent: Number(val),
        };
      }
    } else {
      updated[index] = {
        ...updated[index],
        [field]: Number(val),
      };
    }
    setLineItems(updated);
  };

  const calculateFormTotal = () => {
    return lineItems.reduce((sum, item) => {
      const lineSub = item.quantity * item.unitRate;
      const disc = (lineSub * item.discountPercent) / 100;
      const tax = ((lineSub - disc) * item.taxPercent) / 100;
      return sum + lineSub - disc + tax;
    }, 0);
  };

  const handleSavePO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!poVendorName || lineItems.length === 0) {
      alert('Please select vendor and add at least one material line item');
      return;
    }

    await purchasingService.savePurchaseOrder({
      vendorId: poVendorId,
      vendorName: poVendorName,
      orderDate,
      expectedDeliveryDate: expectedDate,
      items: lineItems as any,
      notes: poNotes,
      status: 'PENDING_APPROVAL',
    });

    setIsFormOpen(false);
    loadData();
  };

  const handleUpdateStatus = async (orderId: string, newStatus: POStatus) => {
    await purchasingService.updatePOStatus(orderId, newStatus);
    loadData();
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
  };

  const columns: Column<PurchaseOrder>[] = [
    {
      header: 'PO #',
      accessorKey: 'poNumber',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="fw-semibold text-primary">{row.poNumber}</span>,
    },
    {
      header: 'Vendor Name',
      accessorKey: 'vendorName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.vendorName}</span>,
    },
    {
      header: 'Order Date',
      accessorKey: 'orderDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.orderDate)}</span>,
    },
    {
      header: 'Items Count',
      cell: (row) => <span className="badge bg-light text-secondary border">{row.items.length} items</span>,
    },
    {
      header: 'Order Total',
      accessorKey: 'orderTotal',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.orderTotal)}</span>,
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
            title="View PO Details"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedOrder(row);
              setIsViewOpen(true);
            }}
          >
            <Eye size={15} />
          </button>

          {canEdit && row.status === 'PENDING_APPROVAL' && (
            <button
              type="button"
              className="btn btn-sm btn-outline-success p-1 px-2 d-flex align-items-center gap-1"
              title="Approve Purchase Order"
              onClick={(e) => {
                e.stopPropagation();
                handleUpdateStatus(row.id, 'ORDERED');
              }}
            >
              <CheckCircle2 size={13} />
              <span style={{ fontSize: '0.72rem' }}>Approve</span>
            </button>
          )}

          {canEdit && (row.status === 'ORDERED' || row.status === 'PARTIALLY_RECEIVED') && (
            <button
              type="button"
              className="btn btn-sm btn-primary p-1 px-2 d-flex align-items-center gap-1"
              title="Receive Goods"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/purchasing/goods-receipts');
              }}
            >
              <PackageCheck size={13} />
              <span style={{ fontSize: '0.72rem' }}>Receive</span>
            </button>
          )}

          {canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-outline-danger p-1"
              title="Delete Purchase Order"
              onClick={(e) => {
                e.stopPropagation();
                setDeleteTargetId(row.id);
              }}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Purchase Order Management"
        subtitle="Issue purchase orders, track material delivery dates, approval workflows, and goods receipts"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Create Purchase Order</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={orders}
        title="Purchase Orders Register"
        searchPlaceholder="Search PO #, vendor..."
        searchFilterKeys={['poNumber', 'vendorName', 'status']}
        exportFilename="purchase_orders"
        onRowClick={(row) => {
          setSelectedOrder(row);
          setIsViewOpen(true);
        }}
      />

      {/* Create PO Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Create New Purchase Order"
        maxWidth="1080px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="po-form" className="btn btn-sm btn-primary">
              Submit PO for Approval
            </button>
          </>
        }
      >
        <form id="po-form" onSubmit={handleSavePO} className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Supplier / Vendor *</label>
            <select
              className="form-select form-select-sm"
              value={poVendorId}
              onChange={(e) => {
                const vid = e.target.value;
                const ven = vendors.find((v) => v.id === vid);
                setPoVendorId(vid);
                setPoVendorName(ven ? ven.name : '');
              }}
              required
            >
              <option value="">-- Select Vendor --</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.code})
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">PO Order Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={orderDate}
              onChange={(e) => setOrderDate(e.target.value)}
              required
            />
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Expected Delivery Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={expectedDate}
              onChange={(e) => setExpectedDate(e.target.value)}
              required
            />
          </div>

          {/* Line items table */}
          <div className="col-12 border-top pt-3">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <h6 className="fw-bold mb-0">Ordered Raw Materials & Supplies</h6>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                onClick={handleAddLineRow}
              >
                <PlusCircle size={14} />
                <span>Add Item Row</span>
              </button>
            </div>

            <div className="table-responsive border rounded mb-2">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th className="px-2" style={{ minWidth: 260 }}>Raw Material Component</th>
                    <th className="px-2" style={{ width: 120, minWidth: 120 }}>Qty</th>
                    <th className="px-2" style={{ width: 75, minWidth: 75 }}>Unit</th>
                    <th className="px-2" style={{ width: 135, minWidth: 135 }}>Rate (₹)</th>
                    <th className="px-2" style={{ width: 100, minWidth: 100 }}>Disc %</th>
                    <th className="px-2" style={{ width: 105, minWidth: 105 }}>Tax %</th>
                    <th className="px-2" style={{ width: 140, minWidth: 140, textAlign: 'right' }}>Line Total</th>
                    <th className="px-2" style={{ width: 44 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item, idx) => {
                    const selectedMat = rawMaterials.find((m) => m.id === item.materialId);
                    const isNoGstMat = Boolean(selectedMat?.isNoGst);
                    const effectiveTax = isNoGstMat ? 0 : item.taxPercent;
                    const lineSub = item.quantity * item.unitRate;
                    const disc = (lineSub * item.discountPercent) / 100;
                    const tax = ((lineSub - disc) * effectiveTax) / 100;
                    const lineTotal = lineSub - disc + tax;

                    return (
                      <tr key={idx}>
                        <td className="px-2" style={{ minWidth: 260 }}>
                          <select
                            className="form-select form-select-sm w-100"
                            value={item.materialId}
                            onChange={(e) => handleLineItemChange(idx, 'materialId', e.target.value)}
                            required
                          >
                            <option value="">-- Select Material --</option>
                            {rawMaterials.map((rm) => (
                              <option key={rm.id} value={rm.id}>
                                {rm.name} ({rm.code})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-2" style={{ minWidth: 120 }}>
                          <input
                            type="number"
                            className="form-control form-control-sm w-100"
                            value={item.quantity}
                            onChange={(e) => handleLineItemChange(idx, 'quantity', e.target.value)}
                            required
                          />
                        </td>
                        <td className="px-2">
                          <span className="badge bg-light text-secondary border">{item.unit}</span>
                        </td>
                        <td className="px-2" style={{ minWidth: 135 }}>
                          <input
                            type="number"
                            step="0.01"
                            className="form-control form-control-sm w-100"
                            value={item.unitRate}
                            onChange={(e) => handleLineItemChange(idx, 'unitRate', e.target.value)}
                            required
                          />
                        </td>
                        <td className="px-2" style={{ minWidth: 100 }}>
                          <input
                            type="number"
                            className="form-control form-control-sm w-100"
                            value={item.discountPercent}
                            onChange={(e) => handleLineItemChange(idx, 'discountPercent', e.target.value)}
                          />
                        </td>
                        <td className="px-2" style={{ minWidth: 105 }}>
                          <input
                            type="number"
                            className={`form-control form-control-sm w-100 ${isNoGstMat ? 'bg-light text-muted' : ''}`}
                            value={effectiveTax}
                            disabled={isNoGstMat}
                            readOnly={isNoGstMat}
                            title={isNoGstMat ? 'No GST raw material — tax is fixed at 0%' : undefined}
                            onChange={(e) => handleLineItemChange(idx, 'taxPercent', e.target.value)}
                          />
                          {isNoGstMat && (
                            <span className="badge bg-danger-subtle text-danger d-block mt-1" style={{ fontSize: '0.62rem' }}>
                              NO GST
                            </span>
                          )}
                        </td>
                        <td className="px-2 text-end fw-bold" style={{ minWidth: 140 }}>{formatCurrency(lineTotal)}</td>
                        <td className="px-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-light text-danger p-1"
                            onClick={() => handleRemoveLineRow(idx)}
                            disabled={lineItems.length <= 1}
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-light rounded d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Estimated Purchase Order Total:</span>
              <h4 className="fw-bold text-primary mb-0">{formatCurrency(calculateFormTotal())}</h4>
            </div>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Delivery Instructions / Tanker Notes</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={poNotes}
              onChange={(e) => setPoNotes(e.target.value)}
              placeholder="e.g. Tanker temp must be below 4°C upon arrival; milk analyzer report required..."
            />
          </div>
        </form>
      </Modal>

      {/* View PO Details Modal */}
      {selectedOrder && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Purchase Order: ${selectedOrder.poNumber}`}
          subtitle={`Vendor: ${selectedOrder.vendorName}`}
          maxWidth="750px"
          footer={
            <div className="d-flex justify-content-between w-100 align-items-center">
              <div className="d-flex gap-1">
                {canEdit && selectedOrder.status === 'PENDING_APPROVAL' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-success"
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'ORDERED')}
                  >
                    Approve Order
                  </button>
                )}
                {canEdit && selectedOrder.status !== 'CANCELLED' && selectedOrder.status !== 'RECEIVED' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'CANCELLED')}
                  >
                    Cancel PO
                  </button>
                )}
              </div>
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => setIsViewOpen(false)}>
                Close
              </button>
            </div>
          }
        >
          <div className="row g-3 mb-3">
            <div className="col-6 col-md-3">
              <span className="text-muted small">Order Date:</span>
              <div className="fw-semibold">{formatDate(selectedOrder.orderDate)}</div>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small">Expected Delivery:</span>
              <div className="fw-semibold">{formatDate(selectedOrder.expectedDeliveryDate)}</div>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small">Order Total:</span>
              <div className="fw-bold text-primary">{formatCurrency(selectedOrder.orderTotal)}</div>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small">Status:</span>
              <div>
                <StatusBadge status={selectedOrder.status} />
              </div>
            </div>
          </div>

          <h6 className="fw-bold mb-2">Line Items & Fulfillment Status</h6>
          <div className="table-responsive border rounded mb-3">
            <table className="bms-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Material Component</th>
                  <th>Ordered Qty</th>
                  <th>Received Qty</th>
                  <th>Rate</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((it, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td className="fw-semibold">{it.materialName}</td>
                    <td>
                      {it.quantity} {it.unit}
                    </td>
                    <td>
                      <span className={it.receivedQuantity ? 'text-success fw-bold' : 'text-muted'}>
                        {it.receivedQuantity || 0} {it.unit}
                      </span>
                    </td>
                    <td>{formatCurrency(it.unitRate)}</td>
                    <td className="text-end fw-semibold">{formatCurrency(it.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedOrder.notes && (
            <div className="p-3 bg-light rounded small">
              <span className="fw-semibold d-block mb-1">Order Notes:</span>
              <p className="mb-0 text-secondary">{selectedOrder.notes}</p>
            </div>
          )}
        </Modal>
      )}

      {/* Delete PO Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Purchase Order?"
        message="Are you sure you want to remove this purchase order? Any associated items will be deleted."
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </div>
  );
};

