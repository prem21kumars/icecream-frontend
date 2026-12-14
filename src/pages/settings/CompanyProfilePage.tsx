import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { settingsService } from '../../services/settingsService';
import { CompanySettings } from '../../types';
import { Building2, Save, CheckCircle2, ShieldCheck, Landmark } from 'lucide-react';
import { CHILLMOUNT_LOGO } from '../../constants/assets';

export const CompanyProfilePage: React.FC = () => {
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    settingsService.getSettings().then((res) => {
      setSettings(res);
      setLoading(false);
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (settings) {
      setSettings({ ...settings, [name]: value });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await settingsService.updateSettings(settings);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  if (loading || !settings) {
    return <div className="p-4 text-center">Loading company profile...</div>;
  }

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Company Profile & Legal Entity"
        subtitle="Business registrations, factory address, FSSAI licensing, and bank disbursement accounts"
        breadcrumbs={[
          { label: 'Settings', path: '/settings/company' },
          { label: 'Company Profile' },
        ]}
      />

      {savedSuccess && (
        <div className="alert alert-success d-flex align-items-center gap-2 border-0 shadow-sm mb-4">
          <CheckCircle2 size={18} /> Company profile updated and saved successfully!
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="row g-4">
          {/* Business Details */}
          <div className="col-12 col-lg-8">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                <Building2 size={18} className="text-primary" />
                <h6 className="mb-0 fw-bold">Enterprise & Statutory Details</h6>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Legal Company Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      name="companyName"
                      value={settings.companyName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Trade / Brand Name</label>
                    <input
                      type="text"
                      className="form-control"
                      name="tradeName"
                      value={settings.tradeName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold">GSTIN *</label>
                    <input
                      type="text"
                      className="form-control font-monospace"
                      name="gstin"
                      value={settings.gstin}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold">Permanent Account No. (PAN) *</label>
                    <input
                      type="text"
                      className="form-control font-monospace"
                      name="pan"
                      value={settings.pan}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold">FSSAI License Number *</label>
                    <input
                      type="text"
                      className="form-control font-monospace"
                      name="fssaiNumber"
                      value={settings.fssaiNumber}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Official Business Email</label>
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      value={settings.email}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Phone / Landline</label>
                    <input
                      type="text"
                      className="form-control"
                      name="phone"
                      value={settings.phone}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Registered Factory Address</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      name="address"
                      value={settings.address}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold">City</label>
                    <input
                      type="text"
                      className="form-control"
                      name="city"
                      value={settings.city}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold">State</label>
                    <input
                      type="text"
                      className="form-control"
                      name="state"
                      value={settings.state}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <label className="form-label small fw-semibold">PIN Code</label>
                    <input
                      type="text"
                      className="form-control"
                      name="pincode"
                      value={settings.pincode}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Banking Coordinates */}
            <div className="card shadow-sm border-0">
              <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                <Landmark size={18} className="text-primary" />
                <h6 className="mb-0 fw-bold">Primary Remittance Bank Details</h6>
              </div>
              <div className="card-body">
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Bank Name</label>
                    <input
                      type="text"
                      className="form-control"
                      name="bankName"
                      value={settings.bankName}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Current Account Number</label>
                    <input
                      type="text"
                      className="form-control font-monospace"
                      name="bankAccountNumber"
                      value={settings.bankAccountNumber}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">RTGS / NEFT / IFSC Code</label>
                    <input
                      type="text"
                      className="form-control font-monospace"
                      name="bankIfsc"
                      value={settings.bankIfsc}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Branch Name</label>
                    <input
                      type="text"
                      className="form-control"
                      name="bankBranch"
                      value={settings.bankBranch}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick info & Save action */}
          <div className="col-12 col-lg-4">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white py-3 border-bottom">
                <h6 className="mb-0 fw-bold">Invoice Header Preview</h6>
              </div>
              <div className="card-body text-center p-4">
                <div className="mb-3">
                  <img
                    src={settings.logoUrl || CHILLMOUNT_LOGO}
                    alt="Chillmount"
                    className="rounded-circle shadow-sm"
                    style={{ width: 84, height: 84, objectFit: 'cover', border: '2.5px solid #d4af37' }}
                  />
                </div>
                <div className="h5 fw-bold text-dark mb-1">{settings.companyName}</div>
                <div className="text-primary fw-semibold small mb-2">{settings.tradeName}</div>
                <p className="text-muted small mb-3">
                  {settings.address}, {settings.city}, {settings.state} - {settings.pincode}
                </p>
                <div className="p-2 bg-light rounded text-start small font-monospace">
                  <div><strong>GSTIN:</strong> {settings.gstin}</div>
                  <div><strong>FSSAI:</strong> {settings.fssaiNumber}</div>
                  <div><strong>PAN:</strong> {settings.pan}</div>
                </div>
              </div>
            </div>

            <div className="card shadow-sm border-0 p-3">
              <button type="submit" className="btn btn-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2">
                <Save size={18} /> Save Company Settings
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
export default CompanyProfilePage;

