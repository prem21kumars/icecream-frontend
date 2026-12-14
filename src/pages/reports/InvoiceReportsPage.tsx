import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { InvoicePrintModal } from '../../components/invoice/InvoicePrintModal';
import { invoiceService } from '../../services/invoiceService';
import { Invoice, InvoiceItem } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { FileSpreadsheet, Edit3, Trash2, Printer, Plus, CheckCircle2, AlertCircle } from 'lucide-react';
import { exportToCsv } from '../../utils/csvExport';

export const InvoiceReportsPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Print Preview Modal State
  const [printInvoice, setPrintInvoice] = useState<Invoice | null>(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit Modal State ("without status")
  const [editInvoice, setEditInvoice] = useState<Invoice | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editFormData, setEditFormData] = useState<{
    customerName: string;
    customerGstin: string;
    invoiceDate: string;
    dueDate: string;
    orderNumber: string;
    invoiceType: 'GST' | 'NON_GST';
    billingAddress: string;
    shippingAddress: string;
    items: {
      id?: string;
      description: string;
      hsnCode: string;
      quantity: number;
      unit: string;
      rate: number;
      discountPercent: number;
    }[];
    notes: string;
    termsAndConditions: string;
  }>({
    customerName: '',
    customerGstin: '',
    invoiceDate: '',
    dueDate: '',
    orderNumber: '',
    invoiceType: 'GST',
    billingAddress: '',
    shippingAddress: '',
    items: [],
    notes: '',
    termsAndConditions: '',
  });

  const loadInvoices = () => {
    invoiceService.getInvoices().then((res) => {
      setInvoices(res || []);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Action handlers
  const handleOpenPrint = (inv: Invoice) => {
    setPrintInvoice(inv);
    setIsPrintOpen(true);
  };

  const handleOpenDelete = (inv: Invoice) => {
    setDeleteTarget(inv);
    setIsDeleteOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    await invoiceService.deleteInvoice(deleteTarget.id);
    setIsDeleting(false);
    setIsDeleteOpen(false);
    showToast(`Invoice ${deleteTarget.invoiceNumber} was deleted successfully.`);
    setDeleteTarget(null);
    loadInvoices();
  };

  const handleOpenEdit = (inv: Invoice) => {
    setEditInvoice(inv);
    setEditFormData({
      customerName: inv.customerName || '',
      customerGstin: inv.customerGstin || '',
      invoiceDate: inv.invoiceDate || new Date().toISOString().split('T')[0],
      dueDate: inv.dueDate || new Date().toISOString().split('T')[0],
      orderNumber: inv.orderNumber || 'Verbal',
      invoiceType: (inv.invoiceType as any) === 'NON_GST' ? 'NON_GST' : 'GST',
      billingAddress: inv.billingAddress || '',
      shippingAddress: inv.shippingAddress || '',
      items: (inv.items || []).map((it) => ({
        id: it.id,
        description: it.description,
        hsnCode: it.hsnCode || '21050000',
        quantity: it.quantity || 1,
        unit: it.unit || 'Nos',
        rate: it.rate || 0,
        discountPercent: it.discountPercent || 0,
      })),
      notes: inv.notes || 'Thanks For Your Business',
      termsAndConditions: inv.termsAndConditions || '',
    });
    setIsEditOpen(true);
  };

  const handleAddItemRow = () => {
    setEditFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          description: 'Artisanal Ice Cream (4 Ltrs)',
          hsnCode: '21050000',
          quantity: 1,
          unit: 'Nos',
          rate: 295,
          discountPercent: 0,
        },
      ],
    }));
  };

  const handleRemoveItemRow = (idx: number) => {
    if (editFormData.items.length <= 1) return;
    setEditFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const handleItemFieldChange = (idx: number, field: string, val: any) => {
    setEditFormData((prev) => {
      const copy = [...prev.items];
      copy[idx] = { ...copy[idx], [field]: val };
      return { ...prev, items: copy };
    });
  };

  // Real-time calculation inside Edit Modal
  const editSubtotal = editFormData.items.reduce(
    (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.rate) || 0),
    0
  );
  const editTax = editFormData.invoiceType === 'GST' ? editSubtotal * 0.05 : 0;
  const editGrandTotal = editSubtotal + editTax;

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editInvoice) return;

    await invoiceService.updateInvoice(editInvoice.id, {
      customerName: editFormData.customerName,
      customerGstin: editFormData.customerGstin,
      invoiceDate: editFormData.invoiceDate,
      dueDate: editFormData.dueDate,
      orderNumber: editFormData.orderNumber,
      invoiceType: editFormData.invoiceType,
      billingAddress: editFormData.billingAddress,
      shippingAddress: editFormData.shippingAddress,
      notes: editFormData.notes,
      termsAndConditions: editFormData.termsAndConditions,
      items: editFormData.items as any,
    });

    setIsEditOpen(false);
    showToast(`Invoice ${editInvoice.invoiceNumber} updated successfully.`);
    setEditInvoice(null);
    loadInvoices();
  };

  const filtered = invoices.filter((i) => {
    const s = i.paymentStatus || (i as any).status || 'PENDING';
    return statusFilter === 'ALL' || s === statusFilter;
  });

  const totalValue = filtered.reduce((sum, i) => sum + (i.grandTotal || (i as any).totalAmount || 0), 0);
  const totalTaxable = filtered.reduce((sum, i) => sum + (i.taxableAmount || i.subtotal || 0), 0);
  const totalTax = filtered.reduce(
    (sum, i) => sum + (i.taxAmount || (i as any).taxTotal || (i.cgstTotal || 0) + (i.sgstTotal || 0)),
    0
  );
  const totalReceived = filtered.reduce((sum, i) => sum + (i.receivedAmount || (i as any).paidAmount || 0), 0);
  const totalDue = totalValue - totalReceived;

  const handleExport = () => {
    exportToCsv(
      'Invoice_Register_Report',
      filtered.map((i) => {
        const total = i.grandTotal || (i as any).totalAmount || 0;
        const paid = i.receivedAmount || (i as any).paidAmount || 0;
        const status = i.paymentStatus || (i as any).status || 'PENDING';
        return {
          'Invoice Number': i.invoiceNumber,
          Date: i.invoiceDate,
          'Due Date': i.dueDate,
          Customer: i.customerName,
          Type: i.invoiceType || (i as any).type || 'GST',
          'Taxable Amount': i.taxableAmount || i.subtotal || 0,
          CGST: i.cgstTotal || (i as any).cgst || 0,
          SGST: i.sgstTotal || (i as any).sgst || 0,
          'Total Amount': total,
          'Paid Amount': paid,
          'Due Amount': total - paid,
          Status: String(status).replace(/_/g, ' '),
        };
      })
    );
  };

  const columns: Column<Invoice>[] = [
    {
      header: 'Invoice #',
      accessorKey: 'invoiceNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary font-monospace">{row.invoiceNumber}</span>,
    },
    {
      header: 'Customer',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => (
        <div>
          <span className="fw-semibold">{row.customerName}</span>
          {row.customerGstin && (
            <div className="text-muted extra-small font-monospace">{row.customerGstin}</div>
          )}
        </div>
      ),
    },
    {
      header: 'Date',
      accessorKey: 'invoiceDate',
      sortable: true,
      cell: (row) => formatDate(row.invoiceDate),
    },
    {
      header: 'Type',
      sortable: true,
      cell: (row) => {
        const t = row.invoiceType || (row as any).type || 'GST';
        return (
          <span
            className={`badge ${
              t.includes('GST') ? 'bg-primary-subtle text-primary' : 'bg-secondary-subtle text-secondary'
            }`}
          >
            {t === 'GST' ? 'GST (Tax Invoice)' : t === 'NON_GST' ? 'Non-GST' : t}
          </span>
        );
      },
    },
    {
      header: 'Taxable Val',
      sortable: true,
      align: 'right',
      cell: (row) => formatCurrency(row.taxableAmount || row.subtotal || 0),
    },
    {
      header: 'Tax Amount',
      sortable: true,
      align: 'right',
      cell: (row) =>
        formatCurrency(
          row.taxAmount || (row as any).taxTotal || (row.cgstTotal || 0) + (row.sgstTotal || 0)
        ),
    },
    {
      header: 'Total Value',
      sortable: true,
      align: 'right',
      cell: (row) => (
        <span className="fw-bold">{formatCurrency(row.grandTotal || (row as any).totalAmount || 0)}</span>
      ),
    },
    {
      header: 'Status',
      sortable: true,
      cell: (row) => {
        const statusStr = row.paymentStatus || (row as any).status || 'PENDING';
        let badgeClass = 'bg-secondary-subtle text-secondary';
        if (statusStr === 'PAID') badgeClass = 'bg-success-subtle text-success';
        if (statusStr === 'PARTIALLY_PAID') badgeClass = 'bg-info-subtle text-info';
        if (statusStr === 'OVERDUE') badgeClass = 'bg-danger-subtle text-danger';
        if (statusStr === 'PENDING' || statusStr === 'UNPAID') badgeClass = 'bg-warning-subtle text-warning';
        return <span className={`badge ${badgeClass}`}>{String(statusStr).replace(/_/g, ' ')}</span>;
      },
    },
    {
      header: 'Action',
      align: 'center',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-center gap-1">
          {/* Edit Invoice (without status) */}
          <button
            type="button"
            className="btn btn-sm btn-outline-primary p-1 px-2 d-flex align-items-center gap-1"
            title="Edit Invoice Details"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenEdit(row);
            }}
          >
            <Edit3 size={13} />
            <span style={{ fontSize: '0.78rem' }}>Edit</span>
          </button>

          {/* Print Invoice matching exact attachment format */}
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary p-1 px-2 d-flex align-items-center gap-1"
            title="Preview & Print Attachment Format"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenPrint(row);
            }}
          >
            <Printer size={13} />
            <span style={{ fontSize: '0.78rem' }}>Print</span>
          </button>

          {/* Delete Invoice with Confirmation */}
          <button
            type="button"
            className="btn btn-sm btn-outline-danger p-1 px-2 d-flex align-items-center gap-1"
            title="Delete Invoice"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenDelete(row);
            }}
          >
            <Trash2 size={13} />
            <span style={{ fontSize: '0.78rem' }}>Delete</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Sales Invoicing Register & Tax Reports"
        subtitle="Chronological billing audit, taxable valuations, collected GST, and outstanding dues"
        breadcrumbs={[
          { label: 'Reports', path: '/reports/invoices' },
          { label: 'Invoice Reports' },
        ]}
        actions={
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => window.print()}>
              Print Register
            </button>
            <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleExport}>
              <FileSpreadsheet size={16} /> Export CSV
            </button>
          </div>
        }
      />

      {/* Success Alert Toast */}
      {toastMessage && (
        <div className="alert alert-success d-flex align-items-center gap-2 border-0 shadow-sm mb-4">
          <CheckCircle2 size={18} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-primary border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">Total Invoiced Gross</div>
            <div className="h3 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalValue)}</div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-info border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">Net Taxable Revenue</div>
            <div className="h3 fw-bold text-dark mb-0 mt-1">{formatCurrency(totalTaxable)}</div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-success border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">Total Collections</div>
            <div className="h3 fw-bold text-success mb-0 mt-1">{formatCurrency(totalReceived)}</div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card shadow-sm border-0 border-start border-danger border-4 p-3 bg-white">
            <div className="text-muted small fw-medium">Receivables Pending</div>
            <div className="h3 fw-bold text-danger mb-0 mt-1">{formatCurrency(totalDue)}</div>
          </div>
        </div>
      </div>

      {/* Invoice Data Table */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
          <h6 className="mb-0 fw-bold">Invoice Register Audit</h6>
          <div>
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ minWidth: '160px' }}
            >
              <option value="ALL">All Statuses</option>
              <option value="PAID">Paid</option>
              <option value="PARTIALLY_PAID">Partially Paid</option>
              <option value="PENDING">Pending / Unpaid</option>
              <option value="OVERDUE">Overdue</option>
            </select>
          </div>
        </div>
        <div className="card-body p-0">
          <DataTable
            columns={columns}
            data={filtered}
            loading={loading}
            emptyMessage="No invoices found for the current selection."
          />
        </div>
      </div>

      {/* Edit Invoice Modal ("without status") */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title={`Edit Invoice Document: ${editInvoice?.invoiceNumber || ''}`}
        subtitle="Modify billing party, addresses, lines, rates and terms. Settlement status is protected."
        maxWidth="920px"
      >
        {editInvoice && (
          <form onSubmit={handleSaveEdit}>
            {/* Status Protected Banner */}
            <div className="alert alert-info py-2 px-3 d-flex align-items-center justify-content-between mb-3 border-0">
              <div className="d-flex align-items-center gap-2">
                <AlertCircle size={16} className="text-info flex-shrink-0" />
                <span className="small">
                  Current Settlement Status: <strong>{String(editInvoice.paymentStatus || 'UNPAID').replace(/_/g, ' ')}</strong>
                  {editInvoice.receivedAmount > 0 && ` (Paid: ${formatCurrency(editInvoice.receivedAmount)})`}
                </span>
              </div>
              <span className="badge bg-secondary-subtle text-secondary small">
                Status is Read-Only
              </span>
            </div>

            {/* Meta Row 1: Customer Details */}
            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold">Customer / Billed Party *</label>
                <input
                  type="text"
                  className="form-control"
                  value={editFormData.customerName}
                  onChange={(e) => setEditFormData({ ...editFormData, customerName: e.target.value })}
                  required
                />
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold">Customer GSTIN</label>
                <input
                  type="text"
                  className="form-control font-monospace"
                  value={editFormData.customerGstin}
                  onChange={(e) => setEditFormData({ ...editFormData, customerGstin: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-3">
                <label className="form-label small fw-semibold">Invoice Type</label>
                <select
                  className="form-select"
                  value={editFormData.invoiceType}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, invoiceType: e.target.value as 'GST' | 'NON_GST' })
                  }
                >
                  <option value="GST">GST Tax Invoice (5%)</option>
                  <option value="NON_GST">Commercial / Non-GST</option>
                </select>
              </div>
            </div>

            {/* Meta Row 2: Dates and PO */}
            <div className="row g-3 mb-3">
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold">Invoice Date *</label>
                <input
                  type="date"
                  className="form-control"
                  value={editFormData.invoiceDate}
                  onChange={(e) => setEditFormData({ ...editFormData, invoiceDate: e.target.value })}
                  required
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold">Due Date *</label>
                <input
                  type="date"
                  className="form-control"
                  value={editFormData.dueDate}
                  onChange={(e) => setEditFormData({ ...editFormData, dueDate: e.target.value })}
                  required
                />
              </div>
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold">Purchase Order / Verbal Ref</label>
                <input
                  type="text"
                  className="form-control"
                  value={editFormData.orderNumber}
                  onChange={(e) => setEditFormData({ ...editFormData, orderNumber: e.target.value })}
                />
              </div>
            </div>

            {/* Addresses Row */}
            <div className="row g-3 mb-3">
              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold">Bill To Address</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={editFormData.billingAddress}
                  onChange={(e) => setEditFormData({ ...editFormData, billingAddress: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label small fw-semibold">Ship To Address</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={editFormData.shippingAddress}
                  onChange={(e) => setEditFormData({ ...editFormData, shippingAddress: e.target.value })}
                />
              </div>
            </div>

            {/* Line Items Editor */}
            <div className="card shadow-sm border mb-3">
              <div className="card-header bg-light py-2 d-flex justify-content-between align-items-center">
                <span className="small fw-bold">Line Items & Product Rates</span>
                <button
                  type="button"
                  className="btn btn-sm btn-primary py-1 px-2 d-flex align-items-center gap-1"
                  onClick={handleAddItemRow}
                >
                  <Plus size={14} /> Add Item Row
                </button>
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-bordered align-middle mb-0" style={{ fontSize: '12px' }}>
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: '4%' }}>#</th>
                        <th style={{ width: '36%' }}>Description</th>
                        <th style={{ width: '12%' }}>HSN/SAC</th>
                        <th style={{ width: '10%' }}>Qty</th>
                        <th style={{ width: '10%' }}>Unit</th>
                        <th style={{ width: '13%' }}>Rate (₹)</th>
                        <th style={{ width: '11%' }}>Total (₹)</th>
                        <th style={{ width: '4%' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {editFormData.items.map((item, idx) => {
                        const lineTotal = (Number(item.quantity) || 0) * (Number(item.rate) || 0);
                        return (
                          <tr key={idx}>
                            <td className="text-center">{idx + 1}</td>
                            <td>
                              <input
                                type="text"
                                className="form-control form-control-sm"
                                value={item.description}
                                onChange={(e) => handleItemFieldChange(idx, 'description', e.target.value)}
                                required
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="form-control form-control-sm font-monospace text-center"
                                value={item.hsnCode}
                                onChange={(e) => handleItemFieldChange(idx, 'hsnCode', e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="1"
                                className="form-control form-control-sm text-center"
                                value={item.quantity}
                                onChange={(e) => handleItemFieldChange(idx, 'quantity', Number(e.target.value))}
                                required
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                className="form-control form-control-sm text-center"
                                value={item.unit}
                                onChange={(e) => handleItemFieldChange(idx, 'unit', e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                className="form-control form-control-sm text-end"
                                value={item.rate}
                                onChange={(e) => handleItemFieldChange(idx, 'rate', Number(e.target.value))}
                                required
                              />
                            </td>
                            <td className="text-end fw-bold">
                              {lineTotal.toFixed(2)}
                            </td>
                            <td className="text-center">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger p-0 px-1 border-0"
                                onClick={() => handleRemoveItemRow(idx)}
                                title="Remove row"
                                disabled={editFormData.items.length <= 1}
                              >
                                &times;
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Notes & Summary Box */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-7">
                <label className="form-label small fw-semibold">Invoice Notes</label>
                <input
                  type="text"
                  className="form-control form-control-sm mb-2"
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                />
                <label className="form-label small fw-semibold">Terms & Conditions</label>
                <textarea
                  className="form-control form-control-sm"
                  rows={2}
                  value={editFormData.termsAndConditions}
                  onChange={(e) => setEditFormData({ ...editFormData, termsAndConditions: e.target.value })}
                />
              </div>
              <div className="col-12 col-md-5">
                <div className="p-3 bg-light rounded border">
                  <div className="d-flex justify-content-between mb-1 small">
                    <span className="text-muted">Sub Total:</span>
                    <span className="fw-semibold">{formatCurrency(editSubtotal)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-1 small">
                    <span className="text-muted">GST Tax ({editFormData.invoiceType === 'GST' ? '5%' : '0%'}):</span>
                    <span className="fw-semibold">{formatCurrency(editTax)}</span>
                  </div>
                  <div className="d-flex justify-content-between border-top pt-2 mt-2">
                    <span className="fw-bold">Updated Grand Total:</span>
                    <span className="fw-bold fs-6 text-primary">{formatCurrency(editGrandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setIsEditOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary px-4">
                Save Invoice Changes
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Invoice Document"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete invoice ${deleteTarget.invoiceNumber} for ${
                deleteTarget.customerName
              } (${formatCurrency(deleteTarget.grandTotal)})? This will remove the document permanently from the invoice register.`
            : 'Are you sure you want to delete this invoice?'
        }
        confirmLabel="Yes, Delete Invoice"
        variant="danger"
        isConfirming={isDeleting}
      />

      {/* Print Preview Modal Matching Attachment Format */}
      <InvoicePrintModal
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        invoice={printInvoice}
      />
    </div>
  );
};
export default InvoiceReportsPage;
