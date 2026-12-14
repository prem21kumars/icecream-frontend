import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { SalesOrder, DeliveryChallan, FinishedProduct, ProductionBatch } from '../../types';
import { salesService } from '../../services/salesService';
import { masterService } from '../../services/masterService';
import { productionService } from '../../services/productionService';
import { formatCurrency, formatQuantity, formatDate } from '../../utils/formatters';
import { Send, FileCheck2, AlertTriangle, CheckCircle2, Truck, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DispatchManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [finishedProducts, setFinishedProducts] = useState<FinishedProduct[]>([]);
  const [batches, setBatches] = useState<ProductionBatch[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [loading, setLoading] = useState(true);

  // Dispatch fields
  const [vehicleDetails, setVehicleDetails] = useState('Reefer Van MH-12-EQ-8819');
  const [driverName, setDriverName] = useState('Kailash Jadhav (+91 98229 00112)');
  const [dispatchNotes, setDispatchNotes] = useState('Temp strip #LOG-994 inserted. Cold room temp -19.4°C verified.');
  const [itemsToDispatch, setItemsToDispatch] = useState<{
    productId: string;
    productName: string;
    flavor: string;
    orderedQuantity: number;
    previouslyDispatched: number;
    quantityDispatched: number;
    unit: string;
    batchCode: string;
  }[]>([]);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdChallanNum, setCreatedChallanNum] = useState('');

  const loadData = async () => {
    setLoading(true);
    const [soList, fpList, bList] = await Promise.all([
      salesService.getSalesOrders(),
      masterService.getFinishedProducts(),
      productionService.getBatches(),
    ]);
    setOrders(soList);
    setFinishedProducts(fpList);
    setBatches(bList);

    // Filter orders eligible for dispatch
    const eligible = soList.filter(
      (o) => o.status === 'READY_FOR_DISPATCH' || o.status === 'CONFIRMED' || o.status === 'PARTIALLY_DISPATCHED'
    );
    if (eligible.length > 0) {
      setSelectedOrderId(eligible[0].id);
      initializeItemsForOrder(eligible[0], bList);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const initializeItemsForOrder = (order: SalesOrder, batchList: ProductionBatch[]) => {
    const defaultBatch = batchList.find((b) => b.currentStage === 'COMPLETED') || batchList[0];
    const items = order.items.map((it) => {
      const remaining = Math.max(0, it.quantity - (it.dispatchedQuantity || 0));
      return {
        productId: it.productId,
        productName: it.productName,
        flavor: it.flavor,
        orderedQuantity: it.quantity,
        previouslyDispatched: it.dispatchedQuantity || 0,
        quantityDispatched: remaining,
        unit: it.unit,
        batchCode: defaultBatch ? defaultBatch.batchCode : 'BATCH-20261025-001',
      };
    });
    setItemsToDispatch(items);
  };

  const handleSelectOrder = (orderId: string) => {
    setSelectedOrderId(orderId);
    const ord = orders.find((o) => o.id === orderId);
    if (ord) initializeItemsForOrder(ord, batches);
  };

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const handleQtyChange = (idx: number, qty: number) => {
    const updated = [...itemsToDispatch];
    updated[idx].quantityDispatched = qty;
    setItemsToDispatch(updated);
  };

  const handleBatchChange = (idx: number, code: string) => {
    const updated = [...itemsToDispatch];
    updated[idx].batchCode = code;
    setItemsToDispatch(updated);
  };

  const handleConfirmDispatch = async () => {
    if (!selectedOrder) return;
    setErrorMessage(null);

    // Validate quantities against finished product stock
    for (const it of itemsToDispatch) {
      const prod = finishedProducts.find((p) => p.id === it.productId);
      if (prod && it.quantityDispatched > prod.currentStock) {
        setErrorMessage(`Cannot dispatch ${it.quantityDispatched} ${it.unit} of ${it.productName}. Only ${prod.currentStock} ${it.unit} currently available in cold inventory!`);
        return;
      }
    }

    try {
      const challan = await salesService.createDeliveryChallan({
        orderId: selectedOrder.id,
        orderNumber: selectedOrder.orderNumber,
        customerId: selectedOrder.customerId,
        customerName: selectedOrder.customerName,
        deliveryAddress: selectedOrder.deliveryAddress,
        vehicleDetails,
        driverName,
        items: itemsToDispatch.map((it) => ({
          productId: it.productId,
          productName: it.productName,
          flavor: it.flavor,
          batchCode: it.batchCode,
          quantityDispatched: it.quantityDispatched,
          unit: it.unit,
        })),
        notes: dispatchNotes,
      });

      setCreatedChallanNum(challan.challanNumber);
      setIsSuccess(true);
      loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Dispatch failed');
    }
  };

  const eligibleOrders = orders.filter(
    (o) => o.status === 'READY_FOR_DISPATCH' || o.status === 'CONFIRMED' || o.status === 'PARTIALLY_DISPATCHED'
  );

  return (
    <div>
      <PageHeader
        title="Dispatch Management & Challan Generation"
        subtitle="Allocate cold inventory batches, assign refrigerated reefer logistics, and generate Delivery Challans"
      />

      {isSuccess && (
        <div className="alert alert-success py-3 d-flex align-items-center justify-content-between mb-4">
          <div className="d-flex align-items-center gap-2">
            <CheckCircle2 size={20} className="text-success flex-shrink-0" />
            <span>
              Delivery Challan <strong>{createdChallanNum}</strong> successfully generated! Stock deducted from Cold
              Storage inventory.
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-success"
            onClick={() => navigate('/sales/challans')}
          >
            View Delivery Challans →
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
          <AlertTriangle size={18} className="flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {eligibleOrders.length > 0 ? (
        <div className="row g-4">
          {/* Order Selection & Logistics Info */}
          <div className="col-12 col-lg-5">
            <div className="card-bms mb-3">
              <div className="card-bms-header">
                <h6 className="card-bms-title">Sales Order & Cold Logistics</h6>
              </div>
              <div className="card-bms-body">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Select Order Staged for Dispatch *</label>
                    <select
                      className="form-select form-select-sm"
                      value={selectedOrderId}
                      onChange={(e) => handleSelectOrder(e.target.value)}
                    >
                      {eligibleOrders.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.orderNumber} - {o.customerName} ({o.status})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-12">
                    <span className="text-muted small">Customer Destination:</span>
                    <div className="fw-semibold text-dark">{selectedOrder?.customerName}</div>
                    <p className="small text-muted mb-0">{selectedOrder?.deliveryAddress}</p>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Reefer Vehicle Details *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={vehicleDetails}
                      onChange={(e) => setVehicleDetails(e.target.value)}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Driver Contact Info</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label small fw-semibold">Dispatch / Cold Chain Notes</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows={2}
                      value={dispatchNotes}
                      onChange={(e) => setDispatchNotes(e.target.value)}
                    />
                  </div>

                  <div className="col-12">
                    <button
                      type="button"
                      className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                      onClick={handleConfirmDispatch}
                    >
                      <Truck size={16} />
                      <span>Generate Delivery Challan & Dispatch Stock</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Allocation & Batch Mapping */}
          <div className="col-12 col-lg-7">
            <div className="card-bms">
              <div className="card-bms-header">
                <div>
                  <h6 className="card-bms-title">Batch Assignment & Dispatched Quantities</h6>
                  <span className="text-muted small">Assign physical batch codes for quality traceability</span>
                </div>
              </div>

              <div className="table-responsive">
                <table className="bms-table">
                  <thead>
                    <tr>
                      <th>Product & Flavor</th>
                      <th>Ordered</th>
                      <th style={{ width: 120 }}>Dispatch Qty</th>
                      <th style={{ minWidth: 170 }}>Batch Code Allocated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemsToDispatch.map((it, idx) => {
                      const prod = finishedProducts.find((p) => p.id === it.productId);
                      return (
                        <tr key={idx}>
                          <td className="fw-semibold">
                            <div>{it.productName}</div>
                            <span className="text-primary small">{it.flavor}</span>
                            <div className="text-muted small" style={{ fontSize: '0.72rem' }}>
                              Avail Stock: {prod ? prod.currentStock : 0} {it.unit}
                            </div>
                          </td>
                          <td>
                            {it.orderedQuantity} {it.unit}
                            {it.previouslyDispatched > 0 && (
                              <div className="small text-muted">
                                ({it.previouslyDispatched} prev dispatched)
                              </div>
                            )}
                          </td>
                          <td>
                            <input
                              type="number"
                              className="form-control form-control-sm text-primary fw-bold"
                              value={it.quantityDispatched}
                              onChange={(e) => handleQtyChange(idx, Number(e.target.value))}
                              min={1}
                              max={it.orderedQuantity}
                            />
                          </td>
                          <td>
                            <select
                              className="form-select form-select-sm font-monospace"
                              value={it.batchCode}
                              onChange={(e) => handleBatchChange(idx, e.target.value)}
                            >
                              {batches.map((b) => (
                                <option key={b.id} value={b.batchCode}>
                                  {b.batchCode} ({b.currentStage})
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card-bms p-5 text-center">
          <Truck size={40} className="text-muted mb-2 mx-auto" />
          <h5 className="fw-semibold text-dark">No Sales Orders Awaiting Dispatch</h5>
          <p className="text-muted small mb-3">
            All confirmed sales orders have either been completely dispatched or are in draft status.
          </p>
          <div>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={() => navigate('/sales/orders')}
            >
              Go to Sales Orders Register
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

