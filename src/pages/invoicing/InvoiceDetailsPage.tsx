import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Invoice } from '../../types';
import { invoiceService } from '../../services/invoiceService';
import { useCompany } from '../../context/CompanyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { generateInvoicePDF } from '../../utils/pdfGenerator';
import { Download, Printer, FileText, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { InvoiceDocumentView } from '../../components/invoice/InvoiceDocumentView';

export const InvoiceDetailsPage: React.FC = () => {
  const { settings } = useCompany();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoiceService.getInvoices().then((list) => {
      setInvoices(list);
      if (list.length > 0) {
        setSelectedId(list[0].id);
      }
      setLoading(false);
    });
  }, []);

  const inv = invoices.find((i) => i.id === selectedId) || invoices[0];

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    if (inv) {
      generateInvoicePDF(inv, settings);
    }
  };

  if (loading) {
    return <div className="p-5 text-center text-muted">Loading invoice details...</div>;
  }

  return (
    <div className="container-fluid py-3">
      {/* Top Controls Bar (Hidden during print) */}
      <div className="no-print">
        <PageHeader
          title="Tax Invoice Document View"
          subtitle="Statutory GST tax bill format, line-item tax breakdown, and print preview"
          breadcrumbs={[
            { label: 'Invoicing', path: '/invoicing/register' },
            { label: 'Invoice Details' },
          ]}
          actions={
            <div className="d-flex align-items-center gap-2 flex-wrap">
              {/* Invoice Selector */}
              <select
                className="form-select form-select-sm"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                style={{ minWidth: 280 }}
                aria-label="Select invoice to view"
              >
                {invoices.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.invoiceNumber} — {i.customerName} ({formatCurrency(i.grandTotal)})
                  </option>
                ))}
              </select>

              {inv && (
                <>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 px-3 shadow-sm"
                    onClick={handleDownloadPDF}
                    title="Download vector PDF copy"
                  >
                    <Download size={15} />
                    <span>Download PDF</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary d-flex align-items-center gap-1 px-3 shadow-sm"
                    onClick={handlePrint}
                    title="Print invoice or save as PDF"
                  >
                    <Printer size={15} />
                    <span>Print Invoice</span>
                  </button>
                </>
              )}
            </div>
          }
        />

        {/* Status Strip & Quick Metadata */}
        {inv && (
          <div className="card shadow-sm border-0 mb-4 bg-white">
            <div className="card-body py-2 px-3 d-flex flex-wrap align-items-center justify-content-between gap-3 text-secondary small">
              <div className="d-flex align-items-center gap-3">
                <div>
                  <span className="text-muted me-1">Invoice:</span>
                  <strong className="text-dark font-monospace fs-6">{inv.invoiceNumber}</strong>
                </div>
                <div className="vr my-1 d-none d-sm-block"></div>
                <div>
                  <span className="text-muted me-1">Customer:</span>
                  <strong className="text-dark">{inv.customerName}</strong>
                </div>
                <div className="vr my-1 d-none d-sm-block"></div>
                <div>
                  <span className="text-muted me-1">Date:</span>
                  <strong>{formatDate(inv.invoiceDate)}</strong>
                </div>
              </div>

              <div className="d-flex align-items-center gap-3">
                <div>
                  <span className="text-muted me-1">Type:</span>
                  <span className="badge bg-primary text-uppercase px-2">{inv.invoiceType} Tax Invoice</span>
                </div>
                <div>
                  <span className="text-muted me-1">Payment:</span>
                  <span
                    className={`badge ${
                      inv.paymentStatus === 'PAID'
                        ? 'bg-success'
                        : inv.paymentStatus === 'PARTIALLY_PAID'
                        ? 'bg-warning text-dark'
                        : 'bg-danger'
                    }`}
                  >
                    {inv.paymentStatus.replace(/_/g, ' ')}
                  </span>
                </div>
                <div>
                  <span className="text-muted me-1">Grand Total:</span>
                  <strong className="text-primary fs-6">{formatCurrency(inv.grandTotal)}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Actual Invoice Document Frame (Visible on screen and on print) */}
      {inv && (
        <div className="d-flex justify-content-center pb-5">
          <InvoiceDocumentView invoice={inv} settings={settings} />
        </div>
      )}
    </div>
  );
};
export default InvoiceDetailsPage;
