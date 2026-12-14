import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { DeliveryChallan } from '../../types';
import { salesService } from '../../services/salesService';
import { useCompany } from '../../context/CompanyContext';
import { formatDate } from '../../utils/formatters';
import { generateChallanPDF } from '../../utils/pdfGenerator';
import { FileCheck2, Eye, Printer, Download, Trash2, Truck } from 'lucide-react';
import { CHILLMOUNT_LOGO } from '../../constants/assets';

export const DeliveryChallansPage: React.FC = () => {
  const { settings } = useCompany();
  const [challans, setChallans] = useState<DeliveryChallan[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedChallan, setSelectedChallan] = useState<DeliveryChallan | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadData = () => {
    setLoading(true);
    salesService.getDeliveryChallans().then((data) => {
      setChallans(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async () => {
    if (deleteTargetId) {
      await salesService.deleteDeliveryChallan(deleteTargetId);
      setDeleteTargetId(null);
      loadData();
    }
  };

  const handleOpenView = (dc: DeliveryChallan) => {
    setSelectedChallan(dc);
    setIsViewOpen(true);
  };

  const handleDownloadPDF = (dc: DeliveryChallan) => {
    generateChallanPDF(dc, settings);
  };

  const columns: Column<DeliveryChallan>[] = [
    {
      header: 'Challan #',
      accessorKey: 'challanNumber',
      sortable: true,
      width: '120px',
      cell: (row) => <span className="fw-semibold text-primary">{row.challanNumber}</span>,
    },
    {
      header: 'Date',
      accessorKey: 'date',
      sortable: true,
      cell: (row) => <span>{formatDate(row.date)}</span>,
    },
    {
      header: 'Customer Consignee',
      accessorKey: 'customerName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.customerName}</span>,
    },
    {
      header: 'Order Ref',
      accessorKey: 'orderNumber',
      sortable: true,
      cell: (row) => <span className="font-monospace text-dark">{row.orderNumber}</span>,
    },
    {
      header: 'Vehicle / Driver',
      cell: (row) => (
        <div>
          <div className="small fw-semibold">{row.vehicleDetails || 'Insulated Reefer'}</div>
          <div className="text-muted small">{row.driverName}</div>
        </div>
      ),
    },
    {
      header: 'Items Dispatched',
      cell: (row) => (
        <span className="small text-secondary">
          {row.items.map((it) => `${it.quantityDispatched} ${it.unit} ${it.flavor}`).join(', ')}
        </span>
      ),
    },
    {
      header: 'Actions',
      align: 'right',
      cell: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          <button
            type="button"
            className="btn btn-sm btn-light p-1"
            title="Preview Challan"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenView(row);
            }}
          >
            <Eye size={15} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-light p-1 text-primary"
            title="Download PDF"
            onClick={(e) => {
              e.stopPropagation();
              handleDownloadPDF(row);
            }}
          >
            <Download size={15} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-light p-1 text-danger"
            title="Delete Challan"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTargetId(row.id);
            }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Delivery Challans & Dispatch Notes"
        subtitle="Generate, view, print, and export official delivery challans for cold-chain transportation"
      />

      <DataTable
        columns={columns}
        data={challans}
        title="Registered Delivery Challans"
        searchPlaceholder="Search challan #, customer, order #..."
        searchFilterKeys={['challanNumber', 'customerName', 'orderNumber', 'vehicleDetails']}
        exportFilename="delivery_challans_register"
        onRowClick={handleOpenView}
      />

      {/* Printable Challan Modal */}
      {selectedChallan && (
        <Modal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          title={`Delivery Challan: ${selectedChallan.challanNumber}`}
          subtitle={`Consignee: ${selectedChallan.customerName}`}
          maxWidth="700px"
          footer={
            <div className="d-flex justify-content-between w-100">
              <button
                type="button"
                className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                onClick={() => handleDownloadPDF(selectedChallan)}
              >
                <Download size={14} />
                <span>Download PDF</span>
              </button>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-primary d-flex align-items-center gap-1"
                  onClick={() => window.print()}
                >
                  <Printer size={14} />
                  <span>Browser Print</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setIsViewOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
          }
        >
          {/* Printable Challan Document Frame */}
          <div className="p-4 border rounded bg-white printable-card">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
              <div className="d-flex align-items-center gap-3">
                <img
                  src={settings.logoUrl || CHILLMOUNT_LOGO}
                  alt="Chillmount"
                  className="rounded-circle border"
                  style={{ width: 50, height: 50, objectFit: 'cover', borderColor: '#d4af37' }}
                />
                <div>
                  <h5 className="fw-bold text-dark mb-0">{settings.companyName}</h5>
                  <p className="text-muted small mb-0">
                    {settings.address}, {settings.city}, {settings.state} - {settings.pincode}
                  </p>
                  <div className="small text-muted">
                    GSTIN: <strong>{settings.gstin}</strong> | FSSAI: {settings.fssaiNumber}
                  </div>
                </div>
              </div>
              <div className="text-end">
                <div className="badge bg-dark text-white fs-6 px-3 py-1 mb-1">DELIVERY CHALLAN</div>
                <div className="small font-monospace text-muted">For Goods Transport</div>
              </div>
            </div>

            {/* Challan Info Meta */}
            <div className="row g-3 small mb-4">
              <div className="col-6">
                <div className="text-muted">Challan Number:</div>
                <div className="fw-bold font-monospace fs-6 text-primary">{selectedChallan.challanNumber}</div>
                <div className="text-muted mt-1">Challan Date:</div>
                <div className="fw-semibold">{formatDate(selectedChallan.date)}</div>
                <div className="text-muted mt-1">Sales Order Ref:</div>
                <div className="fw-semibold font-monospace">{selectedChallan.orderNumber}</div>
              </div>

              <div className="col-6 border-start ps-3">
                <div className="text-muted">Ship To / Consignee:</div>
                <div className="fw-bold text-dark">{selectedChallan.customerName}</div>
                <p className="text-secondary small mb-1">{selectedChallan.deliveryAddress}</p>
                <div className="text-muted mt-1">Vehicle Details:</div>
                <div className="fw-semibold">{selectedChallan.vehicleDetails || 'Insulated Reefer'}</div>
                <div className="text-muted">Driver Name:</div>
                <div>{selectedChallan.driverName || 'Designated Driver'}</div>
              </div>
            </div>

            {/* Dispatched Items Table */}
            <h6 className="fw-bold mb-2">Dispatched Goods Items</h6>
            <div className="table-responsive border rounded mb-4">
              <table className="bms-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product Description</th>
                    <th>Flavor</th>
                    <th>Batch Code</th>
                    <th style={{ textAlign: 'right' }}>Dispatched Qty</th>
                    <th>UOM</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedChallan.items.map((it, idx) => (
                    <tr key={idx}>
                      <td>{idx + 1}</td>
                      <td className="fw-semibold">{it.productName}</td>
                      <td className="text-primary">{it.flavor}</td>
                      <td className="font-monospace small">{it.batchCode}</td>
                      <td className="text-end fw-bold">{it.quantityDispatched}</td>
                      <td>
                        <span className="badge bg-light text-secondary border">{it.unit}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Signatures & Acknowledgement */}
            <div className="row g-3 pt-3 border-top mt-2">
              <div className="col-6">
                <div className="p-3 border rounded small bg-light" style={{ minHeight: 90 }}>
                  <div className="fw-bold mb-1">Receiver's Acknowledgement:</div>
                  <p className="text-muted mb-3" style={{ fontSize: '0.75rem' }}>
                    Received the above ice cream items in frozen condition (-18°C) without damage.
                  </p>
                  <div className="text-muted small">Sign & Stamp: _______________________</div>
                </div>
              </div>

              <div className="col-6 text-end d-flex flex-column justify-content-between">
                <div className="small fw-semibold">For {settings.companyName}</div>
                <div className="small text-muted mt-4">Authorized Dispatch Signatory</div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        onConfirm={handleDelete}
        title="Delete Delivery Challan?"
        message="Are you sure you want to remove this delivery challan? Stock deducted during this dispatch will be automatically restored in finished goods inventory."
        confirmLabel="Yes, Delete"
        variant="danger"
      />
    </div>
  );
};

