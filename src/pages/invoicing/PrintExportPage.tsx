import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Invoice } from '../../types';
import { invoiceService } from '../../services/invoiceService';
import { useCompany } from '../../context/CompanyContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { generateInvoicePDF } from '../../utils/pdfGenerator';
import { Printer, Download, FileSpreadsheet, CheckSquare } from 'lucide-react';
import { exportToCSV } from '../../utils/csvExport';

export const PrintExportPage: React.FC = () => {
  const { settings } = useCompany();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    invoiceService.getInvoices().then((list) => {
      setInvoices(list);
      setSelectedIds(list.map((i) => i.id));
      setLoading(false);
    });
  }, []);

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === invoices.length) setSelectedIds([]);
    else setSelectedIds(invoices.map((i) => i.id));
  };

  const handleExportSelectedCSV = () => {
    const selected = invoices.filter((i) => selectedIds.includes(i.id));
    const headers = ['Invoice Number', 'Date', 'Customer', 'Type', 'Subtotal', 'Tax', 'Grand Total', 'Outstanding', 'Status'];
    const rows = selected.map((i) => [
      i.invoiceNumber,
      i.invoiceDate,
      i.customerName,
      i.invoiceType,
      i.subtotal,
      i.taxAmount,
      i.grandTotal,
      i.outstandingAmount,
      i.paymentStatus,
    ]);
    exportToCSV('invoices_bulk_export', headers, rows);
  };

  return (
    <div>
      <PageHeader
        title="Print and Export Hub"
        subtitle="Batch print documents, generate PDFs, and export tax reports for auditing"
        actions={
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
              onClick={handleExportSelectedCSV}
            >
              <FileSpreadsheet size={14} />
              <span>Export {selectedIds.length} Selected to CSV</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary d-flex align-items-center gap-1"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              <span>Print Batch Sheet</span>
            </button>
          </div>
        }
      />

      <div className="card-bms">
        <div className="card-bms-header">
          <div className="d-flex align-items-center gap-2">
            <input
              type="checkbox"
              className="form-check-input"
              checked={selectedIds.length === invoices.length && invoices.length > 0}
              onChange={handleSelectAll}
            />
            <span className="fw-semibold small">Select All ({invoices.length} Invoices)</span>
          </div>
          <span className="text-muted small">{selectedIds.length} invoices selected</span>
        </div>

        <div className="table-responsive">
          <table className="bms-table">
            <thead>
              <tr>
                <th style={{ width: 40 }}></th>
                <th>Invoice #</th>
                <th>Date</th>
                <th>Customer</th>
                <th>Type</th>
                <th style={{ textAlign: 'right' }}>Total Amount</th>
                <th style={{ textAlign: 'right' }}>Outstanding</th>
                <th style={{ textAlign: 'center' }}>PDF</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      checked={selectedIds.includes(inv.id)}
                      onChange={() => handleToggleSelect(inv.id)}
                    />
                  </td>
                  <td className="fw-semibold text-primary">{inv.invoiceNumber}</td>
                  <td>{formatDate(inv.invoiceDate)}</td>
                  <td>{inv.customerName}</td>
                  <td>
                    <span className="badge bg-light text-secondary border small">{inv.invoiceType}</span>
                  </td>
                  <td className="text-end fw-bold">{formatCurrency(inv.grandTotal)}</td>
                  <td className="text-end text-danger">{formatCurrency(inv.outstandingAmount)}</td>
                  <td className="text-center">
                    <button
                      type="button"
                      className="btn btn-sm btn-light p-1"
                      title="Download PDF"
                      onClick={() => generateInvoicePDF(inv, settings)}
                    >
                      <Download size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

