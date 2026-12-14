import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { settingsService } from '../../services/settingsService';
import { CompanySettings } from '../../types';
import { Sliders, RotateCcw, Save, CheckCircle2, AlertTriangle } from 'lucide-react';

export const GeneralPreferencesPage: React.FC = () => {
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [saved, setSaved] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  useEffect(() => {
    settingsService.getSettings().then((res) => setSettings(res));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await settingsService.updateSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleResetData = () => {
    settingsService.resetDemo();
    window.location.reload();
  };

  if (!settings) return null;

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="General Preferences & Operating Controls"
        subtitle="System defaults, inventory valuation constraints, negative stock policies, and demo data management"
        breadcrumbs={[
          { label: 'Settings', path: '/settings/company' },
          { label: 'General Preferences' },
        ]}
      />

      {saved && (
        <div className="alert alert-success d-flex align-items-center gap-2 border-0 shadow-sm mb-4">
          <CheckCircle2 size={18} /> System preferences saved successfully!
        </div>
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <form onSubmit={handleSave}>
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                <Sliders size={18} className="text-primary" />
                <h6 className="mb-0 fw-bold">Operational Parameters</h6>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Currency Symbol</label>
                    <input
                      type="text"
                      className="form-control"
                      value={settings.currencySymbol || '₹'}
                      onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Default Mandatory Aging Duration (Hours)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={settings.defaultAgingHours || 12}
                      onChange={(e) => setSettings({ ...settings, defaultAgingHours: Number(e.target.value) })}
                    />
                    <div className="form-text small">Recommended cold aging at 3-4°C is 10 to 12 hours.</div>
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Default GST Rate for Finished Dairy SKUs (%)</label>
                    <select
                      className="form-select"
                      value={settings.taxDefaultGstPercent || 5}
                      onChange={(e) => setSettings({ ...settings, taxDefaultGstPercent: Number(e.target.value) })}
                    >
                      <option value={5}>5% (2.5% CGST + 2.5% SGST) - Ice Cream / Dairy</option>
                      <option value={12}>12% - Specialized Dairy Formulations</option>
                      <option value={18}>18% - Job Work / Machinery Service Charges</option>
                      <option value={0}>0% - Exempt Raw Milk</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <div className="p-3 bg-light rounded border">
                      <div className="form-check form-switch">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="negativeStockSwitch"
                          checked={settings.allowNegativeStockOverride || false}
                          onChange={(e) => setSettings({ ...settings, allowNegativeStockOverride: e.target.checked })}
                        />
                        <label className="form-check-label fw-semibold" htmlFor="negativeStockSwitch">
                          Allow Negative Stock Override in Production / Dispatch
                        </label>
                      </div>
                      <div className="text-muted small mt-1">
                        When enabled, operators can proceed with batch processing or dispatches even if raw material inventory records show insufficient stock (reconciliation will occur post-audit).
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="card-footer bg-white py-3 border-top text-end">
                <button type="submit" className="btn btn-primary d-inline-flex align-items-center gap-2">
                  <Save size={16} /> Save Preferences
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Reset Demo Data Card */}
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm border-0 border-start border-danger border-4">
            <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
              <RotateCcw size={18} className="text-danger" />
              <h6 className="mb-0 fw-bold text-danger">Reset Prototype Data</h6>
            </div>
            <div className="card-body">
              <p className="text-muted small">
                Reset all operational records (Purchase Orders, Batches, Stock Transactions, Sales Orders, Challans, Invoices, and Payments) back to the pristine factory demo dataset.
              </p>
              <div className="alert alert-warning small border-0 p-2 d-flex align-items-start gap-2">
                <AlertTriangle size={16} className="text-warning flex-shrink-0 mt-1" />
                <span>This cleans local storage and refreshes all metrics with original Mountain Enterprises seed data.</span>
              </div>
              <button
                type="button"
                className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 mt-2"
                onClick={() => setIsResetConfirmOpen(true)}
              >
                <RotateCcw size={16} /> Reset All Demo Data
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={handleResetData}
        title="Reset All Application Demo Data?"
        message="This action will restore all masters, inventory counts, production batches, and financial ledgers to initial seed state. Any records you added during testing will be reset."
        confirmVariant="danger"
      />
    </div>
  );
};
export default GeneralPreferencesPage;

