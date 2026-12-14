import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { CustomerPayment, Customer, Invoice, PaymentMethod } from '../../types';
import { paymentService } from '../../services/paymentService';
import { customerService } from '../../services/customerService';
import { invoiceService } from '../../services/invoiceService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Plus, CreditCard, Eye, Trash2, Paperclip, AlertCircle, Info, Split } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export const CustomerPaymentsPage: React.FC = () => {
  const { canEdit } = useAuth();
  const navigate = useNavigate();
  const [payments, setPayments] = useState<CustomerPayment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<CustomerPayment | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (deleteTargetId) {
      await paymentService.deletePayment(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  // New Payment Form state
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState<number>(50000);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('NEFT_RTGS');
  const [bankReference, setBankReference] = useState('HDFCN26102911029');
  const [attachmentName, setAttachmentName] = useState('bank_deposit_slip.pdf');
  const [paymentNotes, setPaymentNotes] = useState('Bank transfer received into HDFC Operating A/c.');
  const [invoiceAllocations, setInvoiceAllocations] = useState<{
    invoiceId: string;
    invoiceNumber: string;
    outstandingAmount: number;
    allocatedAmount: number;
  }[]>([]);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    const [payList, custList, invList] = await Promise.all([
      paymentService.getPayments(),
      customerService.getAll(),
      invoiceService.getInvoices(),
    ]);
    setPayments(payList);
    setCustomers(custList);
    setInvoices(invList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectCustomer = (cid: string) => {
    setSelectedCustomerId(cid);
    const custInvoices = invoices.filter((i) => i.customerId === cid && i.outstandingAmount > 0);
    let remainingToAllocate = amount;

    const autoAlloc = custInvoices.map((inv) => {
      const alloc = Math.min(remainingToAllocate, inv.outstandingAmount);
      remainingToAllocate = Math.max(0, remainingToAllocate - alloc);
      return {
        invoiceId: inv.id,
        invoiceNumber: inv.invoiceNumber,
        outstandingAmount: inv.outstandingAmount,
        allocatedAmount: alloc,
      };
    });

    setInvoiceAllocations(autoAlloc);
  };

  const handleOpenAdd = () => {
    const c = customers[0];
    setSelectedCustomerId(c ? c.id : '');
    setAmount(40000);
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setPaymentMethod('NEFT_RTGS');
    setBankReference(`UTR-${Date.now().toString().slice(-8)}`);
    setAttachmentName('payment_proof_receipt.pdf');
    setPaymentNotes('');
    setErrorMessage(null);

    if (c) {
      const custInvoices = invoices.filter((i) => i.customerId === c.id && i.outstandingAmount > 0);
      let rem = 40000;
      setInvoiceAllocations(
        custInvoices.map((inv) => {
          const alloc = Math.min(rem, inv.outstandingAmount);
          rem = Math.max(0, rem - alloc);
          return {
            invoiceId: inv.id,
            invoiceNumber: inv.invoiceNumber,
            outstandingAmount: inv.outstandingAmount,
            allocatedAmount: alloc,
          };
        })
      );
    }
    setIsFormOpen(true);
  };

  const handleAllocChange = (idx: number, val: number) => {
    const updated = [...invoiceAllocations];
    updated[idx].allocatedAmount = Number(val);
    setInvoiceAllocations(updated);
  };

  const totalAllocated = invoiceAllocations.reduce((sum, a) => sum + (Number(a.allocatedAmount) || 0), 0);

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cust = customers.find((c) => c.id === selectedCustomerId);
    if (!cust) {
      alert('Please select a customer');
      return;
    }

    if (totalAllocated > amount) {
      setErrorMessage(`Total allocated amount (${formatCurrency(totalAllocated)}) cannot exceed payment amount (${formatCurrency(amount)})!`);
      return;
    }

    try {
      await paymentService.recordPayment({
        customerId: cust.id,
        customerName: cust.name,
        paymentDate,
        amount: Number(amount),
        paymentMethod,
        bankReference,
        notes: paymentNotes,
        attachmentName,
        allocations: invoiceAllocations
          .filter((a) => a.allocatedAmount > 0)
          .map((a) => ({
            invoiceId: a.invoiceId,
            invoiceNumber: a.invoiceNumber,
            allocatedAmount: a.allocatedAmount,
          })),
      });

      setIsFormOpen(false);
      loadData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Payment recording failed');
    }
  };

  const columns: Column<CustomerPayment>[] = [
    {
      header: 'Payment Ref',
      accessorKey: 'paymentReference',
      sortable: true,
      width: '130px',
      cell: (row) => <span className="fw-semibold text-primary">{row.paymentReference}</span>,
    },
    {
      header: 'Customer Account',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Payment Date',
      accessorKey: 'paymentDate',
      sortable: true,
      cell: (row) => <span>{formatDate(row.paymentDate)}</span>,
    },
    {
      header: 'Method / Channel',
      accessorKey: 'paymentMethod',
      cell: (row) => (
        <div>
          <span className="badge bg-light text-secondary border small">{String(row.paymentMethod || 'OTHER').replace(/_/g, ' ')}</span>
          {row.bankReference && (
            <div className="text-muted small font-monospace" style={{ fontSize: '0.72rem' }}>
              Ref: {row.bankReference}
            </div>
          )}
        </div>
      ),
    },
    {
      header: 'Amount Paid',
      accessorKey: 'amount',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold text-success">{formatCurrency(row.amount)}</span>,
    },
    {
      header: 'Allocated to Invoices',
      cell: (row) => (
        <div>
          {row.allocations?.map((a, i) => (
            <span key={i} className="badge bg-primary-subtle text-primary border small me-1">
              {a.invoiceNumber}: {formatCurrency(a.allocatedAmount)}
            </span>
          ))}
        </div>
      ),
    },
    {
      header: 'Proof',
      cell: (row) =>
        row.attachmentName ? (
          <span className="badge bg-light text-dark border small d-inline-flex align-items-center gap-1">
            <Paperclip size={12} /> Slip
          </span>
        ) : (
          '-'
        ),
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          <button
            type="button"
            className="btn btn-sm btn-light p-1"
            title="View Receipt"
            onClick={() => {
              setSelectedPayment(row);
              setIsViewOpen(true);
            }}
          >
            <Eye size={15} />
          </button>
          {canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-light text-danger p-1"
              title="Delete Payment"
              onClick={() => setDeleteTargetId(row.id)}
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
        title="Customer Payments & Collections"
        subtitle="Record incoming NEFT, RTGS, UPI, and cheque remittances and reconcile against outstanding customer invoices"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Record Payment Remittance</span>
            </button>
          )
        }
      />

      <div className="alert alert-info py-2 small d-flex align-items-center gap-2 mb-3">
        <Info size={16} className="flex-shrink-0" />
        <span>
          <strong>Simulated Accounting Notice:</strong> This frontend demo simulates customer payment receipts, partial
          allocations, and invoice reconciliations in browser storage. No real monetary transactions or banking APIs are called.
        </span>
      </div>

      <DataTable
        columns={columns}
        data={payments}
        title="Remittance & Collections Register"
        searchPlaceholder="Search payment ref, customer, bank UTR..."
        searchFilterKeys={['paymentReference', 'customerName', 'bankReference']}
        exportFilename="customer_payments_register"
        onRowClick={(row) => {
          setSelectedPayment(row);
          setIsViewOpen(true);
        }}
      />

      {/* Record Payment & Multi-Invoice Allocation Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Record Customer Payment & Allocate to Invoices"
        maxWidth="750px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="pay-form" className="btn btn-sm btn-primary">
              Confirm & Post Payment
            </button>
          </>
        }
      >
        <form id="pay-form" onSubmit={handleSavePayment} className="row g-3">
          {errorMessage && (
            <div className="col-12">
              <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-0">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            </div>
          )}

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Customer Account *</label>
            <select
              className="form-select form-select-sm"
              value={selectedCustomerId}
              onChange={(e) => handleSelectCustomer(e.target.value)}
              required
            >
              <option value="">-- Choose Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Payment Amount Received (₹) *</label>
            <input
              type="number"
              step="0.01"
              className="form-control form-control-sm fs-6 fw-bold text-success"
              value={amount}
              onChange={(e) => {
                const newAmt = Number(e.target.value);
                setAmount(newAmt);
              }}
              required
              min={1}
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Payment Date *</label>
            <input
              type="date"
              className="form-control form-control-sm"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              required
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Payment Method *</label>
            <select
              className="form-select form-select-sm"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
            >
              <option value="NEFT_RTGS">Bank Transfer (NEFT / RTGS)</option>
              <option value="UPI">UPI Digital Payment</option>
              <option value="CHEQUE">Bank Cheque</option>
              <option value="BANK_TRANSFER">Direct IMPS</option>
              <option value="CASH">Cash Collection</option>
            </select>
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Bank UTR / Transaction Ref</label>
            <input
              type="text"
              className="form-control form-control-sm font-monospace"
              value={bankReference}
              onChange={(e) => setBankReference(e.target.value)}
              placeholder="e.g. UTR-4910284"
            />
          </div>

          {/* Invoice Allocation Table */}
          <div className="col-12 border-top pt-3">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <div>
                <h6 className="fw-bold mb-0">Allocate Payment Across Outstanding Invoices</h6>
                <span className="text-muted small">
                  Supports partial payments and split allocations
                </span>
              </div>
              <div className="text-end small">
                <span className="text-muted">Allocated: </span>
                <strong className={totalAllocated > amount ? 'text-danger' : 'text-success'}>
                  {formatCurrency(totalAllocated)} / {formatCurrency(amount)}
                </strong>
              </div>
            </div>

            {invoiceAllocations.length > 0 ? (
              <div className="table-responsive border rounded mb-2">
                <table className="bms-table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Outstanding Balance</th>
                      <th style={{ width: 170 }}>Amount Allocated (₹)</th>
                      <th>Remaining After</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceAllocations.map((alloc, idx) => {
                      const rem = Math.max(0, alloc.outstandingAmount - alloc.allocatedAmount);
                      return (
                        <tr key={idx}>
                          <td className="fw-semibold text-primary">{alloc.invoiceNumber}</td>
                          <td className="text-danger fw-semibold">{formatCurrency(alloc.outstandingAmount)}</td>
                          <td>
                            <input
                              type="number"
                              step="0.01"
                              className="form-control form-control-sm text-success fw-bold"
                              value={alloc.allocatedAmount}
                              onChange={(e) => handleAllocChange(idx, Number(e.target.value))}
                              max={alloc.outstandingAmount}
                            />
                          </td>
                          <td className="fw-semibold">{formatCurrency(rem)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-3 bg-light rounded text-center text-muted small">
                This customer has no unpaid invoices. Unallocated remittance will remain on account.
              </div>
            )}
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Payment Proof Document (Mock)</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text">
                <Paperclip size={14} />
              </span>
              <input
                type="text"
                className="form-control form-control-sm"
                value={attachmentName}
                onChange={(e) => setAttachmentName(e.target.value)}
                placeholder="e.g. hdfc_rtgs_slip.pdf"
              />
            </div>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Internal Notes</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={paymentNotes}
              onChange={(e) => setPaymentNotes(e.target.value)}
              placeholder="e.g. Cleared in bank on 29-Oct"
            />
          </div>
        </form>
      </Modal>

      {/* View Payment Details Modal */}
      {selectedPayment && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Payment Receipt: ${selectedPayment.paymentReference}`}
          subtitle={`Customer: ${selectedPayment.customerName}`}
          maxWidth="600px"
          footer={
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setIsViewOpen(false)}>
              Close
            </button>
          }
        >
          <div className="row g-3 mb-3">
            <div className="col-6">
              <span className="text-muted small">Date:</span>
              <div className="fw-semibold">{formatDate(selectedPayment.paymentDate)}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Amount Received:</span>
              <div className="fs-5 fw-bold text-success">{formatCurrency(selectedPayment.amount)}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Payment Channel:</span>
              <div>{String(selectedPayment.paymentMethod || 'OTHER').replace(/_/g, ' ')}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Bank Reference UTR:</span>
              <div className="font-monospace text-primary">{selectedPayment.bankReference || '-'}</div>
            </div>
            {selectedPayment.attachmentName && (
              <div className="col-12 border-top pt-2">
                <span className="text-muted small">Payment Proof Attachment:</span>
                <div className="badge bg-light text-dark border p-2 mt-1 d-inline-flex align-items-center gap-1">
                  <Paperclip size={14} />
                  <span>{selectedPayment.attachmentName}</span>
                </div>
              </div>
            )}
          </div>

          <h6 className="fw-bold mb-2">Invoice Reconciliations</h6>
          <div className="table-responsive border rounded">
            <table className="bms-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Total Invoice</th>
                  <th>Allocated Amount</th>
                  <th>Remaining Balance</th>
                </tr>
              </thead>
              <tbody>
                {selectedPayment.allocations?.map((a, i) => (
                  <tr key={i}>
                    <td className="fw-semibold text-primary">{a.invoiceNumber}</td>
                    <td>{formatCurrency(a.invoiceTotal)}</td>
                    <td className="text-success fw-bold">+{formatCurrency(a.allocatedAmount)}</td>
                    <td>{formatCurrency(a.remainingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}

      {/* Delete Payment Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Payment Record?"
        message="Are you sure you want to remove this payment record? Any invoices that had payments allocated from this record will have their outstanding balances automatically restored in the database."
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </div>
  );
};

