# Mountain Enterprises BMS — Enterprise Business Management System
### Specialized for Dairy & Ice Cream Manufacturing, Cold-Chain Inventory, Invoicing, Dispatch & Job-Work Operations

[![React](https://img.shields.io/badge/React-19.0-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646cff?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952b3?logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red)]()

---

## 1. Executive Summary & Domain Overview

**Mountain Enterprises BMS** is a complete, production-quality enterprise web application designed specifically to replace manual Excel-based operations for dairy and ice cream manufacturing facilities.

Unlike generic ERP software, Mountain Enterprises BMS is architected around the physical realities of ice cream processing:
1. **Base Mix Formulation & Dynamic Bill of Materials (BOM)**: Scaled recipes for White Base, Chocolate Base, and Sugar-Free Base with unit conversion and yield calculations.
2. **Cold Aging Cycle (10–12 Hours)**: Mandatory thermal hold at 3–4°C in jacketed aging tanks allowing fat crystallization, protein hydration, and viscosity stabilization before freezing.
3. **Continuous Freezing & Flavor Allocation**: Dynamic splitting of aged base mix into distinct finished variants (e.g. 1,000 L of White Base split into 600 L Vanilla tubs, 300 L Mango bars, and 100 L Tutti-Frutti cups) with automated lot deduction.
4. **Sub-Zero Cold Chain Logistics**: Cold room storage at -22°C to -25°C, vehicle temperature logging, and refrigerated dispatch delivery challans.
5. **Customer-Supplied Job Work**: Segregated tracking of client-supplied materials (e.g. Alphonso mango pulp from Client Partners, SS cooling molds from ToolMech), conversion batch records, return delivery challans, and 18% GST job-work service billing without inflating factory inventory valuation.
6. **Dual Statutory Billing**: Indian GST compliance (HSN 2105 00 00 at 5% split into 2.5% CGST + 2.5% SGST) and commercial non-GST invoices with multi-invoice payment allocation and aging accounts receivable schedules.

---

## 2. Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | React with Vite | React 19.x, Vite 8.x | High-performance SPA compilation and hot module replacement |
| **Language** | TypeScript | 5.9.x | Strict type safety, domain data modeling, and compile-time verification |
| **Routing** | React Router DOM | 7.x (Data Router) | Declarative nested routing, layout outlet, and role-based access |
| **UI Framework** | Bootstrap 5 + Custom CSS | 5.3.x | Responsive grid, accessible utilities, clean white/light-grey theme, dark navy sidebar |
| **Charts & BI** | Recharts | 3.x | Reactive SVGs for revenue, batch yields, inventory distribution, and aging receivables |
| **Icons** | Lucide React | Latest | Consistent, lightweight SVG iconography |
| **Date Engine** | Dayjs | 1.11.x | Precise timestamping, aging timer countdowns, and fiscal dates |
| **PDF Generation**| jsPDF + jspdf-autotable | 2.5.x | Client-side vector PDF generation for Tax Invoices and Delivery Challans |
| **HTTP & API** | Axios | 1.13.x | Pre-configured interceptors, Bearer token injection, and REST endpoints |
| **Data Layer** | Reactive LocalStorage | Browser API | Deterministic mock store with atomic cross-module updates & instant Reset |

---

## 3. Application Navigation & Module Structure

The left navigation sidebar is organized into clean functional modules:

```
├── Dashboard
│   ├── Overview                  # 12 metric cards, 4 Recharts charts, 4 quick audit tables, date filters
│   └── Business Summary          # Working capital, inventory valuation, operational efficiency, revenue run-rate
├── Masters
│   ├── Customers                 # Customer profiles, GSTIN, billing/shipping addresses, credit limits, terms
│   ├── Vendors                   # Supplier directory, bank details, supplied materials, credit days
│   ├── Raw Materials             # Lot tracking, UOM, min stock reorder thresholds, last purchase rate
│   ├── Finished Products         # SKU catalogue, packaging size, selling prices, cold storage specs
│   ├── Flavors & Ingredients     # Flavors, liquid essences, fruit pulps, toppings, packaging cartons
│   ├── Units of Measurement      # KG, LTR, GM, ML, PCS, BOX, CRATE with conversion definitions
│   ├── Production Recipes        # Dynamic formula builder, ingredient row addition, output yield %
│   ├── Stock Locations           # Cold Room A (-22°C), Cold Room B, Dry Warehouse, Aging Tanks 1-4
│   └── Tax & Invoice Settings    # GST slabs (5%, 12%, 18%), HSN codes, company bank details
├── Purchasing
│   ├── Vendor Quotations         # Supplier quotes, comparative unit pricing, validity dates
│   ├── Vendor Rate History       # Price variance tracking, trend indicators, price hike flags (>5%)
│   ├── Purchase Orders           # Multi-item PO builder, status workflows (Draft -> Ordered -> Received)
│   ├── Goods Receipts (GRN)      # Gate inward logging, PO matching, auto stock addition & transaction history
│   └── Purchase History          # Consolidated purchasing archives and historical PO logs
├── Inventory
│   ├── Raw Material Stock        # Live stock quantities, unit values, valuation totals, reorder alerts
│   ├── Finished Goods Stock      # Packaged SKU inventory, cold storage locations, carton counts
│   ├── Stock Transactions        # Complete audit trail: Receipts, Production Consumption, Dispatches, Adjustments
│   ├── Batch Stock               # Traceable batch lots with manufacture & expiry dates
│   ├── Low Stock Alerts          # Immediate procurement deficit warnings with 1-click PO generation
│   ├── Stock Adjustments         # Spoilage, cold-chain thaw damage, QA sampling with audit reasons
│   └── Stock Statements         # Chronological stock balance statements with opening/closing quantities
├── Production
│   ├── Production Overview       # Batch KPI cards, active tank status, daily planned vs actual output
│   ├── Production Entry          # Dynamic recipe execution, negative-stock check, batch code series
│   ├── Recipe Management         # Master formulas for base mixes and finished SKU variations
│   ├── Batch Management          # Batch lifecycle tracking, QA compliance certificate, printable barcode labels
│   ├── Aging & Processing        # 10-12h aging countdown, tank temperature monitoring (3.5°C)
│   ├── Flavor Allocation         # Base mix splitting into finished variants, essence dosing, output packaging
│   └── Production History        # Historical manufacturing archives with batch yield metrics
├── Sales
│   ├── Customers' Sales Orders   # Multi-item sales order creation, tax calculation, delivery deadlines
│   ├── Order Details             # Comprehensive order lifecycle view, line item fulfillment status
│   ├── Stock Allocation          # Reservation of finished goods to orders to prevent overselling
│   ├── Dispatch Management       # Logistics loading, cold-chain transport temperature, vehicle logging
│   ├── Delivery Challans         # Non-financial transport documents (Form Annexure) with PDF print
│   └── Sales History             # Order archives and customer fulfillment logs
├── Invoicing
│   ├── GST Invoices              # Statutory B2B Tax Invoices with CGST (2.5%) & SGST (2.5%) split
│   ├── Non-GST Invoices          # Commercial billing for export/exempt sales and job work
│   ├── Invoice Register          # Filterable invoice ledger with payment status tags
│   ├── Invoice Details           # Complete invoice view with line items, tax split, and payment history
│   └── Print & Export            # Client-side vector PDF generation (A4 format) and Excel/CSV exports
├── Payments
│   ├── Customer Payments         # Payment receipt logging (NEFT, RTGS, UPI, Cheque, Cash)
│   ├── Payment Allocation        # Multi-invoice partial/full payment allocation with balance validation
│   ├── Payment Proof Attachments # Digital proof document upload simulation and preview
│   ├── Outstanding Invoices      # Unpaid customer bills categorized by aging days
│   ├── Overdue Follow-up         # Reminder communication logs and escalation notes
│   └── Customer Statements       # Chronological statement of accounts (opening balance, invoices, payments)
├── Job Work
│   ├── Customer-Supplied Mats    # Customer inventory tracking (Mountain Enterprises, ToolMech)
│   ├── Material Receipt          # Inward delivery challan recording for third-party raw materials
│   ├── Processing Records        # Conversion/processing logs, material consumption, and yield tracking
│   ├── Return Delivery Challans  # Outward return challans for processed goods and tooling
│   ├── Job-Work Invoices         # Service charge invoicing with 18% GST (SAC 9988)
│   └── Customer-Wise History     # Job-work audit register per client
├── Reports
│   ├── Inventory Reports         # Stock valuation, warehouse distribution, SKU balance
│   ├── Purchase Reports          # Vendor spend analysis, PO status distribution, procurement value
│   ├── Vendor Rate Comparison    # Historical price movements, variance alerts (>5%)
│   ├── Production Reports        # Batch-wise output, planned vs actual yields, scrap rates
│   ├── Batch Traceability        # End-to-end forward/backward trace (Raw Milk Lot -> Aging -> Dispatch)
│   ├── Flavor-Wise Reports       # Production vs Sales volume by flavor (Vanilla, Mango, Chocolate)
│   ├── Customer-Wise Sales       # Customer turnover, order frequency, credit limit health
│   ├── Invoice Reports           # Monthly taxable billing, CGST/SGST collections, receivables
│   ├── GST/Non-GST Sales         # Statutory GSTR-1 schedule format with Place of Supply
│   ├── Payment Reports           # Daily collections, bank deposit reconciliation by payment channel
│   └── Outstanding & Overdue     # Aging schedules (0-15, 16-30, 31-60, >60 days)
└── Settings
    ├── Company Profile           # Legal entity, FSSAI licence, GSTIN, PAN, bank remittance coordinates
    ├── Users & Roles             # Role-based access control (Admin, Store, Production, Sales, Accounts)
    ├── Notification Settings     # Threshold configurations for low stock, aging completion, overdue bills
    ├── Document Numbering        # Configurable auto-series prefixes (PO-, GRN-, BATCH-, INV-, DC-)
    ├── Invoice Templates         # PDF print customization, terms & conditions editor, layout preview
    └── General Preferences       # Currency (₹), aging duration default, negative stock override, Demo Reset
```

---

## 4. Role-Based Access Control (RBAC) Simulation

The application implements a real-time role simulator allowing seamless switching between enterprise operational roles:

| Role Title | Target Users | Permitted Modules & Actions |
| :--- | :--- | :--- |
| **Administrator** | Plant Director, Owner | Unrestricted access to all modules, master data, financial ledgers, settings, and demo data reset. |
| **Store & Purchase Officer** | Procurement Team, Storekeeper | Vendor quotations, PO generation, Goods Receipt Notes (GRN), raw material stock, stock adjustments. |
| **Production In-Charge** | Plant Supervisor, Master Creamer | Formulation recipes, batch production entry, 10–12h aging queue, flavor allocations, QA label print. |
| **Sales & Dispatch Manager** | Sales Executives, Logistics | Customer sales orders, stock reservation, refrigerated vehicle dispatch, Delivery Challan generation. |
| **Accountant / Finance** | Finance Team, Billing Clerk | GST Tax Invoices, Non-GST Invoices, customer payment receipt allocation, overdue aging, GSTR-1 reports. |
| **Executive Management** | Investors, Senior Directors | Read-only access to executive dashboards, financial summaries, production yields, and analytical reports. |

> **Pro Tip**: Use the quick role-switcher in the user profile menu at the top-right or on the `/login` page to test different permission tiers instantly.

---

## 5. Backend REST API Integration Guide

Mountain Enterprises BMS is built with a decoupled architecture. All mock interactions flow through `src/services/apiClient.ts`, which wraps an Axios instance configured for future Spring Boot REST APIs:

```typescript
// src/services/apiClient.ts
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';
```

### Switching from Mock Layer to Real Backend:
1. Open `.env` (or copy from `.env.example`).
2. Set `VITE_USE_MOCK=false`.
3. Set `VITE_API_BASE_URL=http://your-server-domain:8080/api/v1`.
4. In each service file (`customerService.ts`, `purchasingService.ts`, etc.), replace the `getStoredData()` calls with the pre-configured Axios calls:
   ```typescript
   // Example in customerService.ts:
   async getCustomers(): Promise<Customer[]> {
     if (import.meta.env.VITE_USE_MOCK === 'true') {
       return getStoredData<Customer[]>('customers', INITIAL_CUSTOMERS);
     }
     const response = await apiClient.get<Customer[]>('/customers');
     return response.data;
   }
   ```

### Recommended Spring Boot REST API Endpoint Matrix:
- `GET /api/v1/masters/customers`, `POST /api/v1/masters/customers`, `PUT /api/v1/masters/customers/{id}`
- `GET /api/v1/masters/vendors`, `POST /api/v1/masters/vendors`
- `GET /api/v1/masters/recipes`, `POST /api/v1/masters/recipes`
- `GET /api/v1/purchasing/orders`, `POST /api/v1/purchasing/orders`, `PUT /api/v1/purchasing/orders/{id}/status`
- `POST /api/v1/purchasing/goods-receipts`
- `GET /api/v1/inventory/stock`, `POST /api/v1/inventory/adjustments`
- `POST /api/v1/production/batches`, `PUT /api/v1/production/batches/{id}/allocate-flavor`
- `POST /api/v1/sales/orders`, `POST /api/v1/sales/dispatches`, `POST /api/v1/sales/challans`
- `GET /api/v1/invoices`, `POST /api/v1/invoices`
- `POST /api/v1/payments`, `POST /api/v1/payments/allocate`
- `GET /api/v1/job-work`, `POST /api/v1/job-work/receipt`, `POST /api/v1/job-work/process`

---

## 6. Client Assumptions & Confirmation Questionnaire

The frontend is built with configurable defaults and clear assumptions for aspects requiring business confirmation:

### 1. Mandatory Cold Aging Protocol
* **Current Assumption**: Base mixes (White Base, Chocolate Base) must undergo a 10 to 12-hour aging hold at 3.5°C before flavor additions and blast freezing.
* **Client Confirmation Needed**: Does your plant enforce a hard software block that prevents flavor allocation before 10 hours elapse, or should supervisors have bypass authority?

### 2. Negative Stock Policy
* **Current Assumption**: Negative inventory is prevented by default; however, a configurable setting in **General Preferences** (`allowNegativeStockOverride`) allows emergency production runs pending physical inventory audit.
* **Client Confirmation Needed**: Should plant supervisors have permission to run batches when recorded milk stock is negative, or should production entry be strictly locked?

### 3. GST Tax Slabs
* **Current Assumption**: Packaged ice creams are taxed at 5% GST (2.5% CGST + 2.5% SGST) under HSN code 2105 00 00. Job-work conversion services are taxed at 18% GST (9% CGST + 9% SGST) under SAC 9988.
* **Client Confirmation Needed**: Are any of your products subject to 12% or 18% GST (e.g. customized catering desserts, institutional novelties, or franchise royalty)?

### 4. Job-Work Material Valuation
* **Current Assumption**: Raw materials supplied by Mountain Enterprises (fruit pulps) and ToolMech Engineering (molds) carry zero financial inventory valuation in the plant's balance sheet and are tracked purely on physical unit quantities.
* **Client Confirmation Needed**: Does your accounting protocol require insurance valuation logging for customer-supplied items while stored in your warehouse?

### 5. Multi-Invoice Payment Allocation
* **Current Assumption**: Customer payments can be distributed across multiple unpaid invoices in FIFO order or custom manual partial amounts, with auto-computation of remaining balance.
* **Client Confirmation Needed**: Should partial payments automatically apply first to the oldest overdue invoice, or should manual selection remain mandatory?

---

## 7. Quick Start & Developer Guide

### Prerequisites
- Node.js 18+ or 20+
- npm or pnpm

### Installation
```bash
# Clone the repository and enter the directory
cd icecream

# Install all production dependencies
npm install

# Start the Vite local development server
npm run dev
```

The application will launch at `http://localhost:5173/` (or the port specified by Vite).

### Production Build & Verification
```bash
# Compile TypeScript and bundle assets
npm run build

# Preview the production build locally
npm run preview
```

### Resetting Demo Data
At any time, navigate to **Settings > General Preferences** and click **Reset All Demo Data** to restore the pristine seed dataset.

---

© 2026 Mountain enterprises • Enterprise Systems Architecture.
# icecream-frontend
