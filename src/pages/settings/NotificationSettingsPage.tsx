import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { Bell, CheckCircle2, ShieldAlert, Clock, ShoppingCart, Send, Save } from 'lucide-react';

interface NotificationSettingItem {
  id: string;
  category: string;
  title: string;
  description: string;
  inApp: boolean;
  email: boolean;
  threshold?: string;
}

export const NotificationSettingsPage: React.FC = () => {
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState<NotificationSettingItem[]>([
    {
      id: 'low_stock',
      category: 'Inventory',
      title: 'Raw Material Low-Stock Warning',
      description: 'Trigger notification when stock falls below configured minimum reorder level.',
      inApp: true,
      email: true,
      threshold: 'Below Min Stock Level',
    },
    {
      id: 'aging_ready',
      category: 'Production',
      title: 'Aging Tank Completion Alert',
      description: 'Notify production operators when base mix completes the mandatory 10–12 hour cold aging cycle.',
      inApp: true,
      email: false,
      threshold: '10 - 12 Hours Elapsed',
    },
    {
      id: 'vendor_spike',
      category: 'Purchasing',
      title: 'Vendor Rate Fluctuation Alert',
      description: 'Alert procurement managers when vendor quoted unit rates exceed last purchase rate by > 5%.',
      inApp: true,
      email: true,
      threshold: '> 5% Price Increase',
    },
    {
      id: 'dispatch_due',
      category: 'Logistics',
      title: 'Pending Dispatch Schedule Alert',
      description: 'Alert warehouse team for sales orders ready for refrigerated van loading.',
      inApp: true,
      email: false,
      threshold: 'Same Day Dispatch',
    },
    {
      id: 'overdue_receivables',
      category: 'Accounts',
      title: 'Overdue Customer Invoice Follow-up',
      description: 'Alert accounts team when unpaid invoices surpass customer credit payment terms.',
      inApp: true,
      email: true,
      threshold: '15+ Days Past Due',
    },
  ]);

  const handleToggle = (id: string, field: 'inApp' | 'email') => {
    setSettings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: !item[field] } : item))
    );
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Notification Rules & Trigger Settings"
        subtitle="Automated alerts for low inventory thresholds, aging cycles, price fluctuations, and receivables"
        breadcrumbs={[
          { label: 'Settings', path: '/settings/company' },
          { label: 'Notification Settings' },
        ]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSave}>
            <Save size={16} /> Save Notification Preferences
          </button>
        }
      />

      {saved && (
        <div className="alert alert-success d-flex align-items-center gap-2 border-0 shadow-sm mb-4">
          <CheckCircle2 size={18} /> Notification triggers and recipient rules updated successfully!
        </div>
      )}

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom">
          <h6 className="mb-0 fw-bold">System Alert Triggers</h6>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light small">
                <tr>
                  <th>Event & Trigger Description</th>
                  <th>Threshold Condition</th>
                  <th className="text-center" style={{ width: '120px' }}>In-App Bell</th>
                  <th className="text-center" style={{ width: '120px' }}>Email Alert</th>
                </tr>
              </thead>
              <tbody>
                {settings.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="fw-semibold text-dark">{item.title}</div>
                      <div className="text-muted small">{item.description}</div>
                      <span className="badge bg-light text-dark border extra-small mt-1">{item.category}</span>
                    </td>
                    <td>
                      <span className="badge bg-primary-subtle text-primary">{item.threshold}</span>
                    </td>
                    <td className="text-center">
                      <div className="form-check form-switch d-inline-block">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={item.inApp}
                          onChange={() => handleToggle(item.id, 'inApp')}
                        />
                      </div>
                    </td>
                    <td className="text-center">
                      <div className="form-check form-switch d-inline-block">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={item.email}
                          onChange={() => handleToggle(item.id, 'email')}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
export default NotificationSettingsPage;

