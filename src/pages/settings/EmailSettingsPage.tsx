import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { emailService } from '../../services/emailService';
import { EmailSettings } from '../../types';
import {
  Mail,
  Lock,
  Send,
  Save,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Server,
  HelpCircle,
  Users,
} from 'lucide-react';

export const EmailSettingsPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState<EmailSettings>({
    smtpHost: 'smtp.gmail.com',
    smtpPort: 587,
    smtpUsername: '',
    smtpAppPassword: '',
    encryption: 'TLS',
    fromName: 'Mountain Enterprises - Chillmount',
    fromEmail: '',
    toAddresses: [],
    ccAddresses: [],
  });

  const [toInput, setToInput] = useState('');
  const [ccInput, setCcInput] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await emailService.getEmailSettings();
      setFormData(data);
      setToInput(Array.isArray(data.toAddresses) ? data.toAddresses.join(', ') : '');
      setCcInput(Array.isArray(data.ccAddresses) ? data.ccAddresses.join(', ') : '');
    } catch (err) {
      console.error('Failed to load email settings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    const parsedTo = toInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const parsedCc = ccInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const payload: EmailSettings = {
      ...formData,
      smtpPort: Number(formData.smtpPort) || 587,
      toAddresses: parsedTo,
      ccAddresses: parsedCc,
      fromEmail: formData.fromEmail || formData.smtpUsername,
    };

    try {
      const updated = await emailService.updateEmailSettings(payload);
      setFormData(updated);
      setToInput(Array.isArray(updated.toAddresses) ? updated.toAddresses.join(', ') : '');
      setCcInput(Array.isArray(updated.ccAddresses) ? updated.ccAddresses.join(', ') : '');
      setStatusMessage({ type: 'success', text: 'Gmail SMTP and recipient settings saved successfully!' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err?.message || 'Failed to save email settings.' });
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTesting(true);
    setStatusMessage(null);

    const targetTo = toInput.split(',')[0]?.trim() || formData.smtpUsername;
    try {
      const res = await emailService.sendTestEmail(targetTo);
      setStatusMessage({
        type: 'success',
        text: res.message || `Test email dispatched successfully to ${targetTo}.`,
      });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.message || 'Failed to dispatch test email. Please check your credentials.',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Gmail & Email Configuration"
        subtitle="Manage Gmail SMTP server, App Password credentials, and automated recipient dispatch lists"
        breadcrumbs={[
          { label: 'Settings', path: '/settings/company' },
          { label: 'Gmail Settings' },
        ]}
      />

      {statusMessage && (
        <div
          className={`alert ${
            statusMessage.type === 'success' ? 'alert-success' : 'alert-danger'
          } alert-dismissible fade show d-flex align-items-center gap-2 shadow-sm mb-4`}
          role="alert"
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 size={18} className="text-success flex-shrink-0" />
          ) : (
            <AlertCircle size={18} className="text-danger flex-shrink-0" />
          )}
          <div className="flex-grow-1">{statusMessage.text}</div>
          <button
            type="button"
            className="btn-close"
            onClick={() => setStatusMessage(null)}
            aria-label="Close"
          />
        </div>
      )}

      <div className="row g-4">
        {/* Left Column: Settings Form */}
        <div className="col-12 col-lg-8">
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-white py-3 border-bottom d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <div className="p-2 rounded bg-danger-subtle text-danger">
                  <Mail size={18} />
                </div>
                <div>
                  <h6 className="mb-0 fw-bold">Gmail SMTP Server Settings</h6>
                  <small className="text-muted">Direct dispatch through Google Mail API / SMTP</small>
                </div>
              </div>
            </div>

            <div className="card-body p-4">
              {loading ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSave}>
                  <div className="row g-3 mb-4">
                    {/* SMTP Host */}
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">
                        SMTP Host Server <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light text-muted">
                          <Server size={15} />
                        </span>
                        <input
                          type="text"
                          className="form-control"
                          value={formData.smtpHost}
                          onChange={(e) => setFormData({ ...formData, smtpHost: e.target.value })}
                          placeholder="smtp.gmail.com"
                          required
                        />
                      </div>
                    </div>

                    {/* SMTP Port */}
                    <div className="col-12 col-md-3">
                      <label className="form-label small fw-semibold">
                        Port <span className="text-danger">*</span>
                      </label>
                      <input
                        type="number"
                        className="form-control"
                        value={formData.smtpPort}
                        onChange={(e) => setFormData({ ...formData, smtpPort: Number(e.target.value) })}
                        placeholder="587"
                        required
                      />
                      <small className="text-muted">587 (TLS) or 465 (SSL)</small>
                    </div>

                    {/* Encryption */}
                    <div className="col-12 col-md-3">
                      <label className="form-label small fw-semibold">Encryption</label>
                      <select
                        className="form-select"
                        value={formData.encryption}
                        onChange={(e) => setFormData({ ...formData, encryption: e.target.value as 'TLS' | 'SSL' })}
                      >
                        <option value="TLS">TLS (Recommended)</option>
                        <option value="SSL">SSL</option>
                      </select>
                    </div>

                    {/* Gmail Username / Email */}
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">
                        Gmail Username / Email Address <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light text-muted">@</span>
                        <input
                          type="email"
                          className="form-control"
                          value={formData.smtpUsername}
                          onChange={(e) => setFormData({ ...formData, smtpUsername: e.target.value })}
                          placeholder="e.g. accounts.mountain@gmail.com"
                          required
                        />
                      </div>
                      <small className="text-muted">Your Google Account address used for authentication</small>
                    </div>

                    {/* Gmail App Password */}
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">
                        Gmail App Password (16 Characters) <span className="text-danger">*</span>
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light text-muted">
                          <Lock size={15} />
                        </span>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="form-control font-monospace"
                          value={formData.smtpAppPassword}
                          onChange={(e) => setFormData({ ...formData, smtpAppPassword: e.target.value })}
                          placeholder="xxxx xxxx xxxx xxxx"
                          required
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setShowPassword(!showPassword)}
                          title={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                      <small className="text-muted">16-character Google App Password (not your personal password)</small>
                    </div>

                    {/* Sender Name */}
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Sender Display Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formData.fromName}
                        onChange={(e) => setFormData({ ...formData, fromName: e.target.value })}
                        placeholder="Mountain Enterprises - Chillmount"
                      />
                    </div>

                    {/* Sender Email */}
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">From / Reply-To Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={formData.fromEmail || formData.smtpUsername}
                        onChange={(e) => setFormData({ ...formData, fromEmail: e.target.value })}
                        placeholder="billing@mountainenterprises.com"
                      />
                    </div>
                  </div>

                  <hr className="my-4 text-muted opacity-25" />

                  {/* Recipient Lists */}
                  <div className="mb-4">
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <div className="p-1 rounded bg-primary-subtle text-primary">
                        <Users size={16} />
                      </div>
                      <h6 className="mb-0 fw-bold">Automated Recipient Lists</h6>
                    </div>

                    {/* TO Addresses (Multiple) */}
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        TO Address(es) (Multiple recipients supported)
                      </label>
                      <textarea
                        className="form-control"
                        rows={2}
                        value={toInput}
                        onChange={(e) => setToInput(e.target.value)}
                        placeholder="admin@mountainenterprises.com, billing@mountainenterprises.com, owner@chillmount.in"
                      />
                      <small className="text-muted">
                        Separate multiple emails with commas. Password resets and automated alerts are sent here.
                      </small>
                    </div>

                    {/* CC Addresses (Multiple) */}
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">
                        CC Address(es) (Multiple recipients supported)
                      </label>
                      <textarea
                        className="form-control"
                        rows={2}
                        value={ccInput}
                        onChange={(e) => setCcInput(e.target.value)}
                        placeholder="audit@mountainenterprises.com, manager@mountainenterprises.com"
                      />
                      <small className="text-muted">
                        Separate multiple CC emails with commas. Copies of outgoing transactions will be forwarded.
                      </small>
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pt-3 border-top">
                    <button
                      type="button"
                      className="btn btn-outline-primary d-flex align-items-center gap-2"
                      onClick={handleTestEmail}
                      disabled={testing || saving || !formData.smtpUsername}
                    >
                      {testing ? (
                        <span className="spinner-border spinner-border-sm" role="status" />
                      ) : (
                        <Send size={16} />
                      )}
                      <span>Send Test Email</span>
                    </button>

                    <button
                      type="submit"
                      className="btn btn-primary d-flex align-items-center gap-2 px-4 shadow-sm"
                      disabled={saving || testing}
                    >
                      {saving ? (
                        <span className="spinner-border spinner-border-sm" role="status" />
                      ) : (
                        <Save size={16} />
                      )}
                      <span>Save Email Settings</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Google App Password Setup Instructions */}
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm border-0 mb-4 bg-light">
            <div className="card-header bg-white py-3 border-bottom">
              <div className="d-flex align-items-center gap-2">
                <HelpCircle size={18} className="text-primary" />
                <h6 className="mb-0 fw-bold">How to Create Gmail App Password</h6>
              </div>
            </div>
            <div className="card-body p-3">
              <p className="small text-muted mb-3">
                Google requires a dedicated 16-character App Password for SMTP authentication instead of your regular password.
              </p>

              <ol className="small text-secondary ps-3 mb-3 d-flex flex-column gap-2">
                <li>
                  Go to your <strong>Google Account</strong> (myaccount.google.com).
                </li>
                <li>
                  Click on <strong>Security</strong> on the left menu.
                </li>
                <li>
                  Ensure <strong>2-Step Verification</strong> is turned <strong>ON</strong>.
                </li>
                <li>
                  Under <em>"How you sign in to Google"</em>, select <strong>2-Step Verification</strong> and scroll to <strong>App passwords</strong>.
                </li>
                <li>
                  Enter an app name like <code>Chillmount BMS</code> and click <strong>Create</strong>.
                </li>
                <li>
                  Copy the generated <strong>16-letter code</strong> and paste it into the <em>Gmail App Password</em> field.
                </li>
              </ol>

              <div className="p-2 rounded bg-white border small text-muted">
                <strong>Default Ports:</strong>
                <ul className="mb-0 ps-3 mt-1">
                  <li>Port <code>587</code> with <code>TLS</code> (Standard)</li>
                  <li>Port <code>465</code> with <code>SSL</code> (Secure)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailSettingsPage;
