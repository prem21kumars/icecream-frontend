import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { CustomerJobWork } from '../../types';
import { jobWorkService } from '../../services/jobWorkService';
import { formatQuantity, formatDate } from '../../utils/formatters';
import { Wrench, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ProcessingRecordsPage: React.FC = () => {
  const navigate = useNavigate();
  const [jobWorks, setJobWorks] = useState<CustomerJobWork[]>([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [workPerformed, setWorkPerformed] = useState('Cold Micro-Filtration, De-seeding, and Flash Pasteurization at 78°C');
  const [processingDate, setProcessingDate] = useState(new Date().toISOString().split('T')[0]);
  const [inputQty, setInputQty] = useState(500);
  const [outputQty, setOutputQty] = useState(485);
  const [wastageQty, setWastageQty] = useState(15);
  const [consumedDetails, setConsumedDetails] = useState('Customer supplied pulp + 2kg food citric acid');
  const [operatorNotes, setOperatorNotes] = useState('Brix 11.4 verified. High aroma retention.');
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    jobWorkService.getAll().then((list) => {
      setJobWorks(list);
      const eligible = list.find((j) => j.status === 'RECEIVED' || j.status === 'IN_PROCESSING') || list[0];
      if (eligible) {
        setSelectedJobId(eligible.id);
        setInputQty(eligible.quantityReceived);
        setOutputQty(Math.floor(eligible.quantityReceived * 0.97));
        setWastageQty(Math.ceil(eligible.quantityReceived * 0.03));
      }
    });
  }, []);

  const selectedJob = jobWorks.find((j) => j.id === selectedJobId) || null;

  const handleSelectJob = (id: string) => {
    setSelectedJobId(id);
    const j = jobWorks.find((item) => item.id === id);
    if (j) {
      setInputQty(j.quantityReceived);
      setOutputQty(Math.floor(j.quantityReceived * 0.97));
      setWastageQty(Math.ceil(j.quantityReceived * 0.03));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    await jobWorkService.addProcessingRecord(selectedJob.id, {
      workPerformed,
      processingDate,
      inputQuantity: inputQty,
      outputQuantity: outputQty,
      unit: selectedJob.unit,
      materialConsumedDetails: consumedDetails,
      wastageQuantity: wastageQty,
      operatorNotes,
    });

    setIsSuccess(true);
  };

  return (
    <div>
      <PageHeader
        title="Job-Work Processing & Labor Records"
        subtitle="Record plant processing labor, output yields, natural extraction wastage, and auxiliary additives"
      />

      {isSuccess && (
        <div className="alert alert-success py-3 d-flex align-items-center justify-content-between mb-4">
          <div className="d-flex align-items-center gap-2">
            <CheckCircle2 size={20} className="text-success flex-shrink-0" />
            <span>
              Processing record saved successfully! Processed material is ready for client return delivery.
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-success"
            onClick={() => navigate('/job-work/return-challans')}
          >
            Generate Return Delivery Challan →
          </button>
        </div>
      )}

      <div className="card-bms" style={{ maxWidth: 800 }}>
        <div className="card-bms-header">
          <h6 className="card-bms-title">Record Plant Labor / Processing Activity</h6>
        </div>
        <div className="card-bms-body">
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold">Select Job-Work Inward Lot *</label>
              <select
                className="form-select form-select-sm"
                value={selectedJobId}
                onChange={(e) => handleSelectJob(e.target.value)}
                required
              >
                {jobWorks.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.jobWorkReference} - {j.customerName} ({j.customerMaterialName}) [{j.status}]
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold">Processing Date *</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={processingDate}
                onChange={(e) => setProcessingDate(e.target.value)}
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Work / Labor Performed *</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={workPerformed}
                onChange={(e) => setWorkPerformed(e.target.value)}
                placeholder="e.g. Ultrasonic cleaning, cold de-seeding, pasteurization"
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Raw Input Quantity *</label>
              <input
                type="number"
                className="form-control form-control-sm"
                value={inputQty}
                onChange={(e) => setInputQty(Number(e.target.value))}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Finished Output Quantity *</label>
              <input
                type="number"
                className="form-control form-control-sm fw-bold text-success"
                value={outputQty}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setOutputQty(val);
                  setWastageQty(Math.max(0, inputQty - val));
                }}
                required
              />
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small fw-semibold">Wastage / Variance Loss</label>
              <input
                type="number"
                className="form-control form-control-sm text-danger"
                value={wastageQty}
                onChange={(e) => setWastageQty(Number(e.target.value))}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold">Internal Auxiliary Materials Consumed</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={consumedDetails}
                onChange={(e) => setConsumedDetails(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold">Operator QC Notes</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={operatorNotes}
                onChange={(e) => setOperatorNotes(e.target.value)}
              />
            </div>

            <div className="col-12 border-top pt-3">
              <button type="submit" className="btn btn-primary d-flex align-items-center gap-2">
                <Wrench size={16} />
                <span>Save Labor & Processing Record</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

