import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Customer } from '../../types';
import { customerService } from '../../services/customerService';
import { jobWorkService } from '../../services/jobWorkService';
import { FolderInput, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const MaterialReceiptPage: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [dateReceived, setDateReceived] = useState(new Date().toISOString().split('T')[0]);
  const [customerMaterialName, setCustomerMaterialName] = useState('Frozen Wild Strawberry Pulp Drums (Customer-Supplied)');
  const [quantityReceived, setQuantityReceived] = useState<number>(500);
  const [unit, setUnit] = useState('KG');
  const [materialCondition, setMaterialCondition] = useState('Received frozen in 25kg HDPE drums at -18°C. Seals intact.');
  const [referenceDocument, setReferenceDocument] = useState(`ME-DC-${Math.floor(100 + Math.random() * 900)}`);
  const [serviceChargeRate, setServiceChargeRate] = useState<number>(25);
  const [serviceTaxPercent, setServiceTaxPercent] = useState<number>(18);
  const [receiptNotes, setReceiptNotes] = useState('Requires cold micro-filtration and flash sterilization before packing.');
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdRef, setCreatedRef] = useState('');

  useEffect(() => {
    customerService.getAll().then((data) => {
      setCustomers(data);
      // Preselect Mountain Enterprises or first customer
      const target = data.find((c) => c.name.includes('Mountain') || c.name.includes('ToolMech')) || data[0];
      if (target) setSelectedCustomerId(target.id);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === selectedCustomerId);
    if (!cust) {
      alert('Please select a customer enterprise');
      return;
    }

    const rec = await jobWorkService.createReceipt({
      customerId: cust.id,
      customerName: cust.name,
      dateReceived,
      customerMaterialName,
      quantityReceived,
      unit,
      materialCondition,
      referenceDocument,
      serviceChargeRate,
      serviceTaxPercent,
      notes: receiptNotes,
    });

    setCreatedRef(rec.jobWorkReference);
    setIsSuccess(true);
  };

  return (
    <div>
      <PageHeader
        title="Customer Material Receipt (Job-Work Inward)"
        subtitle="Log intake of customer-owned fruit pulps or engineering components for toll manufacturing / contract processing"
      />

      {isSuccess && (
        <div className="alert alert-success py-3 d-flex align-items-center justify-content-between mb-4">
          <div className="d-flex align-items-center gap-2">
            <CheckCircle2 size={20} className="text-success flex-shrink-0" />
            <span>
              Material Receipt <strong>{createdRef}</strong> successfully logged and assigned to Job-Work holding!
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-success"
            onClick={() => navigate('/job-work/materials')}
          >
            View Job-Work Materials →
          </button>
        </div>
      )}

      <div className="card-bms" style={{ maxWidth: 800 }}>
        <div className="card-bms-header">
          <h6 className="card-bms-title">Customer-Owned Material Inward Voucher</h6>
        </div>
        <div className="card-bms-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold">Customer Enterprise (Client) *</label>
              <select
                className="form-select form-select-sm"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                required
              >
                <option value="">-- Choose Client --</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold">Receipt Date *</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={dateReceived}
                onChange={(e) => setDateReceived(e.target.value)}
                required
              />
            </div>

            <div className="col-12 col-md-8">
              <label className="form-label small fw-semibold">Customer-Supplied Material Description *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={customerMaterialName}
                onChange={(e) => setCustomerMaterialName(e.target.value)}
                placeholder="e.g. Organic Wild Strawberry Pulp (Customer-Owned)"
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Client Delivery Challan Ref *</label>
              <input
                type="text"
                className="form-control form-control-sm font-monospace"
                value={referenceDocument}
                onChange={(e) => setReferenceDocument(e.target.value)}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Quantity Received *</label>
              <input
                type="number"
                className="form-control form-control-sm fw-bold text-primary"
                value={quantityReceived}
                onChange={(e) => setQuantityReceived(Number(e.target.value))}
                required
                min={1}
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Measurement Unit *</label>
              <select
                className="form-select form-select-sm"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                <option value="KG">Kilograms (KG)</option>
                <option value="LTR">Liters (LTR)</option>
                <option value="PCS">Pieces (PCS)</option>
                <option value="BOX">Boxes / Cartons</option>
              </select>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Agreed Service Charge / Unit (₹)</label>
              <input
                type="number"
                step="0.1"
                className="form-control form-control-sm"
                value={serviceChargeRate}
                onChange={(e) => setServiceChargeRate(Number(e.target.value))}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Material Physical Condition & Inspection Findings</label>
              <textarea
                className="form-control form-control-sm"
                rows={2}
                value={materialCondition}
                onChange={(e) => setMaterialCondition(e.target.value)}
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Processing Instructions / Labor Scope</label>
              <textarea
                className="form-control form-control-sm"
                rows={2}
                value={receiptNotes}
                onChange={(e) => setReceiptNotes(e.target.value)}
              />
            </div>

            <div className="col-12 border-top pt-3">
              <button type="submit" className="btn btn-primary d-flex align-items-center gap-2">
                <FolderInput size={16} />
                <span>Log Customer Material Receipt</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

