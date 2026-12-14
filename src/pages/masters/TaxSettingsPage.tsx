import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { useCompany } from '../../context/CompanyContext';
import { useAuth } from '../../context/AuthContext';
import { Percent, Check, AlertCircle, Info } from 'lucide-react';

export const TaxSettingsPage: React.FC = () => {
  const { settings, updateSettings } = useCompany();
  const { canEdit } = useAuth();

  const [defaultGstPercent, setDefaultGstPercent] = useState(settings.taxDefaultGstPercent || 5);
  const [jobWorkTaxPercent, setJobWorkTaxPercent] = useState(18);
  const [allowNonGstInvoices, setAllowNonGstInvoices] = useState(true);
  const [hsnIceCream, setHsnIceCream] = useState('21050000');
  const [hsnDairyBase, setHsnDairyBase] = useState('04029990');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      taxDefaultGstPercent: Number(defaultGstPercent),
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const cgstSplit = (defaultGstPercent / 2).toFixed(2);
  const sgstSplit = (defaultGstPercent / 2).toFixed(2);

  return (
    <div>
      <PageHeader
        title="Tax and Invoice Settings"
        subtitle="Configure Indian GST tax slabs, CGST/SGST bifurcation, HSN classification, and non-GST compliance"
      />

      <div className="alert alert-warning py-3 small d-flex align-items-start gap-2 mb-4">
        <AlertCircle size={18} className="text-warning flex-shrink-0 mt-1" />
        <div>
          <strong>Client Confirmation Note:</strong> The source notes mention an ice cream GST rate of 5%
          (split into 2.5% CGST + 2.5% SGST). In actual Indian tax law, ice creams manufactured in plants without
          composition are subject to either 5% or 18% depending on parlor vs manufacturer classification. This
          configuration remains fully customizable and must be confirmed by the client's chartered accountant.
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="card-bms">
            <div className="card-bms-header">
              <h5 className="card-bms-title">
                <Percent size={18} className="text-primary" />
                Goods & Services Tax (GST) Configuration
              </h5>
            </div>
            <div className="card-bms-body">
              <form onSubmit={handleSave}>
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Default Finished Ice Cream GST Rate (%)</label>
                    <div className="input-group input-group-sm">
                      <input
                        type="number"
                        step="0.5"
                        className="form-control"
                        value={defaultGstPercent}
                        onChange={(e) => setDefaultGstPercent(Number(e.target.value))}
                        disabled={!canEdit}
                      />
                      <span className="input-group-text">%</span>
                    </div>
                    <span className="text-muted small mt-1 d-block" style={{ fontSize: '0.75rem' }}>
                      Auto split: <strong>{cgstSplit}% CGST</strong> + <strong>{sgstSplit}% SGST</strong> (or{' '}
                      <strong>{defaultGstPercent}% IGST</strong> for inter-state)
                    </span>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Job Work / Labor Processing Tax (%)</label>
                    <div className="input-group input-group-sm">
                      <input
                        type="number"
                        className="form-control"
                        value={jobWorkTaxPercent}
                        onChange={(e) => setJobWorkTaxPercent(Number(e.target.value))}
                        disabled={!canEdit}
                      />
                      <span className="input-group-text">%</span>
                    </div>
                    <span className="text-muted small mt-1 d-block" style={{ fontSize: '0.75rem' }}>
                      Standard service tax rate for Mountain Enterprises & ToolMech job work
                    </span>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Default Ice Cream HSN Code</label>
                    <input
                      type="text"
                      className="form-control form-control-sm font-monospace"
                      value={hsnIceCream}
                      onChange={(e) => setHsnIceCream(e.target.value)}
                      disabled={!canEdit}
                    />
                    <span className="text-muted small" style={{ fontSize: '0.72rem' }}>
                      HSN 2105 00 00: Ice cream and other edible ice
                    </span>
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Bulk Dairy Mix HSN Code</label>
                    <input
                      type="text"
                      className="form-control form-control-sm font-monospace"
                      value={hsnDairyBase}
                      onChange={(e) => setHsnDairyBase(e.target.value)}
                      disabled={!canEdit}
                    />
                    <span className="text-muted small" style={{ fontSize: '0.72rem' }}>
                      HSN 0402 99 90: Other dairy preparations / condensed mixes
                    </span>
                  </div>

                  <div className="col-12 border-top pt-3">
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="allowNonGst"
                        checked={allowNonGstInvoices}
                        onChange={(e) => setAllowNonGstInvoices(e.target.checked)}
                        disabled={!canEdit}
                      />
                      <label className="form-check-label small fw-semibold" htmlFor="allowNonGst">
                        Allow Commercial / Non-GST Invoicing
                      </label>
                    </div>
                    <p className="text-muted small mb-0 mt-1">
                      Enables generating Non-GST invoices for unregistered hospitality venues or consumer delivery
                      agreements.
                    </p>
                  </div>

                  {canEdit && (
                    <div className="col-12 border-top pt-3 d-flex align-items-center gap-2">
                      <button type="submit" className="btn btn-sm btn-primary">
                        Save Tax Settings
                      </button>
                      {isSaved && (
                        <span className="text-success small d-flex align-items-center gap-1">
                          <Check size={14} /> Settings updated successfully
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Tax Slab Summary Card */}
        <div className="col-12 col-lg-4">
          <div className="card-bms">
            <div className="card-bms-header">
              <h6 className="card-bms-title">Active Invoice Tax Slabs</h6>
            </div>
            <div className="card-bms-body p-0">
              <ul className="list-group list-group-flush small">
                <li className="list-group-item d-flex justify-content-between align-items-center py-2 px-3">
                  <span>Ice Cream Tubs & Cups</span>
                  <span className="badge bg-primary">{defaultGstPercent}% (CGST {cgstSplit}% + SGST {sgstSplit}%)</span>
                </li>
                <li className="list-group-item d-flex justify-content-between align-items-center py-2 px-3">
                  <span>Raw Dairy Milk & Fresh Cream</span>
                  <span className="badge bg-success">0% (Nil Rated)</span>
                </li>
                <li className="list-group-item d-flex justify-content-between align-items-center py-2 px-3">
                  <span>Refined Cane Sugar</span>
                  <span className="badge bg-secondary">5% GST</span>
                </li>
                <li className="list-group-item d-flex justify-content-between align-items-center py-2 px-3">
                  <span>Packaging Tubs & Cartons</span>
                  <span className="badge bg-secondary">18% GST</span>
                </li>
                <li className="list-group-item d-flex justify-content-between align-items-center py-2 px-3">
                  <span>Job Work & Processing Charges</span>
                  <span className="badge bg-info">{jobWorkTaxPercent}% GST</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

