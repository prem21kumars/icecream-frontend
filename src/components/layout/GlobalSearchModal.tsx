import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Users, Building2, Package, ShoppingCart, Factory, Receipt } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { vendorService } from '../../services/vendorService';
import { masterService } from '../../services/masterService';
import { productionService } from '../../services/productionService';
import { salesService } from '../../services/salesService';
import { invoiceService } from '../../services/invoiceService';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dataLoaded, setDataLoaded] = useState(false);
  const [dataset, setDataset] = useState<{
    customers: any[];
    vendors: any[];
    rawMaterials: any[];
    finishedProducts: any[];
    batches: any[];
    salesOrders: any[];
    invoices: any[];
  }>({
    customers: [],
    vendors: [],
    rawMaterials: [],
    finishedProducts: [],
    batches: [],
    salesOrders: [],
    invoices: [],
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen && !dataLoaded) {
      Promise.all([
        customerService.getAll(),
        vendorService.getAll(),
        masterService.getRawMaterials(),
        masterService.getFinishedProducts(),
        productionService.getBatches(),
        salesService.getSalesOrders(),
        invoiceService.getInvoices(),
      ]).then(([c, v, rm, fp, b, so, inv]) => {
        setDataset({
          customers: c,
          vendors: v,
          rawMaterials: rm,
          finishedProducts: fp,
          batches: b,
          salesOrders: so,
          invoices: inv,
        });
        setDataLoaded(true);
      });
    }
  }, [isOpen, dataLoaded]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const searchResults = useMemo(() => {
    if (!searchTerm.trim()) return [];
    const q = searchTerm.toLowerCase().trim();
    const results: { type: string; title: string; subtitle: string; path: string; icon: any }[] = [];

    // Customers
    dataset.customers.forEach((c) => {
      if (c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q) || c.phone.includes(q)) {
        results.push({
          type: 'Customer',
          title: c.name,
          subtitle: `${c.code} • ${c.contactPerson} • ${c.phone}`,
          path: '/masters/customers',
          icon: Users,
        });
      }
    });

    // Vendors
    dataset.vendors.forEach((v) => {
      if (v.name.toLowerCase().includes(q) || v.code.toLowerCase().includes(q)) {
        results.push({
          type: 'Vendor',
          title: v.name,
          subtitle: `${v.code} • ${v.contactPerson}`,
          path: '/masters/vendors',
          icon: Building2,
        });
      }
    });

    // Batches
    dataset.batches.forEach((b) => {
      if (b.batchCode.toLowerCase().includes(q) || b.recipeName.toLowerCase().includes(q)) {
        results.push({
          type: 'Production Batch',
          title: b.batchCode,
          subtitle: `${b.recipeName} • Stage: ${b.currentStage} • ${b.plannedQuantity} ${b.unit}`,
          path: '/production/batches',
          icon: Factory,
        });
      }
    });

    // Sales Orders
    dataset.salesOrders.forEach((so) => {
      if (so.orderNumber.toLowerCase().includes(q) || so.customerName.toLowerCase().includes(q)) {
        results.push({
          type: 'Sales Order',
          title: so.orderNumber,
          subtitle: `${so.customerName} • Grand Total: ₹${so.grandTotal} • ${so.status}`,
          path: '/sales/orders',
          icon: ShoppingCart,
        });
      }
    });

    // Invoices
    dataset.invoices.forEach((inv) => {
      if (inv.invoiceNumber.toLowerCase().includes(q) || inv.customerName.toLowerCase().includes(q)) {
        results.push({
          type: 'Invoice',
          title: inv.invoiceNumber,
          subtitle: `${inv.customerName} • ₹${inv.grandTotal} • Status: ${inv.paymentStatus}`,
          path: '/invoicing/register',
          icon: Receipt,
        });
      }
    });

    // Products
    dataset.finishedProducts.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)) {
        results.push({
          type: 'Finished Product',
          title: p.name,
          subtitle: `${p.code} • Stock: ${p.currentStock} ${p.unit} • ₹${p.sellingPrice}`,
          path: '/masters/finished-products',
          icon: Package,
        });
      }
    });

    return results.slice(0, 15);
  }, [searchTerm, dataset]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" style={{ alignItems: 'flex-start', paddingTop: '10vh' }}>
      <div
        className="modal-card shadow-lg"
        style={{ width: '100%', maxWidth: 620 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-3 border-bottom d-flex align-items-center gap-2 bg-light">
          <Search size={18} className="text-muted" />
          <input
            type="text"
            className="form-control border-0 shadow-none bg-transparent"
            placeholder="Type to search across customers, products, batches, orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
          <button
            type="button"
            className="btn btn-sm btn-light border-0 rounded-circle p-1"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="card-bms-body p-2 overflow-auto" style={{ maxHeight: 420 }}>
          {searchTerm.trim() ? (
            searchResults.length > 0 ? (
              searchResults.map((res, idx) => {
                const Icon = res.icon;
                return (
                  <div
                    key={idx}
                    className="p-2 px-3 rounded d-flex align-items-center gap-3 hover-bg-light cursor-pointer border-bottom mb-1"
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      navigate(res.path);
                      onClose();
                    }}
                  >
                    <div className="p-2 rounded bg-light text-primary">
                      <Icon size={18} />
                    </div>
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center justify-content-between">
                        <span className="fw-semibold small text-dark">{res.title}</span>
                        <span className="badge bg-secondary-subtle text-secondary small" style={{ fontSize: '0.68rem' }}>
                          {res.type}
                        </span>
                      </div>
                      <div className="text-muted small" style={{ fontSize: '0.78rem' }}>
                        {res.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-4 text-center text-muted small">
                No matching results found for "{searchTerm}"
              </div>
            )
          ) : (
            <div className="py-4 text-center text-muted small">
              Type at least 1 character to search across all operational records
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

