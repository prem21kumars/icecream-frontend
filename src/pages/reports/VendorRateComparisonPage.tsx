import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { purchasingService } from '../../services/purchasingService';
import { VendorRateHistory } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { TrendingUp, TrendingDown, ArrowRightLeft, FileSpreadsheet } from 'lucide-react';
import { exportToCsv } from '../../utils/csvExport';

export const VendorRateComparisonPage: React.FC = () => {
  const [rates, setRates] = useState<VendorRateHistory[]>([]);
  const [materialFilter, setMaterialFilter] = useState('ALL');
  const [vendorFilter, setVendorFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    purchasingService.getRateHistories().then((data) => {
      setRates(data || []);
      setLoading(false);
    });
  }, []);

  const materials = Array.from(new Set(rates.map((r) => r.materialName).filter(Boolean)));
  const vendors = Array.from(new Set(rates.map((r) => r.vendorName).filter(Boolean)));

  const filteredRates = rates.filter((r) => {
    const matchMat = materialFilter === 'ALL' || r.materialName === materialFilter;
    const matchVen = vendorFilter === 'ALL' || r.vendorName === vendorFilter;
    return matchMat && matchVen;
  });

  const getDiff = (r: VendorRateHistory) =>
    r.absoluteDiff !== undefined ? r.absoluteDiff : (r as any).difference ?? r.currentRate - r.previousRate;
  const getPct = (r: VendorRateHistory) =>
    r.percentDiff !== undefined ? r.percentDiff : (r as any).percentageChange ?? 0;

  const handleExport = () => {
    exportToCsv(
      'Vendor_Rate_Comparison',
      filteredRates.map((r) => ({
        Material: r.materialName,
        Vendor: r.vendorName,
        'Previous Rate': r.previousRate,
        'Current Rate': r.currentRate,
        'Change (Rs)': getDiff(r),
        'Change (%)': `${getPct(r)}%`,
        'Effective Date': r.effectiveDate,
        'Change Type': r.changeType || (getDiff(r) > 0 ? 'INCREASE' : 'DECREASE'),
      }))
    );
  };

  const columns: Column<VendorRateHistory>[] = [
    {
      header: 'Material Name',
      accessorKey: 'materialName',
      sortable: true,
      cell: (row) => <span className="fw-semibold text-primary">{row.materialName}</span>,
    },
    {
      header: 'Vendor Name',
      accessorKey: 'vendorName',
      sortable: true,
      cell: (row) => <span className="fw-semibold">{row.vendorName}</span>,
    },
    {
      header: 'Previous Rate',
      accessorKey: 'previousRate',
      sortable: true,
      align: 'right',
      cell: (row) => formatCurrency(row.previousRate),
    },
    {
      header: 'Current Rate',
      accessorKey: 'currentRate',
      sortable: true,
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatCurrency(row.currentRate)}</span>,
    },
    {
      header: 'Variance (₹)',
      sortable: true,
      align: 'right',
      cell: (row) => {
        const diff = getDiff(row);
        const isUp = diff > 0;
        const isDown = diff < 0;
        return (
          <span className={`fw-semibold ${isUp ? 'text-danger' : isDown ? 'text-success' : 'text-muted'}`}>
            {isUp ? `+${formatCurrency(diff)}` : formatCurrency(diff)}
          </span>
        );
      },
    },
    {
      header: 'Trend',
      sortable: true,
      cell: (row) => {
        const pct = getPct(row);
        const isUp = pct > 0 || row.changeType === 'INCREASE';
        const isDown = pct < 0 || row.changeType === 'DECREASE';
        return (
          <span
            className={`badge d-inline-flex align-items-center gap-1 ${
              isUp
                ? 'bg-danger-subtle text-danger'
                : isDown
                ? 'bg-success-subtle text-success'
                : 'bg-secondary-subtle text-secondary'
            }`}
          >
            {isUp && <TrendingUp size={12} />}
            {isDown && <TrendingDown size={12} />}
            {Math.abs(pct)}%
          </span>
        );
      },
    },
    {
      header: 'Effective Date',
      accessorKey: 'effectiveDate',
      sortable: true,
      cell: (row) => formatDate(row.effectiveDate),
    },
  ];

  return (
    <div className="container-fluid py-4">
      <PageHeader
        title="Vendor Rate Comparison & Trends"
        subtitle="Historical procurement unit prices, vendor fluctuations, and variance tracking"
        breadcrumbs={[
          { label: 'Reports', path: '/reports/purchases' },
          { label: 'Vendor Rate Comparison' },
        ]}
        actions={
          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary" onClick={() => window.print()}>
              Print
            </button>
            <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleExport}>
              <FileSpreadsheet size={16} /> Export CSV
            </button>
          </div>
        }
      />

      {/* Intelligence Banner */}
      <div className="alert alert-info d-flex align-items-center gap-3 border-0 shadow-sm mb-4">
        <ArrowRightLeft size={24} className="text-primary flex-shrink-0" />
        <div>
          <strong>Procurement Price Intelligence:</strong> Tracks contract & purchase order rate movements across key raw
          materials (Buffalo Milk, Cream, Sugar, Cocoa Powder, Mango Pulp). Increases exceeding 5% are flagged for supplier
          negotiations.
        </div>
      </div>

      <div className="card shadow-sm border-0">
        <div className="card-header bg-white py-3 border-bottom d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <h6 className="mb-0 fw-bold">Rate History Matrix</h6>
          <div className="d-flex gap-2">
            <select
              className="form-select form-select-sm"
              value={materialFilter}
              onChange={(e) => setMaterialFilter(e.target.value)}
              style={{ minWidth: '160px' }}
            >
              <option value="ALL">All Materials</option>
              {materials.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <select
              className="form-select form-select-sm"
              value={vendorFilter}
              onChange={(e) => setVendorFilter(e.target.value)}
              style={{ minWidth: '160px' }}
            >
              <option value="ALL">All Vendors</option>
              {vendors.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="card-body p-0">
          <DataTable
            columns={columns}
            data={filteredRates}
            loading={loading}
            emptyMessage="No rate records found for the selected material or vendor."
          />
        </div>
      </div>
    </div>
  );
};
export default VendorRateComparisonPage;
