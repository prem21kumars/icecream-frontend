import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { CustomerJobWork } from '../../types';
import { jobWorkService } from '../../services/jobWorkService';
import { useCompany } from '../../context/CompanyContext';
import { formatCurrency, formatDate, formatQuantity } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { RotateCcw, Printer, CheckCircle2, Truck, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ReturnChallansPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings } = useCompany();
  const [jobWorks, setJobWorks] = useState<CustomerJobWork[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [returnQty, setReturnQty] = useState(776);
  const [returnDate, setReturnDate] = useState(new Date().toISOString().split('T')[0]);
  const [vehicleNumber, setVehicleNumber] = useState('Reefer Truck MH-14-CW-1920');
  const [driverContact, setDriverContact] = useState('Ramesh Shinde (+91 94220 88991)');
  const [returnNotes, setReturnNotes] = useState('Goods packed in sterilized insulated drums with cold chain log.');

  const [isSuccess, setIsSuccess] = useState(false);
  const [selectedPreview, setSelectedPreview] = useState<CustomerJobWork | null>(null);

  const loadData = async () => {
    const list = await jobWorkService.getAll();
    setJobWorks(list);
    const eligible = list.find((j) => j.status === 'PROCESSED' || j.status === 'PARTIALLY_RETURNED') || list[0];
    if (eligible) {
      setSelectedJobId(eligible.id);
      const processedQty = eligible.processingHistory.reduce((sum, p) => sum + p.outputQuantity, 0) || eligible.quantityReceived;
      setReturnQty(processedQty - (eligible.returnedQuantity || 0));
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
      const processedQty = j.processingHistory.reduce((sum, p) => sum + p.outputQuantity, 0) || j.quantityReceived;
      setReturnQty(Math.max(0, processedQty - (j.returnedQuantity || 0)));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    const updated = await jobWorkService.recordReturnDelivery(selectedJob.id, {
      returnQuantity: returnQty,
      returnDate,
      vehicleNumber,
      notes: returnNotes,
    });

    setIsSuccess(true);
    setSelectedPreview(updated);
    loadData();
  };

  const eligibleJobs = jobWorks.filter((j) => j.status === 'PROCESSED' || j.status === 'PARTIALLY_RETURNED');

  return (
    <div>
      <PageHeader
        title="Job-Work Return Delivery Challans"
        subtitle="Generate official return delivery challans for processed customer-owned materials returned to client warehouses"
      />

      {isSuccess && selectedPreview && (
        <div className="alert alert-success py-3 d-flex align-items-center justify-content-between mb-4">
          <div className="d-flex align-items-center gap-2">
            <CheckCircle2 size={20} className="text-success flex-shrink-0" />
            <span>
              Return Delivery Challan <strong>{selectedPreview.returnChallanNumber}</strong> successfully generated for {selectedPreview.customerName}!
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-success"
            onClick={() => setSelectedPreview(selectedPreview)}
          >
            Preview Printable Challan →
          </button>
        </div>
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="card-bms">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Issue Return Delivery Challan</h6>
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
                    {eligibleJobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.jobWorkReference} - {j.customerName} ({j.customerMaterialName})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Return Dispatch Date *</label>
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Quantity Returned *</label>
                  <input
                    type="number"
                    className="form-control form-control-sm fw-bold text-success"
                    value={returnQty}
                    onChange={(e) => setReturnQty(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Transport / Vehicle Details *</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={vehicleNumber}
                    onChange={(e) => setVehicleNumber(e.target.value)}
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label className="form-label small fw-semibold">Driver Contact Info</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={driverContact}
                    onChange={(e) => setDriverContact(e.target.value)}
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-semibold">Return Dispatch Notes</label>
                  <textarea
                    className="form-control form-control-sm"
                    rows={2}
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                  />
                </div>

                <div className="col-12">
                  <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2">
                    <Truck size={16} />
                    <span>Generate Job-Work Return Challan</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Existing Return Challans List */}
        <div className="col-12 col-lg-6">
          <div className="card-bms">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Issued Job-Work Return Challans</h6>
            </div>
            <div className="table-responsive">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>Challan #</th>
                    <th>Client</th>
                    <th>Material</th>
                    <th style={{ textAlign: 'right' }}>Returned Qty</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {jobWorks
                    .filter((j) => j.returnChallanNumber)
                    .map((j) => (
                      <tr key={j.id}>
                        <td className="fw-semibold text-primary">{j.returnChallanNumber}</td>
                        <td>{j.customerName}</td>
                        <td>{j.customerMaterialName}</td>
                        <td className="text-end fw-bold text-success">{formatQuantity(j.returnedQuantity, j.unit)}</td>
                        <td className="text-center">
                          <button
                            type="button"
                            className="btn btn-sm btn-light p-1"
                            title="Preview Printable Challan"
                            onClick={() => setSelectedPreview(j)}
                          >
                            <Eye size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  {jobWorks.filter((j) => j.returnChallanNumber).length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-muted small">
                        No return challans issued yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Job-Work Return Challan Modal */}
      {selectedPreview && (
        <Modal
          isOpen={Boolean(selectedPreview)}
          onClose={() => setSelectedPreview(null)}
          title={`Job-Work Return Challan: ${selectedPreview.returnChallanNumber}`}
          subtitle={`Client: ${selectedPreview.customerName}`}
          maxWidth="700px"
          footer={
            <div className="d-flex justify-content-between w-100">
              <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}>
                <Printer size={14} className="me-1" />
                Browser Print Challan
              </button>
              <button type="button" className="btn btn-sm btn-secondary" onClick={() => setSelectedPreview(null)}>
                Close
              </button>
            </div>
          }
        >
          <div className="p-4 border rounded bg-white printable-card">
            <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
              <div>
                <h5 className="fw-bold text-dark mb-0">{settings.companyName}</h5>
                <p className="text-muted small mb-0">{settings.address}, {settings.city}</p>
                <div className="small text-muted">GSTIN: {settings.gstin} | FSSAI: {settings.fssaiNumber}</div>
              </div>
              <div className="text-end">
                <span className="badge bg-dark text-white px-3 py-1 mb-1">JOB-WORK RETURN CHALLAN</span>
                <div className="font-monospace text-primary fw-bold fs-6">{selectedPreview.returnChallanNumber}</div>
              </div>
            </div>

            <div className="row g-3 small mb-4">
              <div className="col-6">
                <div>Return To Client: <strong>{selectedPreview.customerName}</strong></div>
                <div>Job-Work Lot Ref: <span className="font-monospace">{selectedPreview.jobWorkReference}</span></div>
                <div>Original Receipt Doc: <span className="font-monospace">{selectedPreview.referenceDocument}</span></div>
              </div>
              <div className="col-6 text-end">
                <div>Return Date: <strong>{formatDate(selectedPreview.returnDate)}</strong></div>
                <div>Condition: Processed & QC Cleared</div>
              </div>
            </div>

            <div className="table-responsive border rounded mb-4">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Processed Customer Material</th>
                    <th>Work Performed</th>
                    <th style={{ textAlign: 'right' }}>Returned Qty</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>1</td>
                    <td className="fw-semibold">{selectedPreview.customerMaterialName}</td>
                    <td>{selectedPreview.processingHistory[0]?.workPerformed || 'Toll Processing & Cold Filtration'}</td>
                    <td className="text-end fw-bold">{formatQuantity(selectedPreview.returnedQuantity, selectedPreview.unit)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="row g-3 pt-3 border-top">
              <div className="col-6">
                <div className="p-3 border rounded small bg-light" style={{ minHeight: 90 }}>
                  <div className="fw-bold mb-1">Client Receipt Acknowledgement:</div>
                  <p className="text-muted mb-3" style={{ fontSize: '0.72rem' }}>
                    Received processed materials in good sanitary condition.
                  </p>
                  <div className="text-muted small">Sign & Company Stamp: ___________________</div>
                </div>
              </div>
              <div className="col-6 text-end d-flex flex-column justify-content-between">
                <div className="small fw-semibold">For {settings.companyName}</div>
                <div className="small text-muted mt-4">Authorized Plant Signatory</div>
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

