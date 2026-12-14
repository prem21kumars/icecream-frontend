import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { settingsService } from '../../services/settingsService';
import { CompanySettings } from '../../types';
import { Palette, CheckCircle2, Save, FileText } from 'lucide-react';
import { CHILLMOUNT_LOGO } from '../../constants/assets';

export const InvoiceTemplatesPage: React.FC = () => {
  const [settings, setSettings] = useState<CompanySettings | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState('STANDARD_GST');
  const [terms, setTerms] = useState(
    '1. Goods Once Sold Will Not Be Take Back Or Exchanged.\n2. Expired (or) Complaints Goods Only Will Be Exchanged.\n3. We Abide By The Law Under Chennai Jurisdiction.'
  );
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    settingsService.getSettings().then((res) => {
      setSettings(res);
      if (res.termsAndConditions) setTerms(res.termsAndConditions);
    });
  }, []);

  const handleSave = async () => {
    if (settings) {
      await settingsService.updateSettings({ ...settings, termsAndConditions: terms });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Invoice Templates & Print Customization"
        subtitle="Branding themes, statutory declarations, standard terms and conditions, and PDF layouts"
        breadcrumbs={[
          { label: 'Settings', path: '/settings/company' },
          { label: 'Invoice Templates' },
        ]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSave}>
            <Save size={16} /> Save Template Settings
          </button>
        }
      />

      {saved && (
        <div className="alert alert-success d-flex align-items-center gap-2 border-0 shadow-sm mb-4">
          <CheckCircle2 size={18} /> Invoice layout and terms & conditions updated!
        </div>
      )}

      <div className="row g-4">
        {/* Template Selector */}
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-white py-3 border-bottom">
              <h6 className="mb-0 fw-bold">Select PDF Template Layout</h6>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-12">
                  <div
                    className={`card p-3 border-2 cursor-pointer ${
                      selectedTemplate === 'STANDARD_GST' ? 'border-primary bg-primary-subtle' : 'border-light'
                    }`}
                    onClick={() => setSelectedTemplate('STANDARD_GST')}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h6 className="fw-bold mb-1">Standard Indian GST Tax Invoice</h6>
                        <p className="text-muted small mb-0">
                          Complete with CGST, SGST, HSN / SAC codes, FSSAI logo badge, and bank payment QR instructions.
                        </p>
                      </div>
                      <input
                        type="radio"
                        name="tpl"
                        checked={selectedTemplate === 'STANDARD_GST'}
                        onChange={() => setSelectedTemplate('STANDARD_GST')}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-12">
                  <div
                    className={`card p-3 border-2 cursor-pointer ${
                      selectedTemplate === 'COMMERCIAL_EXPORT' ? 'border-primary bg-primary-subtle' : 'border-light'
                    }`}
                    onClick={() => setSelectedTemplate('COMMERCIAL_EXPORT')}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h6 className="fw-bold mb-1">Commercial Non-GST / Job-Work Invoice</h6>
                        <p className="text-muted small mb-0">
                          Streamlined layout for non-taxable deliveries, sample batches, and conversion service charges.
                        </p>
                      </div>
                      <input
                        type="radio"
                        name="tpl"
                        checked={selectedTemplate === 'COMMERCIAL_EXPORT'}
                        onChange={() => setSelectedTemplate('COMMERCIAL_EXPORT')}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Terms & Conditions Editor */}
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white py-3 border-bottom">
              <h6 className="mb-0 fw-bold">Standard Terms & Conditions</h6>
            </div>
            <div className="card-body">
              <label className="form-label small fw-semibold text-muted">Printed on footer of all generated invoices:</label>
              <textarea
                className="form-control"
                rows={5}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Live Visual Wireframe Preview */}
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white py-3 border-bottom">
              <h6 className="mb-0 fw-bold">Live Layout Preview (A4 Dimensions)</h6>
            </div>
            <div className="card-body p-4 bg-light">
              <div className="bg-white p-4 shadow-sm border rounded" style={{ minHeight: '480px', fontSize: '12px' }}>
                <div className="d-flex justify-content-between border-bottom pb-3 mb-3">
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={settings?.logoUrl || CHILLMOUNT_LOGO}
                      alt="Chillmount"
                      className="rounded-circle border"
                      style={{ width: 48, height: 48, objectFit: 'cover', borderColor: '#d4af37' }}
                    />
                    <div>
                      <h5 className="fw-bold text-primary mb-1">{settings?.companyName || 'Mountain enterprises'}</h5>
                      <div className="text-muted">1/2, Ayyappan Nagar, 2nd Main Road, Thirumullaivoyal, Chennai - 600062</div>
                      <div className="text-muted">GSTIN: {settings?.gstin || '33JXIPS9555Q1Z5'}</div>
                    </div>
                  </div>
                  <div className="text-end">
                    <span className="badge bg-primary text-uppercase px-2 py-1 mb-1">
                      {selectedTemplate === 'STANDARD_GST' ? 'TAX INVOICE' : 'COMMERCIAL BILL'}
                    </span>
                    <div className="fw-bold">ME/INV/26-27/0340</div>
                    <div className="text-muted">Date: 03-Sep-2026</div>
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="border p-2 rounded bg-light">
                      <strong className="text-muted extra-small">BILLED TO:</strong>
                      <div className="fw-bold">Veera Agencies</div>
                      <div className="text-muted">No.5. Surapet main road, Chennai - 600099</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="border p-2 rounded bg-light">
                      <strong className="text-muted extra-small">DISPATCHED TO:</strong>
                      <div className="fw-bold">Veera Agencies</div>
                      <div className="text-muted">Kathirvedu, Kolathur, Chennai</div>
                    </div>
                  </div>
                </div>

                <table className="table table-sm table-bordered mb-3">
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>Description</th>
                      <th className="text-end">Qty</th>
                      <th className="text-end">Rate</th>
                      <th className="text-end">Tax</th>
                      <th className="text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>1</td>
                      <td>Royal Vanilla Tub 1000ml</td>
                      <td className="text-end">100</td>
                      <td className="text-end">₹120.00</td>
                      <td className="text-end">5%</td>
                      <td className="text-end fw-bold">₹12,600.00</td>
                    </tr>
                  </tbody>
                </table>

                <div className="border-top pt-2 mt-4 text-muted extra-small">
                  <strong>Terms & Conditions:</strong>
                  <div style={{ whiteSpace: 'pre-line' }}>{terms}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default InvoiceTemplatesPage;

