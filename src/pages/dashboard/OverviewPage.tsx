import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Boxes,
  Package,
  AlertTriangle,
  ShoppingCart,
  Factory,
  Clock,
  Send,
  Receipt,
  CreditCard,
  Calendar,
  Filter,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatCurrency, formatDate, formatQuantity } from '../../utils/formatters';
import { customerService } from '../../services/customerService';
import { masterService } from '../../services/masterService';
import { purchasingService } from '../../services/purchasingService';
import { inventoryService } from '../../services/inventoryService';
import { productionService } from '../../services/productionService';
import { salesService } from '../../services/salesService';
import { invoiceService } from '../../services/invoiceService';
import { paymentService } from '../../services/paymentService';

const CHART_COLORS = ['#2563eb', '#0284c7', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  // Filter state
  const [dateRange, setDateRange] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Loaded operational datasets
  const [rawMaterials, setRawMaterials] = useState<any[]>([]);
  const [finishedProducts, setFinishedProducts] = useState<any[]>([]);
  const [lowStockAlerts, setLowStockAlerts] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [productionBatches, setProductionBatches] = useState<any[]>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [rm, fp, alerts, po, batches, so, inv, pay] = await Promise.all([
        masterService.getRawMaterials(),
        masterService.getFinishedProducts(),
        inventoryService.getLowStockAlerts(),
        purchasingService.getPurchaseOrders(),
        productionService.getBatches(),
        salesService.getSalesOrders(),
        invoiceService.getInvoices(),
        paymentService.getPayments(),
      ]);
      setRawMaterials(rm);
      setFinishedProducts(fp);
      setLowStockAlerts(alerts);
      setPurchaseOrders(po);
      setProductionBatches(batches);
      setSalesOrders(so);
      setInvoices(inv);
      setPayments(pay);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Summary Metrics Derived Real-time from Mock Data Store
  const metrics = useMemo(() => {
    const totalRaw = rawMaterials.length;
    const totalFinished = finishedProducts.length;
    const lowStockCount = lowStockAlerts.length;
    const pendingPOs = purchaseOrders.filter((p) => p.status === 'PENDING_APPROVAL' || p.status === 'ORDERED').length;
    const batchesInProgress = productionBatches.filter(
      (b) => b.currentStage === 'AGING' || b.currentStage === 'AGED' || b.currentStage === 'FLAVOR_ALLOCATION'
    ).length;
    const totalProducedQty = productionBatches
      .filter((b) => b.currentStage === 'COMPLETED')
      .reduce((sum, b) => sum + (b.totalFinishedProduced || b.actualMixQuantity), 0);
    const pendingSOs = salesOrders.filter((s) => s.status === 'CONFIRMED' || s.status === 'STOCK_ALLOCATED').length;
    const dispatchesPending = salesOrders.filter((s) => s.status === 'READY_FOR_DISPATCH').length;
    const totalInvoiceVal = invoices.reduce((sum, i) => sum + i.grandTotal, 0);
    const totalOutstanding = invoices.reduce((sum, i) => sum + i.outstandingAmount, 0);
    const overdueInvoicesCount = invoices.filter(
      (i) => i.outstandingAmount > 0 && new Date(i.dueDate) < new Date()
    ).length;
    const totalPaymentsReceived = payments.reduce((sum, p) => sum + p.amount, 0);

    return {
      totalRaw,
      totalFinished,
      lowStockCount,
      pendingPOs,
      batchesInProgress,
      totalProducedQty,
      pendingSOs,
      dispatchesPending,
      totalInvoiceVal,
      totalOutstanding,
      overdueInvoicesCount,
      totalPaymentsReceived,
    };
  }, [
    rawMaterials,
    finishedProducts,
    lowStockAlerts,
    purchaseOrders,
    productionBatches,
    salesOrders,
    invoices,
    payments,
  ]);

  // Chart Data: Purchases vs Sales (Simulated Monthly Trends)
  const purchasesVsSalesData = [
    { month: 'Jun', purchases: 120000, sales: 185000 },
    { month: 'Jul', purchases: 145000, sales: 210000 },
    { month: 'Aug', purchases: 135000, sales: 240000 },
    { month: 'Sep', purchases: 160000, sales: 275000 },
    { month: 'Oct', purchases: 155250, sales: metrics.totalInvoiceVal || 290000 },
  ];

  // Chart Data: Production vs Dispatch
  const productionVsDispatchData = [
    { category: 'Vanilla Bean 500ml', produced: 600, dispatched: 350 },
    { category: 'Alphonso Mango 500ml', produced: 400, dispatched: 200 },
    { category: 'Belgian Choco 1L', produced: 500, dispatched: 120 },
    { category: 'Catering Tub 4L', produced: 125, dispatched: 45 },
  ];

  // Chart Data: Sales By Flavor
  const salesByFlavorData = [
    { name: 'Vanilla Bean', value: 38 },
    { name: 'Alphonso Mango', value: 27 },
    { name: 'Belgian Chocolate', value: 21 },
    { name: 'Butterscotch Crunch', value: 14 },
  ];

  // Chart Data: Inventory Distribution
  const inventoryDistData = [
    { name: 'Dairy Base (Milk/Cream)', value: 45 },
    { name: 'Sweeteners (Sugar/Glucose)', value: 25 },
    { name: 'Flavors & Inclusions', value: 15 },
    { name: 'Packaging Materials', value: 15 },
  ];

  // Outstanding Payments By Customer
  const customerOutstandingData = useMemo(() => {
    const custMap: Record<string, number> = {};
    invoices.forEach((inv) => {
      if (inv.outstandingAmount > 0) {
        custMap[inv.customerName] = (custMap[inv.customerName] || 0) + inv.outstandingAmount;
      }
    });
    return Object.entries(custMap).map(([name, amount]) => ({
      customer: name.length > 16 ? name.slice(0, 14) + '...' : name,
      amount,
    }));
  }, [invoices]);

  if (loading) {
    return <LoadingSpinner message="Calculating real-time BMS operational metrics..." />;
  }

  return (
    <div>
      <PageHeader
        title="Business Management Dashboard"
        subtitle="Live production, inventory, purchasing, dispatch, and revenue metrics"
        actions={
          <div className="d-flex align-items-center gap-2">
            <select
              className="form-select form-select-sm"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="ALL">All Time</option>
              <option value="THIS_MONTH">This Month (Oct 2026)</option>
              <option value="LAST_30">Last 30 Days</option>
            </select>

            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={() => navigate('/production/entry')}
            >
              <Factory size={14} />
              <span>+ Production Entry</span>
            </button>
          </div>
        }
      />

      {/* 12 Key Operational Metrics Cards */}
      <div className="row g-3 mb-4">
        {/* Raw Materials */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Raw Materials</span>
              <div className="metric-icon-wrap bg-primary-subtle text-primary">
                <Boxes size={18} />
              </div>
            </div>
            <div className="metric-value">{metrics.totalRaw}</div>
            <div className="metric-footer">
              <span>Active Items tracked</span>
            </div>
          </div>
        </div>

        {/* Finished Products */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Finished Goods</span>
              <div className="metric-icon-wrap bg-info-subtle text-info">
                <Package size={18} />
              </div>
            </div>
            <div className="metric-value">{metrics.totalFinished}</div>
            <div className="metric-footer">
              <span>SKUs manufactured</span>
            </div>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div
            className="metric-card cursor-pointer border-danger-subtle"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('/inventory/low-stock')}
          >
            <div className="metric-header">
              <span className="metric-title text-danger">Low Stock Alerts</span>
              <div className="metric-icon-wrap bg-danger-subtle text-danger">
                <AlertTriangle size={18} />
              </div>
            </div>
            <div className="metric-value text-danger">{metrics.lowStockCount}</div>
            <div className="metric-footer text-danger">
              <span>Needs urgent restock</span>
            </div>
          </div>
        </div>

        {/* Purchase Orders Pending */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Pending POs</span>
              <div className="metric-icon-wrap bg-warning-subtle text-warning">
                <ShoppingCart size={18} />
              </div>
            </div>
            <div className="metric-value">{metrics.pendingPOs}</div>
            <div className="metric-footer">
              <span>Awaiting receipt / approval</span>
            </div>
          </div>
        </div>

        {/* Batches in Progress */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Aging / In Progress</span>
              <div className="metric-icon-wrap bg-secondary-subtle text-secondary">
                <Clock size={18} />
              </div>
            </div>
            <div className="metric-value">{metrics.batchesInProgress}</div>
            <div className="metric-footer">
              <span>Batches in cold tank</span>
            </div>
          </div>
        </div>

        {/* Total Produced Quantity */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Produced Output</span>
              <div className="metric-icon-wrap bg-success-subtle text-success">
                <Factory size={18} />
              </div>
            </div>
            <div className="metric-value">{metrics.totalProducedQty}</div>
            <div className="metric-footer text-success">
              <span>Units & Liters packed</span>
            </div>
          </div>
        </div>

        {/* Pending Sales Orders */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Confirmed Orders</span>
              <div className="metric-icon-wrap bg-primary-subtle text-primary">
                <ShoppingCart size={18} />
              </div>
            </div>
            <div className="metric-value">{metrics.pendingSOs}</div>
            <div className="metric-footer">
              <span>Sales orders confirmed</span>
            </div>
          </div>
        </div>

        {/* Dispatches Pending */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Dispatches Staged</span>
              <div className="metric-icon-wrap bg-info-subtle text-info">
                <Send size={18} />
              </div>
            </div>
            <div className="metric-value">{metrics.dispatchesPending}</div>
            <div className="metric-footer">
              <span>Ready for challan & van</span>
            </div>
          </div>
        </div>

        {/* Total Invoice Value */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card">
            <div className="metric-header">
              <span className="metric-title">Total Invoices</span>
              <div className="metric-icon-wrap bg-success-subtle text-success">
                <Receipt size={18} />
              </div>
            </div>
            <div className="metric-value" style={{ fontSize: '1.35rem' }}>
              {formatCurrency(metrics.totalInvoiceVal)}
            </div>
            <div className="metric-footer">
              <span>Gross billed value</span>
            </div>
          </div>
        </div>

        {/* Customer Outstanding */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card border-warning-subtle">
            <div className="metric-header">
              <span className="metric-title text-warning">Outstanding Balance</span>
              <div className="metric-icon-wrap bg-warning-subtle text-warning">
                <Receipt size={18} />
              </div>
            </div>
            <div className="metric-value text-warning" style={{ fontSize: '1.35rem' }}>
              {formatCurrency(metrics.totalOutstanding)}
            </div>
            <div className="metric-footer">
              <span>Unpaid receivables</span>
            </div>
          </div>
        </div>

        {/* Overdue Invoices */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div
            className="metric-card border-danger-subtle cursor-pointer"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate('/payments/overdue')}
          >
            <div className="metric-header">
              <span className="metric-title text-danger">Overdue Invoices</span>
              <div className="metric-icon-wrap bg-danger-subtle text-danger">
                <AlertTriangle size={18} />
              </div>
            </div>
            <div className="metric-value text-danger">{metrics.overdueInvoicesCount}</div>
            <div className="metric-footer text-danger">
              <span>Follow-up action due</span>
            </div>
          </div>
        </div>

        {/* Payments Received */}
        <div className="col-12 col-sm-6 col-md-4 col-xl-2">
          <div className="metric-card border-success-subtle">
            <div className="metric-header">
              <span className="metric-title text-success">Collections</span>
              <div className="metric-icon-wrap bg-success-subtle text-success">
                <CreditCard size={18} />
              </div>
            </div>
            <div className="metric-value text-success" style={{ fontSize: '1.35rem' }}>
              {formatCurrency(metrics.totalPaymentsReceived)}
            </div>
            <div className="metric-footer text-success">
              <span>Settled in bank</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="row g-3 mb-4">
        {/* Monthly Purchases vs Sales */}
        <div className="col-12 col-lg-8">
          <div className="card-bms h-100">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Purchases vs. Revenue (Monthly Trends)</h6>
              <span className="badge bg-light text-secondary border">INR (₹)</span>
            </div>
            <div className="card-bms-body" style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={purchasesVsSalesData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `₹${v / 1000}k`} />
                  <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                  <Legend />
                  <Bar dataKey="purchases" name="Purchases" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sales" name="Sales Revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Sales by Flavor */}
        <div className="col-12 col-lg-4">
          <div className="card-bms h-100">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Sales by Flavor Share</h6>
              <span className="badge bg-light text-secondary border">% Contribution</span>
            </div>
            <div className="card-bms-body d-flex flex-column align-items-center justify-content-center" style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={salesByFlavorData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {salesByFlavorData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => `${v}% of sales`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="d-flex flex-wrap gap-2 justify-content-center mt-2 small">
                {salesByFlavorData.map((f, i) => (
                  <span key={i} className="d-flex align-items-center gap-1">
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: CHART_COLORS[i] }} />
                    {f.name} ({f.value}%)
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Production vs Dispatch Quantities */}
        <div className="col-12 col-lg-6">
          <div className="card-bms h-100">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Production vs. Dispatch Quantities</h6>
              <span className="badge bg-light text-secondary border">Units</span>
            </div>
            <div className="card-bms-body" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productionVsDispatchData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="category" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="produced" name="Produced" fill="#0284c7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="dispatched" name="Dispatched" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Outstanding Receivables by Customer */}
        <div className="col-12 col-lg-6">
          <div className="card-bms h-100">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Customer Outstanding Receivables</h6>
              <span className="badge bg-warning-subtle text-warning border border-warning-subtle">Receivables</span>
            </div>
            <div className="card-bms-body" style={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={customerOutstandingData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" stroke="#64748b" fontSize={11} tickFormatter={(v) => `₹${v}`} />
                  <YAxis dataKey="customer" type="category" stroke="#64748b" fontSize={11} width={130} />
                  <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
                  <Bar dataKey="amount" name="Outstanding Balance" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Operational Tables Grid */}
      <div className="row g-3">
        {/* Recent Production Batches */}
        <div className="col-12 col-lg-6">
          <div className="card-bms">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Recent Production Batches</h6>
              <button
                type="button"
                className="btn btn-sm btn-link text-primary text-decoration-none p-0"
                onClick={() => navigate('/production/batches')}
              >
                View Batches →
              </button>
            </div>
            <div className="table-responsive">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>Batch Code</th>
                    <th>Recipe / Base</th>
                    <th>Planned</th>
                    <th>Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {productionBatches.slice(0, 4).map((b) => (
                    <tr key={b.id} onClick={() => navigate('/production/batches')} style={{ cursor: 'pointer' }}>
                      <td className="fw-semibold text-primary">{b.batchCode}</td>
                      <td>{b.recipeName}</td>
                      <td>{formatQuantity(b.plannedQuantity, b.unit)}</td>
                      <td>
                        <StatusBadge status={b.currentStage} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Sales Orders */}
        <div className="col-12 col-lg-6">
          <div className="card-bms">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Latest Sales Orders</h6>
              <button
                type="button"
                className="btn btn-sm btn-link text-primary text-decoration-none p-0"
                onClick={() => navigate('/sales/orders')}
              >
                View Orders →
              </button>
            </div>
            <div className="table-responsive">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Grand Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {salesOrders.slice(0, 4).map((so) => (
                    <tr key={so.id} onClick={() => navigate('/sales/orders')} style={{ cursor: 'pointer' }}>
                      <td className="fw-semibold text-primary">{so.orderNumber}</td>
                      <td>{so.customerName}</td>
                      <td className="fw-bold">{formatCurrency(so.grandTotal)}</td>
                      <td>
                        <StatusBadge status={so.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Low-Stock Items Alert Table */}
        <div className="col-12 col-lg-6">
          <div className="card-bms">
            <div className="card-bms-header">
              <h6 className="card-bms-title text-danger">Critical Low Stock Items</h6>
              <button
                type="button"
                className="btn btn-sm btn-link text-danger text-decoration-none p-0"
                onClick={() => navigate('/inventory/low-stock')}
              >
                Stock Alerts →
              </button>
            </div>
            <div className="table-responsive">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Current</th>
                    <th>Min Level</th>
                    <th>Deficit</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockAlerts.length > 0 ? (
                    lowStockAlerts.slice(0, 4).map((alert) => (
                      <tr key={alert.id}>
                        <td className="fw-semibold">{alert.name}</td>
                        <td className="text-danger fw-bold">{formatQuantity(alert.currentStock, alert.unit)}</td>
                        <td>{formatQuantity(alert.minStockLevel, alert.unit)}</td>
                        <td className="text-danger">-{formatQuantity(alert.deficit, alert.unit)}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary py-0 px-2"
                            style={{ fontSize: '0.75rem' }}
                            onClick={() => navigate('/purchasing/orders')}
                          >
                            Order
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-3 text-muted">
                        All inventory levels are above safety minimums!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Overdue Customer Invoices */}
        <div className="col-12 col-lg-6">
          <div className="card-bms">
            <div className="card-bms-header">
              <h6 className="card-bms-title text-danger">Overdue Invoices Due For Follow-up</h6>
              <button
                type="button"
                className="btn btn-sm btn-link text-danger text-decoration-none p-0"
                onClick={() => navigate('/payments/overdue')}
              >
                Overdue Register →
              </button>
            </div>
            <div className="table-responsive">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Customer</th>
                    <th>Due Date</th>
                    <th>Outstanding</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices
                    .filter((inv) => inv.outstandingAmount > 0 && new Date(inv.dueDate) < new Date())
                    .slice(0, 4)
                    .map((inv) => (
                      <tr key={inv.id} onClick={() => navigate('/payments/overdue')} style={{ cursor: 'pointer' }}>
                        <td className="fw-semibold text-primary">{inv.invoiceNumber}</td>
                        <td>{inv.customerName}</td>
                        <td className="text-danger">{formatDate(inv.dueDate)}</td>
                        <td className="fw-bold text-danger">{formatCurrency(inv.outstandingAmount)}</td>
                        <td>
                          <StatusBadge status="OVERDUE" />
                        </td>
                      </tr>
                    ))}
                  {invoices.filter((inv) => inv.outstandingAmount > 0 && new Date(inv.dueDate) < new Date()).length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-3 text-muted">
                        No overdue customer invoices!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

