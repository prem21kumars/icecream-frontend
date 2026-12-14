import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { SalesOrder } from '../../types';
import { salesService } from '../../services/salesService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ShoppingCart, FileText, Send, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const OrderDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    salesService.getSalesOrders().then((list) => {
      setOrders(list);
      if (list.length > 0) setSelectedOrderId(list[0].id);
      setLoading(false);
    });
  }, []);

  const currentOrder = orders.find((o) => o.id === selectedOrderId) || orders[0];

  return (
    <div>
      <PageHeader
        title="Sales Order Detailed Inspector"
        subtitle="Deep dive into customer delivery requirements, line items, and fulfillment history"
        actions={
          <select
            className="form-select form-select-sm"
            value={selectedOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
            style={{ minWidth: 260 }}
          >
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.orderNumber} - {o.customerName} ({o.status})
              </option>
            ))}
          </select>
        }
      />

      {currentOrder && (
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <div className="card-bms mb-4">
              <div className="card-bms-header">
                <div>
                  <h6 className="card-bms-title">Order Line Items Breakdown</h6>
                  <span className="text-muted small">Items committed for dispatch</span>
                </div>
                <StatusBadge status={currentOrder.status} />
              </div>
              <div className="table-responsive">
                <table className="bms-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Product SKU</th>
                      <th>Flavor</th>
                      <th style={{ textAlign: 'right' }}>Ordered</th>
                      <th style={{ textAlign: 'right' }}>Dispatched</th>
                      <th style={{ textAlign: 'right' }}>Unit Rate</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentOrder.items.map((it, idx) => (
                      <tr key={idx}>
                        <td>{idx + 1}</td>
                        <td className="fw-semibold">{it.productName}</td>
                        <td className="text-primary">{it.flavor}</td>
                        <td className="text-end">{it.quantity} {it.unit}</td>
                        <td className="text-end">
                          <span className={it.dispatchedQuantity ? 'text-success fw-bold' : 'text-muted'}>
                            {it.dispatchedQuantity || 0} {it.unit}
                          </span>
                        </td>
                        <td className="text-end">{formatCurrency(it.unitPrice)}</td>
                        <td className="text-end fw-bold">{formatCurrency(it.lineTotal)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-3 bg-light border-top d-flex justify-content-between align-items-center">
                <span className="text-muted">Total Net Order Value:</span>
                <h4 className="fw-bold text-primary mb-0">{formatCurrency(currentOrder.grandTotal)}</h4>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="card-bms mb-3">
              <div className="card-bms-header">
                <h6 className="card-bms-title">Customer & Consignee Meta</h6>
              </div>
              <div className="card-bms-body small">
                <div className="mb-2">
                  <span className="text-muted d-block">Customer:</span>
                  <div className="fw-bold fs-6">{currentOrder.customerName}</div>
                </div>
                <div className="mb-2">
                  <span className="text-muted d-block">Order Date:</span>
                  <div>{formatDate(currentOrder.orderDate)}</div>
                </div>
                <div className="mb-2">
                  <span className="text-muted d-block">Target Delivery Date:</span>
                  <div className="fw-semibold text-danger">{formatDate(currentOrder.requiredDeliveryDate)}</div>
                </div>
                <div className="mb-2 border-top pt-2">
                  <span className="text-muted d-block">Shipping Address:</span>
                  <p className="text-secondary mb-0">{currentOrder.deliveryAddress}</p>
                </div>
                {currentOrder.notes && (
                  <div className="mb-2 border-top pt-2">
                    <span className="text-muted d-block">Notes:</span>
                    <p className="fst-italic text-muted mb-0">{currentOrder.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

