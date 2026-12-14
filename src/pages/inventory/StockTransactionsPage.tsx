import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/common/PageHeader';
import { DataTable, Column } from '../../components/tables/DataTable';
import { StockTransaction, TransactionType } from '../../types';
import { inventoryService } from '../../services/inventoryService';
import { formatDateTime, formatQuantity } from '../../utils/formatters';
import { ArrowLeftRight, ArrowDownRight, ArrowUpRight, Filter } from 'lucide-react';

export const StockTransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  useEffect(() => {
    inventoryService.getStockTransactions().then((data) => {
      setTransactions(data);
      setLoading(false);
    });
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchType = selectedType === 'ALL' || tx.transactionType === selectedType;
      const matchCat = selectedCategory === 'ALL' || tx.itemCategory === selectedCategory;
      return matchType && matchCat;
    });
  }, [transactions, selectedType, selectedCategory]);

  const columns: Column<StockTransaction>[] = [
    {
      header: 'Tx Number',
      accessorKey: 'transactionNumber',
      sortable: true,
      width: '110px',
      cell: (row) => <span className="font-monospace text-primary fw-semibold">{row.transactionNumber}</span>,
    },
    {
      header: 'Date & Time',
      accessorKey: 'date',
      sortable: true,
      cell: (row) => <span className="small text-secondary">{formatDateTime(row.date)}</span>,
    },
    {
      header: 'Item Description',
      accessorKey: 'itemName',
      sortable: true,
      cell: (row) => (
        <div>
          <div className="fw-semibold">{row.itemName}</div>
          <span className="badge bg-light text-secondary border small">{String(row.itemCategory || '').replace(/_/g, ' ')}</span>
        </div>
      ),
    },
    {
      header: 'Transaction Type',
      accessorKey: 'transactionType',
      sortable: true,
      cell: (row) => {
        let badgeClass = 'bg-secondary';
        let label = String(row.transactionType || '').replace(/_/g, ' ');

        if (row.transactionType === 'PURCHASE_RECEIPT' || row.transactionType === 'PRODUCTION_OUTPUT') {
          badgeClass = 'bg-success-subtle text-success border border-success-subtle';
        } else if (row.transactionType === 'PRODUCTION_CONSUMPTION' || row.transactionType === 'SALES_DISPATCH') {
          badgeClass = 'bg-danger-subtle text-danger border border-danger-subtle';
        } else if (row.transactionType === 'STOCK_ADJUSTMENT') {
          badgeClass = 'bg-warning-subtle text-warning border border-warning-subtle';
        }

        return <span className={`badge ${badgeClass} small`}>{label}</span>;
      },
    },
    {
      header: 'Reference Doc',
      accessorKey: 'referenceDocument',
      cell: (row) => <span className="font-monospace small">{row.referenceDocument}</span>,
    },
    {
      header: 'Batch Code',
      accessorKey: 'batchCode',
      cell: (row) => (row.batchCode ? <span className="badge bg-light text-dark border font-monospace">{row.batchCode}</span> : '-'),
    },
    {
      header: 'Stock In (+)',
      accessorKey: 'stockIn',
      align: 'right',
      cell: (row) =>
        row.stockIn > 0 ? (
          <span className="text-success fw-bold d-inline-flex align-items-center gap-1">
            <ArrowUpRight size={13} />
            +{formatQuantity(row.stockIn, row.unit)}
          </span>
        ) : (
          '-'
        ),
    },
    {
      header: 'Stock Out (-)',
      accessorKey: 'stockOut',
      align: 'right',
      cell: (row) =>
        row.stockOut > 0 ? (
          <span className="text-danger fw-bold d-inline-flex align-items-center gap-1">
            <ArrowDownRight size={13} />
            -{formatQuantity(row.stockOut, row.unit)}
          </span>
        ) : (
          '-'
        ),
    },
    {
      header: 'Balance After',
      accessorKey: 'balanceAfter',
      align: 'right',
      cell: (row) => <span className="fw-bold">{formatQuantity(row.balanceAfter, row.unit)}</span>,
    },
    {
      header: 'Notes',
      accessorKey: 'notes',
      cell: (row) => <span className="text-muted small" title={row.notes}>{row.notes || '-'}</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Stock Transaction Audit Log"
        subtitle="Immutable chronological ledger of purchases, recipe consumptions, production outputs, and dispatches"
      />

      <DataTable
        columns={columns}
        data={filteredTransactions}
        title="Inventory Movement Audit Ledger"
        searchPlaceholder="Search item name, ref document, batch..."
        searchFilterKeys={['itemName', 'referenceDocument', 'batchCode', 'transactionNumber']}
        exportFilename="stock_transactions_log"
        extraFilters={
          <div className="d-flex align-items-center gap-2">
            <select
              className="form-select form-select-sm"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="ALL">All Categories</option>
              <option value="RAW_MATERIAL">Raw Materials</option>
              <option value="FINISHED_GOOD">Finished Goods</option>
              <option value="CUSTOMER_SUPPLIED">Customer Supplied</option>
            </select>

            <select
              className="form-select form-select-sm"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={{ width: 'auto' }}
            >
              <option value="ALL">All Transaction Types</option>
              <option value="PURCHASE_RECEIPT">Purchase Receipt (+)</option>
              <option value="PRODUCTION_OUTPUT">Production Output (+)</option>
              <option value="PRODUCTION_CONSUMPTION">Production Consumption (-)</option>
              <option value="SALES_DISPATCH">Sales Dispatch (-)</option>
              <option value="STOCK_ADJUSTMENT">Stock Adjustment (±)</option>
            </select>
          </div>
        }
      />
    </div>
  );
};

