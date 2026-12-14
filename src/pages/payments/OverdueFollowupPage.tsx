import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Modal } from '../../components/common/Modal';
import { paymentService } from '../../services/paymentService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { CalendarClock, AlertTriangle, PhoneCall, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface OverdueItem {
  id: string;
  invoiceNumber: string;
  customerName: string;
  invoiceDate: string;
  dueDate: string;
  grandTotal: number;
  outstandingAmount: number;
  daysOverdue: number;
  followupStatus?: string;
  nextFollowupDate?: string;
  followupNotes?: string;
}

export const OverdueFollowupPage: React.FC = () => {
  const { canEdit } = useAuth();
  const [overdueList, setOverdueList] = useState<OverdueItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedItem, setSelectedItem] = useState<OverdueItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [statusVal, setStatusVal] = useState('Call Completed - Payment Promised');
  const [nextDate, setNextDate] = useState(new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]);
  const [notesVal, setNotesVal] = useState('Spoke with accounts manager. Remittance expected by Friday.');

  const loadData = async () => {
    setLoading(true);
    const data = await paymentService.getOverdueInvoices();
    setOverdueList(
      data.map((d) => ({
        ...d,
        followupStatus: 'Call Completed - Payment Promised',
        nextFollowupDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
        followupNotes: 'Spoke with purchase manager. Cheque under signing.',
      }))
    );
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAction = (item: OverdueItem) => {
    setSelectedItem(item);
    setStatusVal(item.followupStatus || 'Follow-up Call Placed');
    setNextDate(item.nextFollowupDate || new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]);
    setNotesVal(item.followupNotes || '');
    setIsModalOpen(true);
  };

  const handleSaveAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setOverdueList((prev) =>
      prev.map((i) =>
        i.id === selectedItem.id
          ? {
              ...i,
              followupStatus: statusVal,
              nextFollowupDate: nextDate,
              followupNotes: notesVal,
            }
          : i
      )
    );
    setIsModalOpen(false);
  };

  const columns: Column<OverdueItem>[] = [
    {
      header: 'Invoice #',
      accessorKey: 'invoiceNumber',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary">{row.invoiceNumber}</span>,
    },
    {
      header: 'Customer Account',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Due Date',
      accessorKey: 'dueDate',
      sortable: true,
      cell: (row) => <span className="text-danger fw-semibold">{formatDate(row.dueDate)}</span>,
    },
    {
      header: 'Days Overdue',
      accessorKey: 'daysOverdue',
      sortable: true,
      align: 'center',
      cell: (row) => (
        <span className="badge bg-danger fs-6 px-2 py-1">
          {row.daysOverdue} Days
        </span>
      ),
    },
    {
      header: 'Outstanding Amount',
      accessorKey: 'outstandingAmount',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold text-danger">{formatCurrency(row.outstandingAmount)}</span>,
    },
    {
      header: 'Follow-up Status',
      accessorKey: 'followupStatus',
      cell: (row) => (
        <div>
          <span className="badge bg-warning-subtle text-warning border border-warning-subtle small">
            {row.followupStatus}
          </span>
          {row.nextFollowupDate && (
            <div className="text-muted small mt-1">Next: {formatDate(row.nextFollowupDate)}</div>
          )}
        </div>
      ),
    },
    {
      header: 'Action',
      align: 'right',
      cell: (row) => (
        <button
          type="button"
          className="btn btn-sm btn-outline-danger p-1 px-2 d-inline-flex align-items-center gap-1"
          style={{ fontSize: '0.75rem' }}
          onClick={() => handleOpenAction(row)}
        >
          <PhoneCall size={12} />
          <span>Log Follow-up</span>
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Overdue Invoices & Collection Follow-Up"
        subtitle="Prioritize delinquent customer accounts, record telephonic promises to pay, and track collection dates"
      />

      <DataTable
        columns={columns}
        data={overdueList}
        title="Overdue Receivables Escalation"
        searchPlaceholder="Search customer or invoice #..."
        searchFilterKeys={['customerName', 'invoiceNumber']}
        exportFilename="overdue_invoices"
      />

      {/* Log Follow-up Modal */}
      {selectedItem && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={`Log Collection Action: ${selectedItem.customerName}`}
          subtitle={`Invoice ${selectedItem.invoiceNumber} (${formatCurrency(selectedItem.outstandingAmount)}) - ${selectedItem.daysOverdue} days overdue`}
          maxWidth="550px"
          footer={
            <>
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setIsModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" form="followup-form" className="btn btn-sm btn-danger">
                Save Follow-Up Status
              </button>
            </>
          }
        >
          <form id="followup-form" onSubmit={handleSaveAction} className="row g-3">
            <div className="col-12">
              <label className="form-label small fw-semibold">Follow-Up Action Result *</label>
              <select
                className="form-select form-select-sm"
                value={statusVal}
                onChange={(e) => setStatusVal(e.target.value)}
              >
                <option value="Call Completed - Payment Promised">Call Completed - Payment Promised</option>
                <option value="Left Voicemail / Email Sent">Left Voicemail / Email Sent</option>
                <option value="Cheque in Transit">Cheque in Transit</option>
                <option value="Dispute Raised - QC Review">Dispute Raised - QC Review</option>
                <option value="Escalated to Senior Management">Escalated to Senior Management</option>
              </select>
            </div>

            <div className="col-12 col-md-6">
              <label className="form-label small fw-semibold">Next Follow-Up Date *</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={nextDate}
                onChange={(e) => setNextDate(e.target.value)}
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label small fw-semibold">Conversation Notes</label>
              <textarea
                className="form-control form-control-sm"
                rows={3}
                value={notesVal}
                onChange={(e) => setNotesVal(e.target.value)}
                placeholder="e.g. Accounts head Ramesh confirmed RTGS will be released by 2:00 PM tomorrow..."
              />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

