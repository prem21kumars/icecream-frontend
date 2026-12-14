import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DuplicateEntryModal } from '../../components/common/DuplicateEntryModal';
import { Customer, GstStatus, PaymentTerms } from '../../types';
import { customerService } from '../../services/customerService';
import { formatCurrency } from '../../utils/formatters';
import { Plus, Edit2, Trash2, Eye, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const CustomersPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [sameTo, setSameTo] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<Customer>>({
    code: '',
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    gstStatus: 'REGISTERED',
    gstin: '',
    billingAddress: '',
    shippingAddress: '',
    creditLimit: 100000,
    paymentTerms: 'NET_30',
    status: 'ACTIVE',
    notes: '',
  });

  const loadCustomers = async () => {
    setLoading(true);
    const data = await customerService.getAll();
    setCustomers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleOpenAdd = () => {
    setFormData({
      code: `CUST-${String(customers.length + 1).padStart(3, '0')}`,
      name: '',
      contactPerson: '',
      phone: '',
      email: '',
      address: '',
      gstStatus: 'REGISTERED',
      gstin: '',
      billingAddress: '',
      shippingAddress: '',
      creditLimit: 100000,
      paymentTerms: 'NET_30',
      status: 'ACTIVE',
      notes: '',
    });
    setSelectedCustomer(null);
    setSameTo(false);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setFormData({ ...customer });
    const isSame = Boolean(
      customer.billingAddress &&
      customer.shippingAddress &&
      customer.billingAddress.trim() === customer.shippingAddress.trim()
    );
    setSameTo(isSame);
    setIsFormOpen(true);
  };

  const handleOpenView = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsViewOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = formData.name?.trim();
    if (!name) {
      alert('Please enter a customer name');
      return;
    }

    // Frontend Duplicate check
    const dup = customers.find(
      (c) =>
        (!selectedCustomer || c.id !== selectedCustomer.id) &&
        (c.name.trim().toLowerCase() === name.toLowerCase() ||
          (formData.code && c.code.toLowerCase() === formData.code.trim().toLowerCase()) ||
          (formData.gstin && c.gstin && c.gstin.trim().toUpperCase() === formData.gstin.trim().toUpperCase()))
    );
    if (dup) {
      setDuplicateError(
        `A customer with name "${name}", code "${formData.code || ''}", or GSTIN "${formData.gstin || ''}" already exists in the system.`
      );
      return;
    }

    try {
      if (selectedCustomer) {
        await customerService.update(selectedCustomer.id, formData);
      } else {
        await customerService.create(formData as Omit<Customer, 'id'>);
      }
      setIsFormOpen(false);
      loadCustomers();
    } catch (err: any) {
      const msg = err.message || 'Error saving customer';
      if (msg.toLowerCase().includes('duplicate entry')) {
        setDuplicateError(msg);
      } else {
        alert(msg);
      }
    }
  };

  const handleDelete = async () => {
    if (deleteTargetId) {
      await customerService.delete(deleteTargetId);
      setDeleteTargetId(null);
      loadCustomers();
    }
  };

  const columns: Column<Customer>[] = [
    {
      header: 'Code',
      accessorKey: 'code',
      sortable: true,
      width: '100px',
      cell: (row) => <span className="fw-semibold text-primary">{row.code}</span>,
    },
    {
      header: 'Customer Name',
      accessorKey: 'name',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.name}</div>
          <div className="text-muted small">{row.contactPerson}</div>
        </div>
      ),
    },
    {
      header: 'Phone / Email',
      cell: (row) => (
        <div>
          <div className="small">{row.phone}</div>
          <div className="text-muted small">{row.email}</div>
        </div>
      ),
    },
    {
      header: 'GST Status / GSTIN',
      cell: (row) => (
        <div>
          <span className="badge bg-light text-secondary border small mb-1">{row.gstStatus}</span>
          {row.gstin && <div className="font-monospace small text-muted">{row.gstin}</div>}
        </div>
      ),
    },
    {
      header: 'Credit Limit',
      accessorKey: 'creditLimit',
      sortable: true,
      align: 'right',
      cell: (row) => <span>{formatCurrency(row.creditLimit)}</span>,
    },
    {
      header: 'Terms',
      accessorKey: 'paymentTerms',
      cell: (row) => <span className="badge bg-secondary-subtle text-secondary small">{row.paymentTerms}</span>,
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
            title="View Details"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenView(row);
            }}
          >
            <Eye size={15} />
          </button>
          {canEdit && (
            <>
              <button
                type="button"
                className="btn btn-sm btn-light p-1"
                title="Edit Customer"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEdit(row);
                }}
              >
                <Edit2 size={15} />
              </button>
              <button
                type="button"
                className="btn btn-sm btn-light text-danger p-1"
                title="Delete Customer"
                onClick={(e) => {
                  e.stopPropagation();
                  setDeleteTargetId(row.id);
                }}
              >
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Customer Master"
        subtitle="Manage customer profiles, billing/shipping addresses, GST configurations, and credit terms"
        actions={
          canEdit && (
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={handleOpenAdd}
            >
              <Plus size={16} />
              <span>Add Customer</span>
            </button>
          )
        }
      />

      <DataTable
        columns={columns}
        data={customers}
        title="All Registered Customers"
        searchPlaceholder="Search by name, code, contact or phone..."
        searchFilterKeys={['name', 'code', 'contactPerson', 'phone', 'email']}
        exportFilename="customers_master"
        onRowClick={handleOpenView}
      />

      {/* Add / Edit Customer Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={selectedCustomer ? `Edit Customer: ${selectedCustomer.name}` : 'Create New Customer'}
        maxWidth="720px"
        footer={
          <>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsFormOpen(false)}>
              Cancel
            </button>
            <button type="submit" form="customer-form" className="btn btn-sm btn-primary">
              {selectedCustomer ? 'Save Changes' : 'Create Customer'}
            </button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSave} className="row g-3">
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Customer Code *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.code || ''}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              required
            />
          </div>
          <div className="col-12 col-md-8">
            <label className="form-label small fw-semibold">Customer / Business Name *</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Mountain Enterprises"
              required
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Contact Person</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.contactPerson || ''}
              onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Phone Number</label>
            <input
              type="text"
              className="form-control form-control-sm"
              value={formData.phone || ''}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Email Address</label>
            <input
              type="email"
              className="form-control form-control-sm"
              value={formData.email || ''}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">GST Status</label>
            <select
              className="form-select form-select-sm"
              value={formData.gstStatus || 'REGISTERED'}
              onChange={(e) => setFormData({ ...formData, gstStatus: e.target.value as GstStatus })}
            >
              <option value="REGISTERED">Registered (Regular)</option>
              <option value="UNREGISTERED">Unregistered / Consumer</option>
              <option value="COMPOSITION">Composition Scheme</option>
            </select>
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">GSTIN</label>
            <input
              type="text"
              className="form-control form-control-sm font-monospace"
              placeholder="e.g. 27AADCB3341H1ZY"
              value={formData.gstin || ''}
              onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
            />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold">Status</label>
            <select
              className="form-select form-select-sm"
              value={formData.status || 'ACTIVE'}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE' })}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Billing Address</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              placeholder="Enter billing address..."
              value={formData.billingAddress || ''}
              onChange={(e) => {
                const val = e.target.value;
                setFormData((prev) => ({
                  ...prev,
                  billingAddress: val,
                  address: val,
                  ...(sameTo ? { shippingAddress: val } : {}),
                }));
              }}
            />
          </div>

          <div className="col-12 col-md-6">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <label className="form-label small fw-semibold mb-0">Shipping Address</label>
              <div className="form-check form-check-inline mb-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="sameToCheckbox"
                  checked={sameTo}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setSameTo(checked);
                    if (checked) {
                      setFormData((prev) => ({
                        ...prev,
                        shippingAddress: prev.billingAddress || '',
                      }));
                    }
                  }}
                />
                <label
                  className="form-check-label small fw-semibold text-primary"
                  htmlFor="sameToCheckbox"
                  style={{ cursor: 'pointer' }}
                >
                  same to
                </label>
              </div>
            </div>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              placeholder="Enter shipping address..."
              value={formData.shippingAddress || ''}
              onChange={(e) => {
                setSameTo(false);
                setFormData({ ...formData, shippingAddress: e.target.value });
              }}
            />
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Credit Limit (₹)</label>
            <input
              type="number"
              className="form-control form-control-sm"
              value={formData.creditLimit ?? 100000}
              onChange={(e) => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
            />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label small fw-semibold">Payment Terms</label>
            <select
              className="form-select form-select-sm"
              value={formData.paymentTerms || 'NET_30'}
              onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value as PaymentTerms })}
            >
              <option value="IMMEDIATE">Immediate / Cash on Delivery</option>
              <option value="NET_15">Net 15 Days</option>
              <option value="NET_30">Net 30 Days</option>
              <option value="NET_45">Net 45 Days</option>
              <option value="ADVANCE">100% Advance Payment</option>
            </select>
          </div>

          <div className="col-12">
            <label className="form-label small fw-semibold">Notes / Special Instructions</label>
            <textarea
              className="form-control form-control-sm"
              rows={2}
              value={formData.notes || ''}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Regular ice cream tub delivery on Monday & Thursday..."
            />
          </div>
        </form>
      </Modal>

      {/* View Customer Details Modal */}
      {selectedCustomer && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Customer: ${selectedCustomer.name}`}
          subtitle={`Code: ${selectedCustomer.code}`}
          maxWidth="600px"
          footer={
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setIsViewOpen(false)}>
              Close
            </button>
          }
        >
          <div className="row g-3">
            <div className="col-6">
              <span className="text-muted small">Contact Person:</span>
              <div className="fw-semibold">{selectedCustomer.contactPerson || '-'}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Status:</span>
              <div>
                <StatusBadge status={selectedCustomer.status} />
              </div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Phone:</span>
              <div>{selectedCustomer.phone || '-'}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Email:</span>
              <div>{selectedCustomer.email || '-'}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">GST Status:</span>
              <div>
                <span className="badge bg-light text-dark border">{selectedCustomer.gstStatus}</span>
              </div>
            </div>
            <div className="col-6">
              <span className="text-muted small">GSTIN:</span>
              <div className="font-monospace fw-semibold">{selectedCustomer.gstin || 'Unregistered'}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Credit Limit:</span>
              <div className="fw-bold">{formatCurrency(selectedCustomer.creditLimit)}</div>
            </div>
            <div className="col-6">
              <span className="text-muted small">Payment Terms:</span>
              <div className="badge bg-secondary-subtle text-secondary">{selectedCustomer.paymentTerms}</div>
            </div>
            <div className="col-12 border-top pt-2">
              <span className="text-muted small">Billing Address:</span>
              <p className="small mb-1">{selectedCustomer.billingAddress || selectedCustomer.address || '-'}</p>
            </div>
            <div className="col-12">
              <span className="text-muted small">Shipping Address:</span>
              <p className="small mb-1">{selectedCustomer.shippingAddress || selectedCustomer.billingAddress || '-'}</p>
            </div>
            {selectedCustomer.notes && (
              <div className="col-12 border-top pt-2">
                <span className="text-muted small">Internal Notes:</span>
                <p className="small fst-italic text-secondary mb-0">{selectedCustomer.notes}</p>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Confirmation Dialog for Delete */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Customer?"
        message="Are you sure you want to remove this customer record? Note that existing sales orders and invoices linked to this customer will be preserved in demo state."
        confirmLabel="Yes, Delete"
        variant="danger"
      />

      {/* Duplicate Entry Modal */}
      <DuplicateEntryModal
        isOpen={!!duplicateError}
        onClose={() => setDuplicateError(null)}
        message={duplicateError}
      />
    </div>
  );
};

