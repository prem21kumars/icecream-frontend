import {
  LayoutDashboard,
  BarChart3,
  Users,
  Building2,
  Boxes,
  Package,
  Sparkles,
  Ruler,
  ScrollText,
  MapPin,
  Percent,
  FileSpreadsheet,
  TrendingDown,
  ShoppingCart,
  PackageCheck,
  History,
  Layers,
  ArrowLeftRight,
  AlertTriangle,
  SlidersHorizontal,
  FileBarChart,
  Factory,
  PlusCircle,
  Clock,
  PieChart,
  Send,
  FileCheck2,
  Receipt,
  FileText,
  Printer,
  CreditCard,
  Split,
  FileImage,
  CalendarClock,
  Briefcase,
  FolderInput,
  Wrench,
  RotateCcw,
  BadgeDollarSign,
  Settings,
  ShieldCheck,
  Bell,
  Hash,
  Palette,
  Sliders,
  Mail,
  Tag,
} from 'lucide-react';
import { UserRole } from '../types';

export interface NavItem {
  title: string;
  path: string;
  icon: any;
  badge?: string;
  badgeVariant?: string;
  roles?: UserRole[];
}

export interface NavSection {
  sectionTitle: string;
  items: NavItem[];
}

export const NAVIGATION_CONFIG: NavSection[] = [
  {
    sectionTitle: 'Dashboard',
    items: [
      { title: 'Overview', path: '/dashboard/overview', icon: LayoutDashboard },
      { title: 'Business Summary', path: '/dashboard/summary', icon: BarChart3 },
    ],
  },
  {
    sectionTitle: 'Masters',
    items: [
      { title: 'Customers', path: '/masters/customers', icon: Users, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Vendors', path: '/masters/vendors', icon: Building2, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Raw Materials', path: '/masters/raw-materials', icon: Boxes, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Finished Products', path: '/masters/finished-products', icon: Package, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Item Categories', path: '/masters/categories', icon: Tag, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Flavors & Ingredients', path: '/masters/flavors', icon: Sparkles, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Units of Measurement', path: '/masters/uom', icon: Ruler, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Production Recipes', path: '/masters/recipes', icon: ScrollText, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Stock Locations', path: '/masters/locations', icon: MapPin, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Tax & Invoice Settings', path: '/masters/tax-settings', icon: Percent, roles: ['ADMIN', 'MANAGEMENT'] },
    ],
  },
  {
    sectionTitle: 'Purchasing',
    items: [
      { title: 'Vendor Quotations', path: '/purchasing/quotations', icon: FileSpreadsheet, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Vendor Rate History', path: '/purchasing/rate-history', icon: TrendingDown, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Purchase Orders', path: '/purchasing/orders', icon: ShoppingCart, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Goods Receipts', path: '/purchasing/goods-receipts', icon: PackageCheck, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Purchase History', path: '/purchasing/history', icon: History, roles: ['ADMIN', 'MANAGEMENT'] },
    ],
  },
  {
    sectionTitle: 'Inventory',
    items: [
      { title: 'Raw Material Stock', path: '/inventory/raw-materials', icon: Boxes },
      { title: 'Finished Goods Stock', path: '/inventory/finished-goods', icon: Layers },
      { title: 'Stock Transactions', path: '/inventory/transactions', icon: ArrowLeftRight },
      { title: 'Batch Stock', path: '/inventory/batch-stock', icon: Package },
      { title: 'Low Stock Alerts', path: '/inventory/low-stock', icon: AlertTriangle, badge: 'ALERT', badgeVariant: 'danger' },
      { title: 'Stock Adjustments', path: '/inventory/adjustments', icon: SlidersHorizontal, roles: ['ADMIN'] },
      { title: 'Stock Statements', path: '/inventory/statements', icon: FileBarChart },
    ],
  },
  {
    sectionTitle: 'Production',
    items: [
      { title: 'Production Overview', path: '/production/overview', icon: Factory, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Production Entry', path: '/production/entry', icon: PlusCircle, roles: ['ADMIN'] },
      { title: 'Recipe Management', path: '/production/recipes', icon: ScrollText, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Batch Management', path: '/production/batches', icon: Package, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Aging & Processing', path: '/production/aging', icon: Clock, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Flavor Allocation', path: '/production/flavor-allocation', icon: PieChart, roles: ['ADMIN'] },
      { title: 'Production History', path: '/production/history', icon: History, roles: ['ADMIN', 'MANAGEMENT'] },
    ],
  },
  {
    sectionTitle: 'Sales',
    items: [
      { title: "Customers' Sales Orders", path: '/sales/orders', icon: ShoppingCart, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Order Details', path: '/sales/order-details', icon: FileText, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Stock Allocation', path: '/sales/stock-allocation', icon: Layers, roles: ['ADMIN'] },
      { title: 'Dispatch Management', path: '/sales/dispatch', icon: Send, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Delivery Challans', path: '/sales/challans', icon: FileCheck2, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Sales History', path: '/sales/history', icon: History, roles: ['ADMIN', 'MANAGEMENT'] },
    ],
  },
  {
    sectionTitle: 'Invoicing',
    items: [
      { title: 'GST Invoices', path: '/invoicing/gst-invoices', icon: Receipt, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Non-GST Invoices', path: '/invoicing/non-gst-invoices', icon: FileText, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Invoice Register', path: '/invoicing/register', icon: ScrollText, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Invoice Details', path: '/invoicing/details', icon: FileText, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Print & Export', path: '/invoicing/print-export', icon: Printer, roles: ['ADMIN', 'MANAGEMENT'] },
    ],
  },
  {
    sectionTitle: 'Payments',
    items: [
      { title: 'Customer Payments', path: '/payments/customer-payments', icon: CreditCard, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Payment Allocation', path: '/payments/allocation', icon: Split, roles: ['ADMIN'] },
      { title: 'Payment Proof Attachments', path: '/payments/proofs', icon: FileImage, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Outstanding Invoices', path: '/payments/outstanding', icon: Receipt, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Overdue Follow-up', path: '/payments/overdue', icon: CalendarClock, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Customer Statements', path: '/payments/statements', icon: FileBarChart, roles: ['ADMIN', 'MANAGEMENT'] },
    ],
  },
  {
    sectionTitle: 'Job Work',
    items: [
      { title: 'Customer-Supplied Materials', path: '/job-work/materials', icon: Briefcase },
      { title: 'Material Receipt', path: '/job-work/receipt', icon: FolderInput },
      { title: 'Processing Records', path: '/job-work/processing', icon: Wrench },
      { title: 'Return Delivery Challans', path: '/job-work/return-challans', icon: RotateCcw },
      { title: 'Job-Work Invoices', path: '/job-work/invoices', icon: BadgeDollarSign },
      { title: 'Customer-Wise History', path: '/job-work/history', icon: History },
    ],
  },
  {
    sectionTitle: 'Reports',
    items: [
      { title: 'Inventory Reports', path: '/reports/inventory', icon: Boxes },
      { title: 'Purchase Reports', path: '/reports/purchases', icon: ShoppingCart },
      { title: 'Vendor Rate Comparison', path: '/reports/vendor-rates', icon: TrendingDown },
      { title: 'Production Reports', path: '/reports/production', icon: Factory },
      { title: 'Batch Traceability', path: '/reports/batch-traceability', icon: History },
      { title: 'Flavor-Wise Reports', path: '/reports/flavor-reports', icon: Sparkles },
      { title: 'Customer-Wise Sales', path: '/reports/customer-sales', icon: Users },
      { title: 'Invoice Reports', path: '/reports/invoices', icon: Receipt },
      { title: 'GST/Non-GST Sales', path: '/reports/tax-reports', icon: Percent },
      { title: 'Payment Reports', path: '/reports/payments', icon: CreditCard },
      { title: 'Outstanding & Overdue', path: '/reports/outstanding', icon: AlertTriangle },
    ],
  },
  {
    sectionTitle: 'Settings',
    items: [
      { title: 'Company Profile', path: '/settings/company', icon: Building2, roles: ['ADMIN'] },
      { title: 'Users & Roles', path: '/settings/users-roles', icon: ShieldCheck, roles: ['ADMIN'] },
      { title: 'Gmail & Email Settings', path: '/settings/email', icon: Mail, roles: ['ADMIN'] },
      { title: 'Notification Settings', path: '/settings/notifications', icon: Bell, roles: ['ADMIN', 'MANAGEMENT'] },
      { title: 'Document Numbering', path: '/settings/numbering', icon: Hash, roles: ['ADMIN'] },
      { title: 'Invoice Templates', path: '/settings/templates', icon: Palette, roles: ['ADMIN'] },
      { title: 'General Preferences', path: '/settings/preferences', icon: Sliders, roles: ['ADMIN'] },
    ],
  },
];
