import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Download,
  ChevronLeft,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { EmptyState } from '../common/EmptyState';
import { exportToCSV } from '../../utils/csvExport';

export interface Column<T> {
  header: string;
  accessorKey?: keyof T | string;
  cell?: (row: T) => React.ReactNode;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  width?: string | number;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  searchPlaceholder?: string;
  searchFilterKeys?: (keyof T | string)[];
  title?: string;
  extraFilters?: React.ReactNode;
  actions?: React.ReactNode;
  exportFilename?: string;
  rowsPerPageDefault?: number;
  onRowClick?: (row: T) => void;
  isLoading?: boolean;
  loading?: boolean;
  emptyMessage?: string;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  searchPlaceholder = 'Search records...',
  searchFilterKeys,
  title,
  extraFilters,
  actions,
  exportFilename = 'export_data',
  rowsPerPageDefault = 10,
  onRowClick,
  isLoading = false,
  loading,
  emptyMessage,
}: DataTableProps<T>) {
  const loadingState = isLoading || !!loading;
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(rowsPerPageDefault);

  // Filter data by search query
  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) return data;
    const query = searchQuery.toLowerCase().trim();

    return data.filter((row) => {
      if (searchFilterKeys && searchFilterKeys.length > 0) {
        return searchFilterKeys.some((k) => {
          const val = row[k as string];
          return val !== undefined && val !== null && String(val).toLowerCase().includes(query);
        });
      }
      // Otherwise check all string/number values
      return Object.values(row).some((val) =>
        val !== undefined && val !== null && String(val).toLowerCase().includes(query)
      );
    });
  }, [data, searchQuery, searchFilterKeys]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];

      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
      }

      const strA = String(aVal).toLowerCase();
      const strB = String(bVal).toLowerCase();
      if (strA < strB) return sortOrder === 'asc' ? -1 : 1;
      if (strA > strB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortKey, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (key?: string) => {
    if (!key) return;
    if (sortKey === key) {
      if (sortOrder === 'asc') setSortOrder('desc');
      else {
        setSortKey(null);
        setSortOrder('asc');
      }
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const handleExportCSV = () => {
    const headers = columns.map((c) => c.header);
    const rows = sortedData.map((item) =>
      columns.map((c) => {
        if (c.accessorKey) {
          const val = item[c.accessorKey as string];
          return val !== undefined && val !== null ? String(val) : '';
        }
        return '';
      })
    );
    exportToCSV(exportFilename, headers, rows);
  };

  return (
    <div className="card-bms">
      {(title || actions || extraFilters || searchPlaceholder) && (
        <div className="card-bms-header flex-wrap gap-2">
          <div className="d-flex align-items-center gap-2">
            {title && <h5 className="card-bms-title">{title}</h5>}
            <span className="badge bg-light text-secondary border">
              {filteredData.length} {filteredData.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap ms-auto">
            {/* Search Box */}
            <div className="position-relative" style={{ minWidth: 220 }}>
              <Search
                size={15}
                className="position-absolute text-muted"
                style={{ top: '50%', left: '10px', transform: 'translateY(-50%)' }}
              />
              <input
                type="text"
                className="form-control form-control-sm ps-4"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            {/* Extra custom filters */}
            {extraFilters}

            {/* Export CSV button */}
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
              onClick={handleExportCSV}
              title="Export visible records to CSV"
            >
              <Download size={14} />
              <span>CSV</span>
            </button>

            {/* Extra header actions (e.g. + Add button) */}
            {actions}
          </div>
        </div>
      )}

      {/* Table Body */}
      <div className="bms-table-container">
        <table className="bms-table table-hover">
          <thead>
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  style={{
                    width: col.width,
                    textAlign: col.align || 'left',
                    cursor: col.sortable ? 'pointer' : 'default',
                    userSelect: 'none',
                  }}
                  onClick={() => col.sortable && handleSort(col.accessorKey as string)}
                >
                  <div className={`d-flex align-items-center gap-1 ${col.align === 'right' ? 'justify-content-end' : col.align === 'center' ? 'justify-content-center' : ''}`}>
                    <span>{col.header}</span>
                    {col.sortable && (
                      <span className="text-muted ms-1">
                        {sortKey === col.accessorKey ? (
                          sortOrder === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />
                        ) : (
                          <ChevronsUpDown size={12} />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadingState ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-5 text-muted">
                  <div className="spinner-border spinner-border-sm text-primary me-2" role="status" />
                  <span>Loading records from database...</span>
                </td>
              </tr>
            ) : paginatedData.length > 0 ? (
              paginatedData.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  onClick={() => onRowClick && onRowClick(row)}
                  style={{ cursor: onRowClick ? 'pointer' : 'default' }}
                >
                  {columns.map((col, cIdx) => (
                    <td
                      key={cIdx}
                      style={{
                        textAlign: col.align || 'left',
                      }}
                    >
                      {col.cell
                        ? col.cell(row)
                        : col.accessorKey
                        ? String(row[col.accessorKey as string] ?? '-')
                        : '-'}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="p-0 border-0">
                  <EmptyState
                    title={searchQuery ? 'No matching records found' : 'No records available'}
                    description={
                      searchQuery
                        ? `No results matched "${searchQuery}". Try modifying your filter or clear the search.`
                        : 'No records exist in this module yet.'
                    }
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {sortedData.length > 0 && (
        <div className="p-2 px-3 border-top bg-light d-flex align-items-center justify-content-between flex-wrap gap-2 text-muted small">
          <div className="d-flex align-items-center gap-2">
            <span>Rows per page:</span>
            <select
              className="form-select form-select-sm"
              style={{ width: 'auto' }}
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
            <span>
              Showing {Math.min((currentPage - 1) * pageSize + 1, sortedData.length)} to{' '}
              {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} records
            </span>
          </div>

          <div className="d-flex align-items-center gap-1">
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary p-1 px-2"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary p-1 px-2"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

