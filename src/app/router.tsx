import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';

// Auth
import { LoginPage } from '../pages/auth/LoginPage';

// Dashboard
import { OverviewPage } from '../pages/dashboard/OverviewPage';
import { BusinessSummaryPage } from '../pages/dashboard/BusinessSummaryPage';

// Masters
import { CustomersPage } from '../pages/masters/CustomersPage';
import { VendorsPage } from '../pages/masters/VendorsPage';
import { RawMaterialsPage } from '../pages/masters/RawMaterialsPage';
import { FinishedProductsPage } from '../pages/masters/FinishedProductsPage';
import { CategoriesPage } from '../pages/masters/CategoriesPage';
import { FlavorsPage } from '../pages/masters/FlavorsPage';
import { UnitsPage } from '../pages/masters/UnitsPage';
import { RecipesPage } from '../pages/masters/RecipesPage';
import { StockLocationsPage } from '../pages/masters/StockLocationsPage';
import { TaxSettingsPage } from '../pages/masters/TaxSettingsPage';

// Purchasing
import { QuotationsPage } from '../pages/purchasing/QuotationsPage';
import { VendorRatesPage } from '../pages/purchasing/VendorRatesPage';
import { PurchaseOrdersPage } from '../pages/purchasing/PurchaseOrdersPage';
import { GoodsReceiptsPage } from '../pages/purchasing/GoodsReceiptsPage';
import { PurchaseHistoryPage } from '../pages/purchasing/PurchaseHistoryPage';

// Inventory
import { RawMaterialsStockPage } from '../pages/inventory/RawMaterialsStockPage';
import { FinishedGoodsStockPage } from '../pages/inventory/FinishedGoodsStockPage';
import { StockTransactionsPage } from '../pages/inventory/StockTransactionsPage';
import { BatchStockPage } from '../pages/inventory/BatchStockPage';
import { LowStockAlertsPage } from '../pages/inventory/LowStockAlertsPage';
import { StockAdjustmentsPage } from '../pages/inventory/StockAdjustmentsPage';
import { StockStatementsPage } from '../pages/inventory/StockStatementsPage';

// Production
import { ProductionOverviewPage } from '../pages/production/ProductionOverviewPage';
import { ProductionEntryPage } from '../pages/production/ProductionEntryPage';
import { BatchManagementPage } from '../pages/production/BatchManagementPage';
import { AgingProcessingPage } from '../pages/production/AgingProcessingPage';
import { FlavorAllocationPage } from '../pages/production/FlavorAllocationPage';
import { ProductionHistoryPage } from '../pages/production/ProductionHistoryPage';

// Sales
import { SalesOrdersPage } from '../pages/sales/SalesOrdersPage';
import { OrderDetailsPage } from '../pages/sales/OrderDetailsPage';
import { StockAllocationPage } from '../pages/sales/StockAllocationPage';
import { DispatchManagementPage } from '../pages/sales/DispatchManagementPage';
import { DeliveryChallansPage } from '../pages/sales/DeliveryChallansPage';
import { SalesHistoryPage } from '../pages/sales/SalesHistoryPage';

// Invoicing
import { GstInvoicesPage } from '../pages/invoicing/GstInvoicesPage';
import { NonGstInvoicesPage } from '../pages/invoicing/NonGstInvoicesPage';
import { InvoiceRegisterPage } from '../pages/invoicing/InvoiceRegisterPage';
import { InvoiceDetailsPage } from '../pages/invoicing/InvoiceDetailsPage';
import { PrintExportPage } from '../pages/invoicing/PrintExportPage';

// Payments
import { CustomerPaymentsPage } from '../pages/payments/CustomerPaymentsPage';
import { PaymentAllocationPage } from '../pages/payments/PaymentAllocationPage';
import { PaymentProofPage } from '../pages/payments/PaymentProofPage';
import { OutstandingInvoicesPage } from '../pages/payments/OutstandingInvoicesPage';
import { OverdueFollowupPage } from '../pages/payments/OverdueFollowupPage';
import { CustomerStatementsPage } from '../pages/payments/CustomerStatementsPage';

// Job Work
import { CustomerSuppliedMaterialsPage } from '../pages/job-work/CustomerSuppliedMaterialsPage';
import { MaterialReceiptPage } from '../pages/job-work/MaterialReceiptPage';
import { ProcessingRecordsPage } from '../pages/job-work/ProcessingRecordsPage';
import { ReturnChallansPage } from '../pages/job-work/ReturnChallansPage';
import { JobWorkInvoicesPage } from '../pages/job-work/JobWorkInvoicesPage';
import { JobWorkHistoryPage } from '../pages/job-work/JobWorkHistoryPage';

// Reports
import { InventoryReportsPage } from '../pages/reports/InventoryReportsPage';
import { PurchaseReportsPage } from '../pages/reports/PurchaseReportsPage';
import { VendorRateComparisonPage } from '../pages/reports/VendorRateComparisonPage';
import { ProductionReportsPage } from '../pages/reports/ProductionReportsPage';
import { BatchTraceabilityPage } from '../pages/reports/BatchTraceabilityPage';
import { FlavorWiseReportsPage } from '../pages/reports/FlavorWiseReportsPage';
import { CustomerWiseSalesPage } from '../pages/reports/CustomerWiseSalesPage';
import { InvoiceReportsPage } from '../pages/reports/InvoiceReportsPage';
import { GstNonGstReportsPage } from '../pages/reports/GstNonGstReportsPage';
import { PaymentReportsPage } from '../pages/reports/PaymentReportsPage';
import { OutstandingOverduePage } from '../pages/reports/OutstandingOverduePage';

// Settings
import { CompanyProfilePage } from '../pages/settings/CompanyProfilePage';
import { UsersRolesPage } from '../pages/settings/UsersRolesPage';
import { EmailSettingsPage } from '../pages/settings/EmailSettingsPage';
import { NotificationSettingsPage } from '../pages/settings/NotificationSettingsPage';
import { DocumentNumberingPage } from '../pages/settings/DocumentNumberingPage';
import { InvoiceTemplatesPage } from '../pages/settings/InvoiceTemplatesPage';
import { GeneralPreferencesPage } from '../pages/settings/GeneralPreferencesPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard/overview" replace /> },

      // Dashboard
      { path: 'dashboard/overview', element: <OverviewPage /> },
      { path: 'dashboard/summary', element: <BusinessSummaryPage /> },

      // Masters
      { path: 'masters/customers', element: <CustomersPage /> },
      { path: 'masters/vendors', element: <VendorsPage /> },
      { path: 'masters/raw-materials', element: <RawMaterialsPage /> },
      { path: 'masters/finished-products', element: <FinishedProductsPage /> },
      { path: 'masters/categories', element: <CategoriesPage /> },
      { path: 'masters/flavors', element: <FlavorsPage /> },
      { path: 'masters/uom', element: <UnitsPage /> },
      { path: 'masters/recipes', element: <RecipesPage /> },
      { path: 'masters/locations', element: <StockLocationsPage /> },
      { path: 'masters/tax-settings', element: <TaxSettingsPage /> },

      // Purchasing
      { path: 'purchasing/quotations', element: <QuotationsPage /> },
      { path: 'purchasing/rate-history', element: <VendorRatesPage /> },
      { path: 'purchasing/orders', element: <PurchaseOrdersPage /> },
      { path: 'purchasing/goods-receipts', element: <GoodsReceiptsPage /> },
      { path: 'purchasing/history', element: <PurchaseHistoryPage /> },

      // Inventory
      { path: 'inventory/raw-materials', element: <RawMaterialsStockPage /> },
      { path: 'inventory/finished-goods', element: <FinishedGoodsStockPage /> },
      { path: 'inventory/transactions', element: <StockTransactionsPage /> },
      { path: 'inventory/batch-stock', element: <BatchStockPage /> },
      { path: 'inventory/low-stock', element: <LowStockAlertsPage /> },
      { path: 'inventory/adjustments', element: <StockAdjustmentsPage /> },
      { path: 'inventory/statements', element: <StockStatementsPage /> },

      // Production
      { path: 'production/overview', element: <ProductionOverviewPage /> },
      { path: 'production/entry', element: <ProductionEntryPage /> },
      { path: 'production/recipes', element: <RecipesPage /> },
      { path: 'production/batches', element: <BatchManagementPage /> },
      { path: 'production/aging', element: <AgingProcessingPage /> },
      { path: 'production/flavor-allocation', element: <FlavorAllocationPage /> },
      { path: 'production/history', element: <ProductionHistoryPage /> },

      // Sales
      { path: 'sales/orders', element: <SalesOrdersPage /> },
      { path: 'sales/order-details', element: <OrderDetailsPage /> },
      { path: 'sales/order-details/:orderId', element: <OrderDetailsPage /> },
      { path: 'sales/stock-allocation', element: <StockAllocationPage /> },
      { path: 'sales/dispatch', element: <DispatchManagementPage /> },
      { path: 'sales/challans', element: <DeliveryChallansPage /> },
      { path: 'sales/history', element: <SalesHistoryPage /> },

      // Invoicing
      { path: 'invoicing/gst-invoices', element: <GstInvoicesPage /> },
      { path: 'invoicing/non-gst-invoices', element: <NonGstInvoicesPage /> },
      { path: 'invoicing/register', element: <InvoiceRegisterPage /> },
      { path: 'invoicing/details', element: <InvoiceDetailsPage /> },
      { path: 'invoicing/details/:invoiceId', element: <InvoiceDetailsPage /> },
      { path: 'invoicing/print-export', element: <PrintExportPage /> },

      // Payments
      { path: 'payments/customer-payments', element: <CustomerPaymentsPage /> },
      { path: 'payments/allocation', element: <PaymentAllocationPage /> },
      { path: 'payments/proofs', element: <PaymentProofPage /> },
      { path: 'payments/outstanding', element: <OutstandingInvoicesPage /> },
      { path: 'payments/overdue', element: <OverdueFollowupPage /> },
      { path: 'payments/statements', element: <CustomerStatementsPage /> },

      // Job Work
      { path: 'job-work/materials', element: <CustomerSuppliedMaterialsPage /> },
      { path: 'job-work/receipt', element: <MaterialReceiptPage /> },
      { path: 'job-work/processing', element: <ProcessingRecordsPage /> },
      { path: 'job-work/return-challans', element: <ReturnChallansPage /> },
      { path: 'job-work/invoices', element: <JobWorkInvoicesPage /> },
      { path: 'job-work/history', element: <JobWorkHistoryPage /> },

      // Reports
      { path: 'reports/inventory', element: <InventoryReportsPage /> },
      { path: 'reports/purchases', element: <PurchaseReportsPage /> },
      { path: 'reports/vendor-rates', element: <VendorRateComparisonPage /> },
      { path: 'reports/production', element: <ProductionReportsPage /> },
      { path: 'reports/batch-traceability', element: <BatchTraceabilityPage /> },
      { path: 'reports/flavor-reports', element: <FlavorWiseReportsPage /> },
      { path: 'reports/customer-sales', element: <CustomerWiseSalesPage /> },
      { path: 'reports/invoices', element: <InvoiceReportsPage /> },
      { path: 'reports/tax-reports', element: <GstNonGstReportsPage /> },
      { path: 'reports/payments', element: <PaymentReportsPage /> },
      { path: 'reports/outstanding', element: <OutstandingOverduePage /> },

      // Settings
      { path: 'settings/company', element: <CompanyProfilePage /> },
      { path: 'settings/users-roles', element: <UsersRolesPage /> },
      { path: 'settings/email', element: <EmailSettingsPage /> },
      { path: 'settings/gmail', element: <EmailSettingsPage /> },
      { path: 'settings/notifications', element: <NotificationSettingsPage /> },
      { path: 'settings/numbering', element: <DocumentNumberingPage /> },
      { path: 'settings/templates', element: <InvoiceTemplatesPage /> },
      { path: 'settings/preferences', element: <GeneralPreferencesPage /> },

      // Fallback
      { path: '*', element: <Navigate to="/dashboard/overview" replace /> },
    ],
  },
], {
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || undefined,
});

