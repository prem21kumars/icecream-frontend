import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { CustomerPayment } from '../../types';
import { paymentService } from '../../services/paymentService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Modal } from '../../components/common/Modal';
import { FileImage, Paperclip, Eye, Download, Info } from 'lucide-react';

export const PaymentProofPage: React.FC = () => {
  const [payments, setPayments] = useState<CustomerPayment[]>([]);
  const [selectedProof, setSelectedProof] = useState<CustomerPayment | null>(null);

  useEffect(() => {
    paymentService.getPayments().then((data) => {
      setPayments(data.filter((p) => p.attachmentName));
    });
  }, []);

  return (
    <div>
      <PageHeader
        title="Payment Proof Attachments & Bank Slips"
        subtitle="Repository of customer deposit slips, RTGS counterfoils, UPI transaction screenshots, and cheque copies"
      />

      <div className="alert alert-info py-2 small d-flex align-items-center gap-2 mb-4">
        <Info size={16} className="flex-shrink-0" />
        <span>
          <strong>Document Archival:</strong> In this frontend demo, uploaded bank counterfoils and UPI screenshots are
          persisted as client-side simulated documents.
        </span>
      </div>

      <div className="row g-3">
        {payments.map((p) => (
          <div key={p.id} className="col-12 col-md-6 col-lg-4">
            <div className="card-bms h-100">
              <div className="card-bms-header">
                <div className="fw-semibold text-truncate">{p.customerName}</div>
                <span className="badge bg-light text-secondary border small">{p.paymentMethod}</span>
              </div>
              <div className="card-bms-body">
                <div className="p-4 bg-light rounded text-center mb-3 border border-dashed">
                  <FileImage size={40} className="text-primary mb-2 mx-auto" />
                  <div className="small fw-semibold text-truncate">{p.attachmentName}</div>
                  <span className="text-muted small" style={{ fontSize: '0.72rem' }}>
                    Uploaded on {formatDate(p.paymentDate)}
                  </span>
                </div>

                <div className="small mb-2 d-flex justify-content-between">
                  <span className="text-muted">Payment Ref:</span>
                  <strong className="font-monospace text-primary">{p.paymentReference}</strong>
                </div>
                <div className="small mb-2 d-flex justify-content-between">
                  <span className="text-muted">Bank UTR:</span>
                  <span className="font-monospace">{p.bankReference || 'N/A'}</span>
                </div>
                <div className="small mb-3 d-flex justify-content-between">
                  <span className="text-muted">Remitted Amount:</span>
                  <strong className="text-success fs-6">{formatCurrency(p.amount)}</strong>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary w-100 d-flex align-items-center justify-content-center gap-1"
                  onClick={() => setSelectedProof(p)}
                >
                  <Eye size={14} />
                  <span>Inspect Attachment</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedProof && (
        <Modal
          isOpen={Boolean(selectedProof)}
          onClose={() => setSelectedProof(null)}
          title={`Remittance Slip: ${selectedProof.attachmentName}`}
          subtitle={`Customer: ${selectedProof.customerName} | ${formatCurrency(selectedProof.amount)}`}
          maxWidth="550px"
          footer={
            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setSelectedProof(null)}>
              Close
            </button>
          }
        >
          <div className="p-4 border rounded bg-light text-center">
            <div
              className="bg-white border rounded p-4 mx-auto mb-3 shadow-sm"
              style={{ maxWidth: 360, minHeight: 220, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
            >
              <FileImage size={48} className="text-primary mx-auto mb-2" />
              <div className="fw-bold">{selectedProof.attachmentName}</div>
              <div className="text-muted small mt-1">Bank Confirmation Receipt</div>
              <div className="fs-5 fw-bold text-success mt-2">{formatCurrency(selectedProof.amount)}</div>
              <div className="font-monospace small text-muted mt-1">Ref: {selectedProof.bankReference}</div>
            </div>
            <p className="small text-muted mb-0">
              Verified by Accounts Department on {formatDate(selectedProof.paymentDate)}.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
};

