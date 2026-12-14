import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { Invoice, SalesOrder, Customer, InvoiceType } from '../../types';
import { invoiceService } from '../../services/invoiceService';
import { salesService } from '../../services/salesService';
import { customerService } from '../../services/customerService';
import { useCompany } from '../../context/CompanyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { generateInvoicePDF } from '../../utils/pdfGenerator';
import { Plus, Eye, Printer, Download, Trash2, Receipt, Send, Filter } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { CHILLMOUNT_LOGO } from '../../constants/assets';

export const InvoiceRegisterPage: React.FC = () => {
  const { canEdit } = useAuth();
  const { settings } = useCompany();
  const navigate = useNavigate();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('ALL');

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (deleteTargetId) {
      await invoiceService.deleteInvoice(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  // Invoice creation form state
  const [sourceOrderId, setSourceOrderId] = useState('');
  const [invoiceType, setInvoiceType] = useState<InvoiceType>('GST');
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]);

  const loadData = async () => {
    setLoading(true);
    const [invList, soList, custList] = await Promise.all([
      invoiceService.getInvoices(),
      salesService.getSalesOrders(),
      customerService.getAll(),
    ]);
    setInvoices(invList);
    setSalesOrders(soList);
    setCustomers(custList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchType = typeFilter === 'ALL' || inv.invoiceType === typeFilter;
      const matchStatus = paymentStatusFilter === 'ALL' || inv.paymentStatus === paymentStatusFilter;
      return matchType && matchStatus;
    });
  }, [invoices, typeFilter, paymentStatusFilter]);

  const handleOpenCreate = () => {
    const eligibleOrder = salesOrders.find((o) => o.status === 'DISPATCHED' || o.status === 'READY_FOR_DISPATCH');
    if (eligibleOrder) {
      setSourceOrderId(eligibleOrder.id);
      const cust = customers.find((c) => c.id === eligibleOrder.customerId);
      setInvoiceType(cust?.gstStatus === 'UNREGISTERED' ? 'NON_GST' : 'GST');
    } else {
      setSourceOrderId('');
      setInvoiceType('GST');
    }
    setDueDate(new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0]);
    setIsCreateOpen(true);
  };

  const handleSaveInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    const order = salesOrders.find((o) => o.id === sourceOrderId);
    if (!order) {
      alert('Please select a source sales order');
      return;
    }

    const cust = customers.find((c) => c.id === order.customerId);

    await invoiceService.createInvoice({
      orderId: order.id,
      orderNumber: order.orderNumber,
      customerId: order.customerId,
      customerName: order.customerName,
      customerGstin: cust?.gstin,
      billingAddress: cust?.billingAddress || order.deliveryAddress,
      shippingAddress: order.deliveryAddress,
      invoiceType,
      dueDate,
      items: order.items.map((it) => ({
        productId: it.productId,
        description: `${it.productName} - ${it.flavor}`,
        flavor: it.flavor,
        quantity: it.quantity,
        unit: it.unit,
        rate: it.unitPrice,
        discountPercent: it.discountPercent,
      })),
    });

    setIsCreateOpen(false);
    loadData();
  };

  const handleDownloadPDF = (inv: Invoice) => {
    generateInvoicePDF(inv, settings);
  };

  const columns: Column<Invoice>[] = [
    {
      header: 'Invoice #',
      accessorKey: 'invoiceNumber',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="fw-semibold text-primary">{row.invoiceNumber}</span>,
    },
    {
      header: 'Invoice Date',
      accessorKey: 'invoiceDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.invoiceDate)}</span>,
    },
    {
      header: 'Customer Enterprise',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.customerName}</div>
          {row.customerGstin && (
            <span className="font-monospace text-muted small" style={{ fontSize: '0.72rem' }}>
              GSTIN: {row.customerGstin}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'invoiceType',
      cell: (row) => (
        <span className={`badge ${row.invoiceType === 'GST' ? 'bg-primary-subtle text-primary' : 'bg-secondary-subtle text-secondary'} small`}>
          {row.invoiceType} Invoice
        </span>
      ),
    },
    {
      header: 'Order Ref',
      accessorKey: 'orderNumber',
      cell: (row) => (row.orderNumber ? <span className="font-monospace small">{row.orderNumber}</span> : '-'),
    },
    {
      header: 'Tax Amount',
      accessorKey: 'taxAmount',
      align: 'right',
      cell: (row) => <span>{formatCurrency(row.taxAmount)}</span>,
    },
    {
      header: 'Grand Total',
      accessorKey: 'grandTotal',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.grandTotal)}</span>,
    },
    {
      header: 'Received',
      accessorKey: 'receivedAmount',
      align: 'right',
      cell: (row) => (
        <span className={row.receivedAmount > 0 ? 'text-success fw-semibold' : 'text-muted'}>
          {formatCurrency(row.receivedAmount)}
        </span>
      ),
    },
    {
      header: 'Outstanding Balance',
      accessorKey: 'outstandingAmount',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className={row.outstandingAmount > 0 ? 'text-danger fw-bold' : 'text-muted'}>
          {formatCurrency(row.outstandingAmount)}
        </span>
      ),
    },
    {
      header: 'Payment Status',
      accessorKey: 'paymentStatus',
      sortable: true,
      cell: (row) => <StatusBadge status={row.paymentStatus} />,
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          <button
            type="button"
            className="btn btn-sm btn-light p-1"
            title="Preview Invoice"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedInvoice(row);
              setIsViewOpen(true);
            }}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-light p-1 text-primary"
            title="Download PDF"
            onClick={(e) => {
              e.stopPropagation();
              handleDownloadPDF(row);
            }}
          >
            <Download size={15} />
          </button>
          {canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-light p-1 text-danger"
              title="Delete Invoice"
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
        title="Commercial & GST Invoice Register"
        subtitle="Manage legally compliant tax invoices, non-GST hospitality billing, printouts, and PDF generation"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenCreate}
            >
              <Plus size={16} />
              <span>Generate Invoice from Order</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={filteredInvoices}
        title="Invoice Register"
        searchPlaceholder="Search invoice #, customer, order #..."
        searchFilterKeys={['invoiceNumber', 'customerName', 'orderNumber', 'customerGstin']}
        exportFilename="invoice_register"
        onRowClick={(row) => {
          setSelectedInvoice(row);
          setIsViewOpen(true);
        }}
        extraFilters={
          <div className="d-flex align-items-center gap-2">
            <select
              className="form-select form-select-sm"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="ALL">All Invoice Types</option>
              <option value="GST">GST Invoices</option>
              <option value="NON_GST">Non-GST Invoices</option>
            </select>

            <select
              className="form-select form-select-sm"
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="ALL">All Payment Statuses</option>
              <option value="PAID">Paid in Full</option>
              <option value="PARTIALLY_PAID">Partially Paid</option>
              <option value="UNPAID">Unpaid</option>
            </select>
          </div>
        }
      />

      {/* Generate Invoice Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Generate Invoice from Sales Order"
        maxWidth="600px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="inv-form" className="btn btn-sm btn-primary">
              Generate & Save Invoice
            </button>
          </>
        }
      >
        <form id="inv-form" onSubmit={handleSaveInvoice} className="row g-3">
          <div className="col-12">
            <label className="form-label small fw-semibold">Select Source Sales Order *</label>
            <select
              className="form-select form-select-sm"
              value={sourceOrderId}
              onChange={(e) => {
                const oid = e.target.value;
                setSourceOrderId(oid);
                const ord = salesOrders.find((o) => o.id === oid);
                const cust = customers.find((c) => c.id === ord?.customerId);
                if (cust?.gstStatus === 'UNREGISTERED') setInvoiceType('NON_GST');
                else setInvoiceType('GST');
              }}
              required
            >
              <option value="">-- Choose Sales Order --</option>
              {salesOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.orderNumber} - {o.customerName} ({formatCurrency(o.grandTotal)}) [{o.status}]
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Invoice Classification *</label>
            <select
              className="form-select form-select-sm"
              value={invoiceType}
              onChange={(e) => setInvoiceType(e.target.value as InvoiceType)}
            >
              <option value="GST">GST Tax Invoice (with CGST/SGST/IGST)</option>
              <option value="NON_GST">Commercial / Non-GST Invoice</option>
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Payment Due Date *</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />
          </div>

          <div className="col-12">
            <div className="p-3 bg-light rounded small">
              <span className="fw-semibold d-block mb-1">Automatic Tax Computation:</span>
              <p className="text-secondary mb-0">
                {invoiceType === 'GST'
                  ? `Standard ${settings.taxDefaultGstPercent || 5}% GST will be computed and split into ${((settings.taxDefaultGstPercent || 5) / 2).toFixed(1)}% CGST and ${((settings.taxDefaultGstPercent || 5) / 2).toFixed(1)}% SGST across line items.`
                  : 'Zero tax applied (Non-GST commercial billing). Customer will be billed at pure item value.'}
              </p>
            </div>
          </div>
        </form>
      </Modal>

      {/* Invoice Detail / Print Preview Modal */}
      {selectedInvoice && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Invoice: ${selectedInvoice.invoiceNumber}`}
          subtitle={`Customer: ${selectedInvoice.customerName} | Status: ${selectedInvoice.paymentStatus}`}
          maxWidth="750px"
          footer={
            <div className="d-flex justify-content-between w-100">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                onClick={() => handleDownloadPDF(selectedInvoice)}
              >
                <Download size={14} />
                <span>Download PDF</span>
              </button>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-primary d-flex align-items-center gap-1"
                  onClick={() => window.print()}
                >
                  <Printer size={14} />
                  <span>Browser Print</span>
                </button>
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => setIsViewOpen(false)}>
                  Close
                </button>
              </div>
            </div>
          }
        >
          {/* Printable Invoice Document */}
          <div className="p-4 border rounded bg-white printable-card">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
              <div className="d-flex align-items-center gap-3">
                <img
                  src={settings.logoUrl || CHILLMOUNT_LOGO}
                  alt="Chillmount"
                  className="rounded-circle border"
                  style={{ width: 52, height: 52, objectFit: 'cover', borderColor: '#d4af37' }}
                />
                <div>
                  <h5 className="fw-bold text-dark mb-0">{settings.companyName}</h5>
                  <p className="text-muted small mb-0">
                    {settings.address}, {settings.city}, {settings.state} - {settings.pincode}
                  </p>
                  <div className="small text-muted">
                    GSTIN: <strong>{settings.gstin}</strong> | FSSAI: {settings.fssaiNumber} | CIN: {settings.cin}
                  </div>
                  <div className="small text-muted">Email: {settings.email} | Phone: {settings.phone}</div>
                </div>
              </div>
              <div className="text-end">
                <div className="badge bg-dark text-white fs-6 px-3 py-1 mb-1">
                  {selectedInvoice.invoiceType === 'GST' ? 'TAX INVOICE' : 'COMMERCIAL INVOICE'}
                </div>
                <div className="small font-monospace text-primary fw-bold fs-6">{selectedInvoice.invoiceNumber}</div>
              </div>
            </div>

            {/* Bill To & Invoice Meta */}
            <div className="row g-3 small mb-4">
              <div className="col-6">
                <div className="text-muted fw-semibold">Billed To (Customer):</div>
                <div className="fw-bold fs-6 text-dark">{selectedInvoice.customerName}</div>
                {selectedInvoice.customerGstin && (
                  <div className="font-monospace text-primary">GSTIN: {selectedInvoice.customerGstin}</div>
                )}
                <p className="text-secondary mb-0">{selectedInvoice.billingAddress}</p>
              </div>

              <div className="col-6 text-end">
                <div>
                  <span className="text-muted">Invoice Date: </span>
                  <span className="fw-semibold">{formatDate(selectedInvoice.invoiceDate)}</span>
                </div>
                <div>
                  <span className="text-muted">Due Date: </span>
                  <span className="fw-semibold text-danger">{formatDate(selectedInvoice.dueDate)}</span>
                </div>
                {selectedInvoice.orderNumber && (
                  <div>
                    <span className="text-muted">Sales Order Ref: </span>
                    <span className="font-monospace">{selectedInvoice.orderNumber}</span>
                  </div>
                )}
                <div>
                  <span className="text-muted">Payment Status: </span>
                  <StatusBadge status={selectedInvoice.paymentStatus} />
                </div>
              </div>
            </div>

            {/* Invoice Line Items */}
            <div className="table-responsive border rounded mb-3">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Item Description</th>
                    <th>HSN</th>
                    <th style={{ textAlign: 'right' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Rate (₹)</th>
                    <th style={{ textAlign: 'right' }}>Taxable (₹)</th>
                    {selectedInvoice.invoiceType === 'GST' && (
                      <th style={{ textAlign: 'right' }}>Tax (CGST+SGST)</th>
                    )}
                    <th style={{ textAlign: 'right' }}>Total (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedInvoice.items.map((it, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td className="fw-semibold">{it.description}</td>
                      <td className="font-monospace small">{it.hsnCode}</td>
                      <td className="text-end">{it.quantity} {it.unit}</td>
                      <td className="text-end">{formatCurrency(it.rate)}</td>
                      <td className="text-end">{formatCurrency(it.taxableValue)}</td>
                      {selectedInvoice.invoiceType === 'GST' && (
                        <td className="text-end small">
                          {formatCurrency(it.cgstAmount + it.sgstAmount)}
                        </td>
                      )}
                      <td className="text-end fw-bold">{formatCurrency(it.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Breakdown & Bank Details */}
            <div className="row g-3 pt-2">
              <div className="col-6">
                <div className="p-3 bg-light rounded small">
                  <div className="fw-bold mb-1">Bank Remittance Details:</div>
                  <div>Bank: <strong>{settings.bankName}</strong></div>
                  <div>Account No: <strong>{settings.bankAccountNumber}</strong></div>
                  <div>IFSC: <strong>{settings.bankIfsc}</strong></div>
                  <div>Branch: {settings.bankBranch}</div>
                </div>
              </div>

              <div className="col-6 text-end small">
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="text-muted">Taxable Value:</span>
                  <span className="fw-semibold">{formatCurrency(selectedInvoice.taxableAmount)}</span>
                </div>
                {selectedInvoice.invoiceType === 'GST' && (
                  <>
                    <div className="d-flex justify-content-between py-1 border-bottom">
                      <span className="text-muted">CGST Total:</span>
                      <span>{formatCurrency(selectedInvoice.cgstTotal)}</span>
                    </div>
                    <div className="d-flex justify-content-between py-1 border-bottom">
                      <span className="text-muted">SGST Total:</span>
                      <span>{formatCurrency(selectedInvoice.sgstTotal)}</span>
                    </div>
                  </>
                )}
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="fw-bold fs-6">Invoice Total:</span>
                  <span className="fw-bold fs-6 text-primary">{formatCurrency(selectedInvoice.grandTotal)}</span>
                </div>
                <div className="d-flex justify-content-between py-1">
                  <span className="text-success">Amount Received:</span>
                  <span className="text-success fw-bold">{formatCurrency(selectedInvoice.receivedAmount)}</span>
                </div>
                <div className="d-flex justify-content-between py-1">
                  <span className="text-danger fw-bold">Balance Outstanding:</span>
                  <span className="text-danger fw-bold">{formatCurrency(selectedInvoice.outstandingAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Invoice?"
        message="Are you sure you want to permanently delete this invoice? The invoice and all associated line items will be removed from the database."
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </div>
  );
};

