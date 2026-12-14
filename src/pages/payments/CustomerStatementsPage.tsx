import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Customer } from '../../types';
import { customerService } from '../../services/customerService';
import { paymentService, CustomerStatementRow } from '../../services/paymentService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { FileBarChart, Printer, Download, Users } from 'lucide-react';
import { exportToCSV } from '../../utils/csvExport';

export const CustomerStatementsPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [statement, setStatement] = useState<CustomerStatementRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customerService.getAll().then((data) => {
      setCustomers(data);
      if (data.length > 0) {
        setSelectedCustomerId(data[0].id);
        loadStatement(data[0].id);
      }
      setLoading(false);
    });
  }, []);

  const loadStatement = async (cid: string) => {
    const res = await paymentService.getCustomerStatement(cid);
    setStatement(Array.isArray(res) ? res : res.rows || []);
  };

  const handleSelectCustomer = (cid: string) => {
    setSelectedCustomerId(cid);
    loadStatement(cid);
  };

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId) || customers[0];

  const totalDebits = statement.reduce((sum, r) => sum + r.debit, 0);
  const totalCredits = statement.reduce((sum, r) => sum + r.credit, 0);
  const closingBalance = totalDebits - totalCredits;

  const handleExportCSV = () => {
    const headers = ['Date', 'Type', 'Reference #', 'Description', 'Debit (₹)', 'Credit (₹)', 'Running Balance (₹)'];
    const rows = statement.map((r) => [
      r.date,
      r.type,
      r.refNumber,
      r.description,
      r.debit,
      r.credit,
      r.runningBalance,
    ]);
    exportToCSV(`${selectedCustomer?.code || 'customer'}_statement`, headers, rows);
  };

  return (
    <div>
      <PageHeader
        title="Customer Account Statements (Ledger)"
        subtitle="Chronological transaction ledger tracking billed invoices, collected payments, and running debit/credit balances"
        actions={
          <div className="d-flex align-items-center gap-2">
            <select
              className="form-select form-select-sm"
              value={selectedCustomerId}
              onChange={(e) => handleSelectCustomer(e.target.value)}
              style={{ minWidth: 260 }}
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>

            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleExportCSV}>
              <Download size={14} className="me-1" />
              CSV
            </button>
            <button type="button" className="btn btn-sm btn-primary" onClick={() => window.print()}>
              <Printer size={14} className="me-1" />
              Print Ledger
            </button>
          </div>
        }
      />

      {selectedCustomer && (
        <div className="card-bms p-4 mb-4 printable-card bg-white">
          {/* Header */}
          <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
            <div>
              <span className="text-muted small text-uppercase fw-semibold">Account Statement For:</span>
              <h4 className="fw-bold text-dark mb-0">{selectedCustomer.name}</h4>
              <p className="text-muted small mb-0">{selectedCustomer.billingAddress || selectedCustomer.address}</p>
              <div className="small text-muted">
                GSTIN: <strong>{selectedCustomer.gstin || 'Unregistered'}</strong> | Terms: {selectedCustomer.paymentTerms}
              </div>
            </div>
            <div className="text-end">
              <span className="badge bg-light text-secondary border small mb-1">LEDGER BALANCE</span>
              <h3 className={`fw-bold mb-0 ${closingBalance > 0 ? 'text-danger' : 'text-success'}`}>
                {formatCurrency(closingBalance)}
              </h3>
              <span className="small text-muted">{closingBalance > 0 ? 'Receivable Balance' : 'Account Settled'}</span>
            </div>
          </div>

          {/* Statement Summary KPI Cards */}
          <div className="row g-3 mb-4 text-center">
            <div className="col-4">
              <div className="p-3 bg-light rounded">
                <span className="text-muted small text-uppercase">Total Billed Invoices</span>
                <h5 className="fw-bold text-dark mb-0 mt-1">{formatCurrency(totalDebits)}</h5>
              </div>
            </div>
            <div className="col-4">
              <div className="p-3 bg-light rounded">
                <span className="text-muted small text-uppercase">Total Payments Received</span>
                <h5 className="fw-bold text-success mb-0 mt-1">{formatCurrency(totalCredits)}</h5>
              </div>
            </div>
            <div className="col-4">
              <div className="p-3 bg-light rounded">
                <span className="text-muted small text-uppercase">Net Outstanding Due</span>
                <h5 className="fw-bold text-danger mb-0 mt-1">{formatCurrency(closingBalance)}</h5>
              </div>
            </div>
          </div>

          {/* Ledger Table */}
          <div className="table-responsive border rounded">
            <table className="bms-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Transaction Type</th>
                  <th>Reference #</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Debit / Billed (₹)</th>
                  <th style={{ textAlign: 'right' }}>Credit / Paid (₹)</th>
                  <th style={{ textAlign: 'right' }}>Running Balance (₹)</th>
                </tr>
              </thead>
              <tbody>
                {statement.map((row, idx) => (
                  <tr key={idx}>
                    <td>{formatDate(row.date)}</td>
                    <td>
                      <span
                        className={`badge ${
                          row.type === 'INVOICE'
                            ? 'bg-primary-subtle text-primary'
                            : row.type === 'PAYMENT'
                            ? 'bg-success-subtle text-success'
                            : 'bg-light text-secondary border'
                        } small`}
                      >
                        {String(row.type || '').replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="font-monospace fw-semibold">{row.refNumber}</td>
                    <td className="small">{row.description}</td>
                    <td className="text-end">
                      {row.debit > 0 ? <span className="fw-bold text-dark">{formatCurrency(row.debit)}</span> : '-'}
                    </td>
                    <td className="text-end">
                      {row.credit > 0 ? <span className="fw-bold text-success">+{formatCurrency(row.credit)}</span> : '-'}
                    </td>
                    <td className="text-end fw-bold">
                      <span className={row.runningBalance > 0 ? 'text-danger' : 'text-success'}>
                        {formatCurrency(row.runningBalance)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

