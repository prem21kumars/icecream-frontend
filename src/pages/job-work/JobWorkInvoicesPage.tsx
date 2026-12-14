import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { CustomerJobWork } from '../../types';
import { jobWorkService } from '../../services/jobWorkService';
import { useCompany } from '../../context/CompanyContext';
import { formatCurrency, formatDate, formatQuantity } from '../../utils/formatters';
import { BadgeDollarSign, CheckCircle2, Printer, Eye, AlertCircle } from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { CHILLMOUNT_LOGO } from '../../constants/assets';

export const JobWorkInvoicesPage: React.FC = () => {
  const { settings } = useCompany();
  const [jobWorks, setJobWorks] = useState<CustomerJobWork[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [ratePerUnit, setRatePerUnit] = useState<number>(25);
  const [taxPercent, setTaxPercent] = useState<number>(18);
  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedInvoicePreview, setSelectedInvoicePreview] = useState<CustomerJobWork | null>(null);

  const loadData = async () => {
    const list = await jobWorkService.getAll();
    setJobWorks(list);
    const eligible = list.find((j) => (j.status === 'PROCESSED' || j.status === 'RETURNED') && !j.jobWorkInvoiceNumber) || list[0];
    if (eligible) {
      setSelectedJobId(eligible.id);
      setRatePerUnit(eligible.serviceChargeRate || 25);
      setTaxPercent(eligible.serviceTaxPercent || 18);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedJob = jobWorks.find((j) => j.id === selectedJobId) || null;

  const handleSelectJob = (id: string) => {
    setSelectedJobId(id);
    const j = jobWorks.find((item) => item.id === id);
    if (j) {
      setRatePerUnit(j.serviceChargeRate || 25);
      setTaxPercent(j.serviceTaxPercent || 18);
    }
  };

  const processedQty = selectedJob
    ? selectedJob.processingHistory.reduce((sum, p) => sum + p.outputQuantity, 0) || selectedJob.quantityReceived
    : 0;

  const taxableVal = processedQty * ratePerUnit;
  const taxAmount = (taxableVal * taxPercent) / 100;
  const totalInvoice = taxableVal + taxAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    const updated = await jobWorkService.generateJobWorkInvoice(selectedJob.id, {
      ratePerUnit,
      taxPercent,
    });

    setIsSuccess(true);
    setSelectedInvoicePreview(updated);
    loadData();
  };

  const unbilledJobs = jobWorks.filter(
    (j) => (j.status === 'PROCESSED' || j.status === 'RETURNED') && !j.jobWorkInvoiceNumber
  );

  return (
    <div>
      <PageHeader
        title="Job-Work Service Invoicing"
        subtitle="Bill toll manufacturing, chilling, filtering, and fabrication service charges to job-work clients"
      />

      <div className="alert alert-warning py-2 small d-flex align-items-center gap-2 mb-3">
        <AlertCircle size={16} className="text-warning flex-shrink-0" />
        <span>
          <strong>Tax Note:</strong> Processing labor and toll charges are billed as services (SAC 9988 - Manufacturing
          services on physical inputs owned by others). Tax fields remain configurable and subject to client accountant approval.
        </span>
      </div>

      {isSuccess && selectedInvoicePreview && (
        <div className="alert alert-success py-3 d-flex align-items-center justify-content-between mb-4">
          <div className="d-flex align-items-center gap-2">
            <CheckCircle2 size={20} className="text-success flex-shrink-0" />
            <span>
              Job-Work Invoice <strong>{selectedInvoicePreview.jobWorkInvoiceNumber}</strong> generated successfully!
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-success"
            onClick={() => setSelectedInvoicePreview(selectedInvoicePreview)}
          >
            Preview Invoice →
          </button>
        </div>
      )}

      <div className="row g-4">
        {/* Create Invoice Form */}
        <div className="col-12 col-lg-5">
          <div className="card-bms">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Generate Service Fee Invoice</h6>
            </div>
            <div className="card-bms-body">
              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-semibold">Select Processed Job-Work Lot *</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedJobId}
                    onChange={(e) => handleSelectJob(e.target.value)}
                    required
                  >
                    {unbilledJobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.jobWorkReference} - {j.customerName} ({j.customerMaterialName})
                      </option>
                    ))}
                    {unbilledJobs.length === 0 && (
                      <option value="">No unbilled completed jobs</option>
                    )}
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Processed Billable Quantity</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-light"
                    value={`${processedQty} ${selectedJob?.unit}`}
                    disabled
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Service Charge Rate / Unit (₹) *</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-control form-control-sm"
                    value={ratePerUnit}
                    onChange={(e) => setRatePerUnit(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Applicable GST Rate (%) *</label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(Number(e.target.value))}
                    required
                  />
                  <span className="text-muted small" style={{ fontSize: '0.7rem' }}>
                    SAC 9988 standard 18% service tax
                  </span>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Tax Amount (₹)</label>
                  <input
                    type="text"
                    className="form-control form-control-sm bg-light"
                    value={formatCurrency(taxAmount)}
                    disabled
                  />
                </div>

                <div className="col-12 p-3 bg-light rounded d-flex justify-content-between align-items-center">
                  <span className="fw-semibold">Total Invoice Amount:</span>
                  <h4 className="fw-bold text-primary mb-0">{formatCurrency(totalInvoice)}</h4>
                </div>

                <div className="col-12">
                  <button
                    type="submit"
                    className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                    disabled={unbilledJobs.length === 0}
                  >
                    <BadgeDollarSign size={16} />
                    <span>Issue Job-Work Tax Invoice</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Existing Job-Work Invoices List */}
        <div className="col-12 col-lg-7">
          <div className="card-bms">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Issued Job-Work Tax Invoices</h6>
            </div>
            <div className="table-responsive">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Client</th>
                    <th>Work Performed</th>
                    <th style={{ textAlign: 'right' }}>Total (₹)</th>
                    <th>Payment</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {jobWorks
                    .filter((j) => j.jobWorkInvoiceNumber)
                    .map((j) => (
                      <tr key={j.id}>
                        <td className="fw-semibold text-primary">{j.jobWorkInvoiceNumber}</td>
                        <td>{j.customerName}</td>
                        <td>{j.processingHistory[0]?.workPerformed || 'Toll Processing'}</td>
                        <td className="text-end fw-bold">{formatCurrency(j.invoiceAmount)}</td>
                        <td>
                          <span className="badge bg-warning-subtle text-warning border small">
                            {j.paymentStatus}
                          </span>
                        </td>
                        <td className="text-center">
                          <button
                            type="button"
                            className="btn btn-sm btn-light p-1"
                            title="Preview Invoice"
                            onClick={() => setSelectedInvoicePreview(j)}
                          >
                            <Eye size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  {jobWorks.filter((j) => j.jobWorkInvoiceNumber).length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-4 text-muted small">
                        No job-work service invoices issued yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Job Work Invoice Modal */}
      {selectedInvoicePreview && (
        <Modal
          isOpen={Boolean(selectedInvoicePreview)}
          onClose={() => setSelectedInvoicePreview(null)}
          title={`Job-Work Tax Invoice: ${selectedInvoicePreview.jobWorkInvoiceNumber}`}
          subtitle={`Client: ${selectedInvoicePreview.customerName}`}
          maxWidth="680px"
          footer={
            <div className="d-flex justify-content-between w-100">
              <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}>
                <Printer size={14} className="me-1" />
                Browser Print Invoice
              </button>
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => setSelectedInvoicePreview(null)}>
                Close
              </button>
            </div>
          }
        >
          <div className="p-4 border rounded bg-white printable-card">
            <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
              <div className="d-flex align-items-center gap-3">
                <img
                  src={settings.logoUrl || CHILLMOUNT_LOGO}
                  alt="Chillmount"
                  className="rounded-circle border"
                  style={{ width: 48, height: 48, objectFit: 'cover', borderColor: '#d4af37' }}
                />
                <div>
                  <h5 className="fw-bold text-dark mb-0">{settings.companyName}</h5>
                  <p className="text-muted small mb-0">{settings.address}, {settings.city}</p>
                  <div className="small text-muted">GSTIN: {settings.gstin} | PAN: {settings.pan}</div>
                </div>
              </div>
              <div className="text-end">
                <span className="badge bg-dark text-white px-3 py-1 mb-1">JOB-WORK TAX INVOICE</span>
                <div className="font-monospace text-primary fw-bold fs-6">{selectedInvoicePreview.jobWorkInvoiceNumber}</div>
              </div>
            </div>

            <div className="row g-3 small mb-4">
              <div className="col-6">
                <div>Client Consignee: <strong>{selectedInvoicePreview.customerName}</strong></div>
                <div>Job-Work Lot Ref: <span className="font-monospace">{selectedInvoicePreview.jobWorkReference}</span></div>
                <div>Client Challan Ref: <span className="font-monospace">{selectedInvoicePreview.referenceDocument}</span></div>
              </div>
              <div className="col-6 text-end">
                <div>Invoice Date: <strong>{formatDate(new Date().toISOString())}</strong></div>
                <div>Service SAC Code: <strong>9988</strong></div>
              </div>
            </div>

            <div className="table-responsive border rounded mb-3">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Service / Labor Description</th>
                    <th>Quantity</th>
                    <th style={{ textAlign: 'right' }}>Service Rate</th>
                    <th style={{ textAlign: 'right' }}>Taxable Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1</td>
                    <td className="fw-semibold">
                      Toll Processing Charges for {selectedInvoicePreview.customerMaterialName}
                      <div className="text-muted small">
                        {selectedInvoicePreview.processingHistory[0]?.workPerformed || 'Sterilization & processing'}
                      </div>
                    </td>
                    <td>{selectedInvoicePreview.returnedQuantity || selectedInvoicePreview.quantityReceived} {selectedInvoicePreview.unit}</td>
                    <td className="text-end">{formatCurrency(selectedInvoicePreview.serviceChargeRate)}</td>
                    <td className="text-end fw-bold">
                      {formatCurrency((selectedInvoicePreview.returnedQuantity || selectedInvoicePreview.quantityReceived) * selectedInvoicePreview.serviceChargeRate)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="row g-3">
              <div className="col-6">
                <div className="p-3 bg-light rounded small">
                  <div>Bank: {settings.bankName}</div>
                  <div>A/C: {settings.bankAccountNumber}</div>
                  <div>IFSC: {settings.bankIfsc}</div>
                </div>
              </div>
              <div className="col-6 text-end small">
                <div className="d-flex justify-content-between py-1 border-bottom">
                  <span className="text-muted">Service Tax ({selectedInvoicePreview.serviceTaxPercent}%):</span>
                  <span>
                    {formatCurrency(
                      ((selectedInvoicePreview.invoiceAmount || 0) * (selectedInvoicePreview.serviceTaxPercent || 18)) /
                        (100 + (selectedInvoicePreview.serviceTaxPercent || 18))
                    )}
                  </span>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom">
                  <span className="fw-bold fs-6">Grand Total:</span>
                  <span className="fw-bold fs-6 text-primary">{formatCurrency(selectedInvoicePreview.invoiceAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

