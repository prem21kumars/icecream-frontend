import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { SalesOrder, SalesOrderItem, Customer, FinishedProduct, SalesOrderStatus } from '../../types';
import { salesService } from '../../services/salesService';
import { customerService } from '../../services/customerService';
import { masterService } from '../../services/masterService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Plus, Eye, ShoppingCart, Trash2, PlusCircle, Send, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const SalesOrdersPage: React.FC = () => {
  const { canEdit } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<FinishedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<SalesOrder | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (deleteTargetId) {
      await salesService.deleteSalesOrder(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  // New SO Form State
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split('T')[0]);
  const [deliveryDate, setDeliveryDate] = useState(new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderItems, setOrderItems] = useState<{
    productId: string;
    productName: string;
    flavor: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    discountPercent: number;
    taxPercent: number;
  }[]>([]);

  const loadData = async () => {
    setLoading(true);
    const [soList, custList, prodList] = await Promise.all([
      salesService.getSalesOrders(),
      customerService.getAll(),
      masterService.getFinishedProducts(),
    ]);
    setOrders(soList);
    setCustomers(custList);
    setProducts(prodList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAdd = () => {
    const c = customers[0];
    const p = products[0];
    setCustomerId(c ? c.id : '');
    setCustomerName(c ? c.name : '');
    setDeliveryAddress(c ? c.shippingAddress || c.address : '');
    setOrderDate(new Date().toISOString().split('T')[0]);
    setDeliveryDate(new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]);
    setOrderNotes('');

    if (p) {
      setOrderItems([
        {
          productId: p.id,
          productName: p.name,
          flavor: p.flavorsSupported[0] || 'Vanilla Bean',
          quantity: 100,
          unit: p.unit,
          unitPrice: p.sellingPrice,
          discountPercent: 0,
          taxPercent: 5,
        },
      ]);
    } else {
      setOrderItems([]);
    }
    setIsFormOpen(true);
  };

  const handleAddProductRow = () => {
    const p = products[0];
    if (!p) return;
    setOrderItems([
      ...orderItems,
      {
        productId: p.id,
        productName: p.name,
        flavor: p.flavorsSupported[0] || 'Vanilla Bean',
        quantity: 50,
        unit: p.unit,
        unitPrice: p.sellingPrice,
        discountPercent: 0,
        taxPercent: 5,
      },
    ]);
  };

  const handleRemoveProductRow = (idx: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx: number, field: string, val: any) => {
    const updated = [...orderItems];
    if (field === 'productId') {
      const p = products.find((prod) => prod.id === val);
      updated[idx] = {
        ...updated[idx],
        productId: val,
        productName: p ? p.name : '',
        flavor: p?.flavorsSupported[0] || 'Vanilla Bean',
        unit: p ? p.unit : updated[idx].unit,
        unitPrice: p ? p.sellingPrice : updated[idx].unitPrice,
      };
    } else if (field === 'quantity' || field === 'unitPrice' || field === 'discountPercent' || field === 'taxPercent') {
      updated[idx] = {
        ...updated[idx],
        [field]: Number(val),
      };
    } else {
      updated[idx] = {
        ...updated[idx],
        [field]: val,
      };
    }
    setOrderItems(updated);
  };

  const calculateGrandTotal = () => {
    return orderItems.reduce((sum, it) => {
      const lineSub = it.quantity * it.unitPrice;
      const disc = (lineSub * it.discountPercent) / 100;
      const tax = ((lineSub - disc) * it.taxPercent) / 100;
      return sum + lineSub - disc + tax;
    }, 0);
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || orderItems.length === 0) {
      alert('Please select customer and add order lines');
      return;
    }

    try {
      await salesService.saveSalesOrder({
        customerId,
        customerName,
        orderDate,
        requiredDeliveryDate: deliveryDate,
        deliveryAddress,
        items: orderItems as any,
        notes: orderNotes,
        status: 'CONFIRMED',
      });

      setIsFormOpen(false);
      loadData();
    } catch (err: any) {
      if (err?.isDuplicate || err?.message?.toLowerCase().includes('duplicate')) {
        setDuplicateError(err.message || 'Duplicate Entry: A sales order with this number already exists.');
      } else {
        alert(err?.message || 'Failed to save sales order.');
      }
    }
  };

  const handleUpdateStatus = async (orderId: string, status: SalesOrderStatus) => {
    await salesService.updateOrderStatus(orderId, status);
    loadData();
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status });
    }
  };

  const columns: Column<SalesOrder>[] = [
    {
      header: 'Order #',
      accessorKey: 'orderNumber',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="fw-semibold text-primary">{row.orderNumber}</span>,
    },
    {
      header: 'Customer Enterprise',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Order Date',
      accessorKey: 'orderDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.orderDate)}</span>,
    },
    {
      header: 'Delivery Target',
      accessorKey: 'requiredDeliveryDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.requiredDeliveryDate)}</span>,
    },
    {
      header: 'Line Items Summary',
      cell: (row) => (
        <span className="small text-secondary">
          {row.items.map((i) => `${i.quantity} ${i.unit} ${i.flavor}`).join(', ')}
        </span>
      ),
    },
    {
      header: 'Grand Total',
      accessorKey: 'grandTotal',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.grandTotal)}</span>,
    },
    {
      header: 'Order Status',
      accessorKey: 'status',
      sortable: true,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: 'Workflow Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          <button
            type="button"
            className="btn btn-sm btn-light p-1"
            title="View Order Details"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedOrder(row);
              setIsViewOpen(true);
            }}
          >
            <Eye size={15} />
          </button>

          {canEdit && row.status === 'CONFIRMED' && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary p-1 px-2 d-flex align-items-center gap-1"
              style={{ fontSize: '0.72rem' }}
              onClick={(e) => {
                e.stopPropagation();
                handleUpdateStatus(row.id, 'READY_FOR_DISPATCH');
              }}
            >
              <span>Ready for Dispatch</span>
            </button>
          )}

          {canEdit && (row.status === 'READY_FOR_DISPATCH' || row.status === 'PARTIALLY_DISPATCHED') && (
            <button
              type="button"
              className="btn btn-sm btn-success p-1 px-2 d-flex align-items-center gap-1"
              style={{ fontSize: '0.72rem' }}
              onClick={(e) => {
                e.stopPropagation();
                navigate('/sales/dispatch');
              }}
            >
              <Send size={12} />
              <span>Dispatch Note</span>
            </button>
          )}

          {canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-light p-1 text-danger"
              title="Delete Order"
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
        title="Customers' Sales Orders"
        subtitle="Record ice cream parlor, distributor, and supermarket orders with multi-flavor allocations and cold dispatch"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Create Sales Order</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={orders}
        title="Sales Orders Register"
        searchPlaceholder="Search order #, customer..."
        searchFilterKeys={['orderNumber', 'customerName', 'status']}
        exportFilename="sales_orders_register"
        onRowClick={(row) => {
          setSelectedOrder(row);
          setIsViewOpen(true);
        }}
      />

      {/* Create Sales Order Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Create Customer Sales Order"
        maxWidth="850px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="so-form" className="btn btn-sm btn-primary">
              Confirm & Book Order
            </button>
          </>
        }
      >
        <form id="so-form" onSubmit={handleSaveOrder} className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Customer Account *</label>
            <select
              className="form-select form-select-sm"
              value={customerId}
              onChange={(e) => {
                const cid = e.target.value;
                const c = customers.find((item) => item.id === cid);
                setCustomerId(cid);
                setCustomerName(c ? c.name : '');
                setDeliveryAddress(c ? c.shippingAddress || c.address : '');
              }}
              required
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code}) - Terms: {c.paymentTerms}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Order Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={orderDate}
              onChange={(e) => setOrderDate(e.target.value)}
              required
            />
          </div>

          <div className="col-12 col-md-3">
            <label className="form-label small fw-semibold">Required Delivery Date</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              required
            />
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Shipping Destination Address</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              required
            />
          </div>

          {/* Multi-product line items */}
          <div className="col-12 border-top pt-3">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <h6 className="fw-bold mb-0">Ordered Ice Cream Products & Flavors</h6>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                onClick={handleAddProductRow}
              >
                <PlusCircle size={14} />
                <span>Add Item Row</span>
              </button>
            </div>

            <div className="table-responsive border rounded mb-2">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th style={{ minWidth: 200 }}>Finished Product</th>
                    <th style={{ minWidth: 160 }}>Flavor Variant</th>
                    <th style={{ width: 100 }}>Qty</th>
                    <th style={{ width: 80 }}>Unit</th>
                    <th style={{ width: 110 }}>Price (₹)</th>
                    <th style={{ width: 80 }}>Disc %</th>
                    <th style={{ width: 120, textAlign: 'right' }}>Total (₹)</th>
                    <th style={{ width: 40 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {orderItems.map((item, idx) => {
                    const currentProd = products.find((p) => p.id === item.productId);
                    const lineSub = item.quantity * item.unitPrice;
                    const disc = (lineSub * item.discountPercent) / 100;
                    const tax = ((lineSub - disc) * item.taxPercent) / 100;
                    const lineTotal = lineSub - disc + tax;

                    return (
                      <tr key={idx}>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={item.productId}
                            onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                            required
                          >
                            <option value="">-- Select Product --</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} (Stock: {p.currentStock} {p.unit})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            value={item.flavor}
                            onChange={(e) => handleItemChange(idx, 'flavor', e.target.value)}
                          >
                            {currentProd?.flavorsSupported.map((f, i) => (
                              <option key={i} value={f}>
                                {f}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                            required
                            min={1}
                          />
                        </td>
                        <td>
                          <span className="badge bg-light text-secondary border">{item.unit}</span>
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            className="form-control form-control-sm"
                            value={item.unitPrice}
                            onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                            required
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            className="form-control form-control-sm"
                            value={item.discountPercent}
                            onChange={(e) => handleItemChange(idx, 'discountPercent', e.target.value)}
                          />
                        </td>
                        <td className="text-end fw-bold">{formatCurrency(lineTotal)}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-light text-danger p-1"
                            onClick={() => handleRemoveProductRow(idx)}
                            disabled={orderItems.length <= 1}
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
              <span className="fw-semibold">Estimated Order Total:</span>
              <h4 className="fw-bold text-primary mb-0">{formatCurrency(calculateGrandTotal())}</h4>
            </div>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Special Delivery Instructions</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              placeholder="e.g. Deliver before 11:00 AM in refrigerated vehicle with -18°C temperature strip..."
            />
          </div>
        </form>
      </Modal>

      {/* View SO Details Modal */}
      {selectedOrder && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Sales Order: ${selectedOrder.orderNumber}`}
          subtitle={`Customer: ${selectedOrder.customerName}`}
          maxWidth="750px"
          footer={
            <div className="d-flex justify-content-between w-100 align-items-center">
              <div className="d-flex gap-1">
                {canEdit && selectedOrder.status === 'CONFIRMED' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'READY_FOR_DISPATCH')}
                  >
                    Mark Ready for Dispatch
                  </button>
                )}
                {canEdit && selectedOrder.status !== 'CANCELLED' && selectedOrder.status !== 'DISPATCHED' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'CANCELLED')}
                  >
                    Cancel Order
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
              <span className="text-muted small">Target Delivery:</span>
              <div className="fw-semibold">{formatDate(selectedOrder.requiredDeliveryDate)}</div>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small">Grand Total:</span>
              <div className="fw-bold text-primary">{formatCurrency(selectedOrder.grandTotal)}</div>
            </div>
            <div className="col-6 col-md-3">
              <span className="text-muted small">Status:</span>
              <div>
                <StatusBadge status={selectedOrder.status} />
              </div>
            </div>
            <div className="col-12 border-top pt-2">
              <span className="text-muted small">Delivery Address:</span>
              <div className="small text-secondary">{selectedOrder.deliveryAddress}</div>
            </div>
          </div>

          <h6 className="fw-bold mb-2">Order Line Items & Dispatch Status</h6>
          <div className="table-responsive border rounded mb-3">
            <table className="bms-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product & Flavor</th>
                  <th>Ordered</th>
                  <th>Dispatched</th>
                  <th>Rate</th>
                  <th style={{ textAlign: 'right' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((it, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td className="fw-semibold">
                      {it.productName} - <span className="text-primary">{it.flavor}</span>
                    </td>
                    <td>{it.quantity} {it.unit}</td>
                    <td>
                      <span className={it.dispatchedQuantity ? 'text-success fw-bold' : 'text-muted'}>
                        {it.dispatchedQuantity || 0} {it.unit}
                      </span>
                    </td>
                    <td>{formatCurrency(it.unitPrice)}</td>
                    <td className="text-end fw-semibold">{formatCurrency(it.lineTotal)}</td>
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
        title="Delete Sales Order?"
        message="Are you sure you want to permanently delete this sales order? The order and all its items will be removed from the database."
        confirmLabel="Yes, Delete"
        variant="danger"
      />

      <DuplicateEntryModal
        isOpen={Boolean(duplicateError)}
        onClose={() => setDuplicateError(null)}
        message={duplicateError || 'Duplicate Entry: A record with these unique details already exists.'}
      />
    </div>
  );
};

