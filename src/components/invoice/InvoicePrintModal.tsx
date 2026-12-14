import React from 'react';
import { Invoice } from '../../types';
import { useCompany } from '../../context/CompanyContext';
import { formatCurrency } from '../../utils/formatters';
import { generateInvoicePDF } from '../../utils/pdfGenerator';
import { Printer, Download, X } from 'lucide-react';
import { InvoiceDocumentView } from './InvoiceDocumentView';

interface InvoicePrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
}

export const InvoicePrintModal: React.FC<InvoicePrintModalProps> = ({
  isOpen,
  onClose,
  invoice,
}) => {
  const { settings } = useCompany();

  if (!isOpen || !invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    generateInvoicePDF(invoice, settings);
  };

  return (
    <div className="invoice-print-modal-backdrop" onClick={onClose}>
      <div className="invoice-print-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Top Control Bar (Hidden on print) */}
        <div className="invoice-print-toolbar no-print d-flex justify-content-between align-items-center p-3 border-bottom bg-white rounded-top">
          <div>
            <h5 className="mb-0 fw-bold text-dark">Invoice Print Preview</h5>
            <div className="text-muted small">
              {invoice.invoiceNumber} • {invoice.customerName} • {formatCurrency(invoice.grandTotal)}
            </div>
          </div>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-primary d-flex align-items-center gap-1 btn-sm px-3"
              onClick={handleDownloadPDF}
            >
              <Download size={15} />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              className="btn btn-primary d-flex align-items-center gap-1 btn-sm px-4"
              onClick={handlePrint}
            >
              <Printer size={15} />
              <span>Print Invoice</span>
            </button>
            <button
              type="button"
              className="btn btn-light btn-sm p-1 rounded-circle border ms-2"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Printable Sheet Viewport */}
        <div className="invoice-print-body p-4 bg-light overflow-auto" style={{ maxHeight: 'calc(90vh - 75px)' }}>
          <InvoiceDocumentView invoice={invoice} settings={settings} />
        </div>
      </div>
    </div>
  );
};
export default InvoicePrintModal;
