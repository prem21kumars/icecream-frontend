import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { settingsService, DocumentNumberingRecord } from '../../services/settingsService';
import { Save, CheckCircle2 } from 'lucide-react';

export const DocumentNumberingPage: React.FC = () => {
  const [patterns, setPatterns] = useState<DocumentNumberingRecord[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    settingsService.getDocumentNumbering().then((list) => {
      if (Array.isArray(list)) {
        setPatterns(list);
      }
    });
  }, []);

  const handlePrefixChange = (id: string, newPrefix: string) => {
    setPatterns((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const year = p.useYear ? `-${new Date().getFullYear()}-` : '-';
          const next = String(p.currentSeq + 1).padStart(p.digits, '0');
          return { ...p, prefix: newPrefix, sample: `${newPrefix}${year}${next}` };
        }
        return p;
      })
    );
  };

  const handleSave = async () => {
    const updated = await settingsService.saveDocumentNumbering(patterns);
    if (Array.isArray(updated) && updated.length > 0) {
      setPatterns(updated);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Document Numbering & Auto-Series"
        subtitle="Configurable prefixes, sequential numbering, and fiscal year formatting across ERP transactions"
        breadcrumbs={[
          { label: 'Settings', path: '/settings/company' },
          { label: 'Document Numbering' },
        ]}
        actions={
          <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSave}>
            <Save size={16} /> Save Series Configuration
          </button>
        }
      />

      {saved && (
        <div className="alert alert-success d-flex align-items-center gap-2 border-0 shadow-sm mb-4">
          <CheckCircle2 size={18} /> Document numbering schemes updated successfully!
        </div>
      )}

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom">
          <h6 className="mb-0 fw-bold">Active Document Sequence Series</h6>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light small">
                <tr>
                  <th>Transaction Entity</th>
                  <th style={{ width: '180px' }}>Prefix</th>
                  <th style={{ width: '140px' }}>Fiscal Year Tag</th>
                  <th style={{ width: '140px' }}>Digit Padding</th>
                  <th>Current Counter</th>
                  <th>Generated Preview</th>
                </tr>
              </thead>
              <tbody>
                {patterns.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-semibold">{p.name}</td>
                    <td>
                      <input
                        type="text"
                        className="form-control form-control-sm font-monospace"
                        value={p.prefix}
                        onChange={(e) => handlePrefixChange(p.id, e.target.value.toUpperCase())}
                      />
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        {p.useYear ? 'YYYY (2026)' : 'None'}
                      </span>
                    </td>
                    <td>{p.digits} Digits</td>
                    <td className="font-monospace text-muted">{p.currentSeq}</td>
                    <td>
                      <span className="badge bg-primary-subtle text-primary font-monospace py-2 px-3">
                        {p.sample}
                      </span>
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
export default DocumentNumberingPage;

