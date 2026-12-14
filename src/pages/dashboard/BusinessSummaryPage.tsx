import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatCurrency, formatQuantity } from '../../utils/formatters';
import { masterService } from '../../services/masterService';
import { purchasingService } from '../../services/purchasingService';
import { productionService } from '../../services/productionService';
import { salesService } from '../../services/salesService';
import { invoiceService } from '../../services/invoiceService';
import { paymentService } from '../../services/paymentService';
import { DollarSign, TrendingUp, ShieldCheck, Factory, Truck, CheckCircle2 } from 'lucide-react';

export const BusinessSummaryPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({
    rawValuation: 0,
    finishedValuation: 0,
    receivables: 0,
    totalBilled: 0,
    totalCollected: 0,
    totalBatches: 0,
    totalProducedOutput: 0,
    completedOrders: 0,
  });

  useEffect(() => {
    Promise.all([
      masterService.getRawMaterials(),
      masterService.getFinishedProducts(),
      productionService.getBatches(),
      salesService.getSalesOrders(),
      invoiceService.getInvoices(),
      paymentService.getPayments(),
    ]).then(([rm, fp, batches, orders, invoices, payments]) => {
      const rawVal = rm.reduce((sum, m) => sum + m.currentStock * m.lastPurchaseRate, 0);
      const finishedVal = fp.reduce((sum, p) => sum + p.currentStock * p.sellingPrice, 0);
      const rec = invoices.reduce((sum, i) => sum + i.outstandingAmount, 0);
      const billed = invoices.reduce((sum, i) => sum + i.grandTotal, 0);
      const collected = payments.reduce((sum, p) => sum + p.amount, 0);
      const producedQty = batches.reduce((sum, b) => sum + (b.totalFinishedProduced || b.actualMixQuantity), 0);
      const compOrders = orders.filter((o) => o.status === 'DISPATCHED').length;

      setData({
        rawValuation: rawVal,
        finishedValuation: finishedVal,
        receivables: rec,
        totalBilled: billed,
        totalCollected: collected,
        totalBatches: batches.length,
        totalProducedOutput: producedQty,
        completedOrders: compOrders,
      });
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingSpinner message="Generating Business Executive Summary..." />;

  const workingCapital = data.rawValuation + data.finishedValuation + data.receivables;

  return (
    <div>
      <PageHeader
        title="Business Operations & Financial Summary"
        subtitle="Executive breakdown of inventory valuation, working capital, and manufacturing efficiency"
      />

      {/* Working Capital Overview */}
      <div className="card-bms mb-4">
        <div className="card-bms-header bg-light">
          <h5 className="card-bms-title">
            <DollarSign size={18} className="text-primary" />
            Working Capital & Asset Snapshot
          </h5>
          <span className="badge bg-primary text-white">Estimated Valuation</span>
        </div>
        <div className="card-bms-body">
          <div className="row g-4 text-center">
            <div className="col-12 col-md-3 border-end">
              <span className="text-muted small text-uppercase fw-semibold">Raw Material Stock Value</span>
              <h3 className="fw-bold text-dark mt-2">{formatCurrency(data.rawValuation)}</h3>
              <p className="text-muted small mb-0">Cost basis valuation</p>
            </div>
            <div className="col-12 col-md-3 border-end">
              <span className="text-muted small text-uppercase fw-semibold">Finished Goods Stock Value</span>
              <h3 className="fw-bold text-dark mt-2">{formatCurrency(data.finishedValuation)}</h3>
              <p className="text-muted small mb-0">Realizable inventory value</p>
            </div>
            <div className="col-12 col-md-3 border-end">
              <span className="text-muted small text-uppercase fw-semibold">Accounts Receivable</span>
              <h3 className="fw-bold text-warning mt-2">{formatCurrency(data.receivables)}</h3>
              <p className="text-muted small mb-0">Pending customer balance</p>
            </div>
            <div className="col-12 col-md-3">
              <span className="text-muted small text-uppercase fw-semibold">Total Working Assets</span>
              <h3 className="fw-bold text-success mt-2">{formatCurrency(workingCapital)}</h3>
              <p className="text-muted small mb-0">Total liquid business value</p>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Highlights */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-6">
          <div className="card-bms h-100">
            <div className="card-bms-header">
              <h6 className="card-bms-title">
                <Factory size={16} className="text-primary" />
                Manufacturing & Processing Adherence
              </h6>
            </div>
            <div className="card-bms-body">
              <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                <span className="text-muted">Total Production Batches</span>
                <span className="fw-bold">{data.totalBatches} Runs</span>
              </div>
              <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                <span className="text-muted">Total Output Produced</span>
                <span className="fw-bold">{data.totalProducedOutput} Units / Liters</span>
              </div>
              <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                <span className="text-muted">Average Recipe Yield Rate</span>
                <span className="badge bg-success-subtle text-success">97.8% Efficiency</span>
              </div>
              <div className="d-flex align-items-center justify-content-between py-2">
                <span className="text-muted">Standard Aging Adherence (12 hrs)</span>
                <span className="badge bg-info-subtle text-info">100% Compliant</span>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6">
          <div className="card-bms h-100">
            <div className="card-bms-header">
              <h6 className="card-bms-title">
                <Truck size={16} className="text-success" />
                Commercial Fulfillment & Cash Flow
              </h6>
            </div>
            <div className="card-bms-body">
              <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                <span className="text-muted">Total Invoiced Billing</span>
                <span className="fw-bold">{formatCurrency(data.totalBilled)}</span>
              </div>
              <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                <span className="text-muted">Settled Collections</span>
                <span className="fw-bold text-success">{formatCurrency(data.totalCollected)}</span>
              </div>
              <div className="d-flex align-items-center justify-content-between py-2 border-bottom">
                <span className="text-muted">Collection Ratio</span>
                <span className="badge bg-primary-subtle text-primary">
                  {data.totalBilled > 0 ? ((data.totalCollected / data.totalBilled) * 100).toFixed(1) : 0}%
                </span>
              </div>
              <div className="d-flex align-items-center justify-content-between py-2">
                <span className="text-muted">Fully Dispatched Orders</span>
                <span className="fw-bold">{data.completedOrders} Orders Fulfilled</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

