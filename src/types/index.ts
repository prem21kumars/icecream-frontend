// Domain Types for Mountain Enterprises Business Management System (BMS)

export type UserRole = 'ADMIN' | 'MANAGEMENT';

export interface User {
  id: string;
  name: string;
  username?: string;
  email: string;
  role: UserRole;
  roleName: string;
  avatar?: string;
  department: string;
  password?: string;
}

export type GstStatus = 'REGISTERED' | 'UNREGISTERED' | 'COMPOSITION';
export type PaymentTerms = 'IMMEDIATE' | 'NET_15' | 'NET_30' | 'NET_45' | 'ADVANCE' | string;

export interface PaymentTermOption {
  id: string;
  code: string;
  name: string;
  isSystem?: boolean;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstStatus: GstStatus;
  gstin?: string;
  billingAddress: string;
  shippingAddress: string;
  creditLimit: number;
  paymentTerms: PaymentTerms;
  status: 'ACTIVE' | 'INACTIVE';
  notes?: string;
}

export interface Vendor {
  id: string;
  code: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  suppliedMaterials: string[]; // Material names or IDs
  paymentTerms: PaymentTerms;
  gstin?: string;
  status: 'ACTIVE' | 'INACTIVE';
  notes?: string;
}

export interface ItemCategory {
  id: string;
  code: string;
  name: string;
  type: 'RAW_MATERIAL' | 'FINISHED_PRODUCT';
  description?: string;
  isSystem?: boolean;
  status: 'ACTIVE' | 'INACTIVE';
}

export type MaterialCategory =
  | 'DAIRY_BASE'
  | 'SWEETENER'
  | 'STABILIZER'
  | 'EMULSIFIER'
  | 'FLAVORING'
  | 'PACKAGING'
  | 'NUTS_INCLUSIONS'
  | 'OTHER'
  | string;

export type UomCode = 'KG' | 'LTR' | 'GM' | 'ML' | 'PCS' | 'BOX' | 'CARTON' | 'TUB' | string;

export interface RawMaterial {
  id: string;
  code: string;
  hsnSacCode?: string;
  name: string;
  brandName?: string;
  manufacturerName?: string;
  category: MaterialCategory;
  materialType?: string;
  unitQty?: number;
  unit: UomCode;
  amount?: number;
  gstPercent?: number;
  isNoGst?: boolean;
  openingStock: number;
  currentStock: number;
  stockOnHand?: number;
  minStockLevel: number;
  preferredVendorId: string;
  preferredVendorName: string;
  lastPurchaseRate: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export type ProductCategory =
  | 'ICE_CREAM_TUB'
  | 'ICE_CREAM_CUP'
  | 'BULK_PACK'
  | 'CONE_BAR'
  | 'SPECIALTY_DESSERT'
  | string;

export type ProductType =
  | 'Low fat'
  | 'Medium fat'
  | 'Premium'
  | 'STANDARD'
  | 'SUGAR_FREE'
  | 'VEGAN'
  | string;

export interface FinishedProduct {
  id: string;
  code: string;
  name: string;
  category: ProductCategory;
  productType: ProductType;
  unit: string;
  isShop?: boolean;
  isDistributor?: boolean;
  flavorsSupported: string[];
  standardBatchSize?: number;
  storageInfo: string;
  currentStock: number;
  minStockLevel: number;
  sellingPrice: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface FlavorIngredient {
  id: string;
  name: string;
  type: 'ESSENCE' | 'TOPPING' | 'INCLUSION' | 'ADDITIVE' | 'PACKAGING';
  unit: string;
  currentStock: number;
  minStockLevel: number;
  status: 'ACTIVE' | 'INACTIVE';
  notes?: string;
}

export interface UnitOfMeasurement {
  id: string;
  code: string;
  name: string;
  type: 'WEIGHT' | 'VOLUME' | 'COUNT' | 'CONTAINER';
  baseUnit: string;
  conversionFactor: number;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface RecipeIngredient {
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  notes?: string;
}

export interface ProductionRecipe {
  id: string;
  code: string;
  name: string;
  baseProduct: string;
  standardBatchQuantity: number;
  unit: string;
  ingredients: RecipeIngredient[];
  expectedOutput: number;
  expectedYield: number; // percentage
  wastageAllowance: number; // percentage
  version: string;
  effectiveDate: string;
  status: 'ACTIVE' | 'INACTIVE';
  notes?: string;
}

export interface VendorQuotation {
  id: string;
  quotationNumber: string;
  vendorId: string;
  vendorName: string;
  quotationDate: string;
  validityDate: string;
  materialId: string;
  materialName: string;
  quotedUnitPrice: number;
  quantity: number;
  unit: string;
  taxPercent: number;
  notes?: string;
  attachmentName?: string;
  status: 'ACTIVE' | 'ACCEPTED' | 'EXPIRED' | 'REJECTED';
}

export interface VendorRateHistory {
  id: string;
  materialId: string;
  materialName: string;
  vendorId: string;
  vendorName: string;
  previousRate: number;
  currentRate: number;
  absoluteDiff: number;
  percentDiff: number;
  effectiveDate: string;
  changeType: 'INCREASE' | 'DECREASE' | 'UNCHANGED';
}

export type POStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'ORDERED'
  | 'PARTIALLY_RECEIVED'
  | 'RECEIVED'
  | 'CANCELLED';

export interface POLineItem {
  id: string;
  materialId: string;
  materialName: string;
  quantity: number;
  unit: string;
  unitRate: number;
  discountPercent: number;
  taxPercent: number;
  lineTotal: number;
  receivedQuantity?: number;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  vendorId: string;
  vendorName: string;
  orderDate: string;
  expectedDeliveryDate: string;
  items: POLineItem[];
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  orderTotal: number;
  status: POStatus;
  notes?: string;
}

export interface GoodsReceiptItem {
  materialId: string;
  materialName: string;
  orderedQuantity: number;
  receivedQuantity: number;
  acceptedQuantity: number;
  rejectedQuantity: number;
  unit: string;
  remarks?: string;
}

export interface GoodsReceipt {
  id: string;
  receiptNumber: string;
  poId: string;
  poNumber: string;
  vendorId: string;
  vendorName: string;
  receiptDate: string;
  items: GoodsReceiptItem[];
  remarks?: string;
  totalAcceptedValue: number;
}

export type TransactionType =
  | 'PURCHASE_RECEIPT'
  | 'PRODUCTION_CONSUMPTION'
  | 'PRODUCTION_OUTPUT'
  | 'SALES_DISPATCH'
  | 'STOCK_ADJUSTMENT'
  | 'JOB_WORK_RECEIPT'
  | 'JOB_WORK_RETURN';

export interface StockTransaction {
  id: string;
  transactionNumber: string;
  date: string;
  itemId: string;
  itemName: string;
  itemCategory: 'RAW_MATERIAL' | 'FINISHED_GOOD' | 'CUSTOMER_SUPPLIED';
  transactionType: TransactionType;
  referenceDocument: string;
  stockIn: number;
  stockOut: number;
  balanceAfter: number;
  unit: string;
  batchCode?: string;
  notes?: string;
}

export interface StockAdjustment {
  id: string;
  adjustmentNumber: string;
  date: string;
  itemId: string;
  itemName: string;
  category: 'RAW_MATERIAL' | 'FINISHED_GOOD';
  currentStock: number;
  adjustmentType: 'ADDITION' | 'DEDUCTION';
  quantity: number;
  unit: string;
  reason: 'SPOILAGE' | 'INVENTORY_AUDIT' | 'DAMAGED_PACKAGING' | 'QUALITY_REJECT' | 'SAMPLE_TESTING' | 'OTHER';
  notes?: string;
}

export type ProductionStage =
  | 'PLANNED'
  | 'AGING'
  | 'AGED'
  | 'FLAVOR_ALLOCATION'
  | 'PACKAGING'
  | 'INCOMPLETE'
  | 'COMPLETED'
  | 'CANCELLED';

export interface FlavorAllocation {
  id: string;
  flavorName: string;
  allocatedBaseQty: number; // in Liters or KG
  essenceQuantity: number;
  toppingDetails?: string;
  packagingUnit: string;
  finishedQuantity: number; // number of tubs/boxes/cups
  notes?: string;
}

export interface ProductionBatch {
  id: string;
  batchCode: string;
  productionNumber: string;
  recipeId: string;
  recipeName: string;
  baseProduct: string;
  productionDate: string;
  plannedQuantity: number;
  actualMixQuantity: number;
  unit: string;
  operatorName: string;
  currentStage: ProductionStage;
  agingStartTime?: string;
  agingDurationHours: number; // default 10-12 hours configurable
  expectedAgingEnd?: string;
  actualAgingEnd?: string;
  agingNotes?: string;
  ingredientsConsumed: {
    materialId: string;
    materialName: string;
    plannedQty: number;
    actualQty: number;
    unit: string;
  }[];
  flavorAllocations: FlavorAllocation[];
  totalFinishedProduced: number;
  currentAvailableQuantity: number;
  notes?: string;
}

export type SalesOrderStatus =
  | 'DRAFT'
  | 'CONFIRMED'
  | 'STOCK_ALLOCATED'
  | 'READY_FOR_DISPATCH'
  | 'PARTIALLY_DISPATCHED'
  | 'DISPATCHED'
  | 'CANCELLED';

export interface SalesOrderItem {
  id: string;
  productId: string;
  productName: string;
  flavor: string;
  quantity: number;
  dispatchedQuantity: number;
  unit: string;
  unitPrice: number;
  discountPercent: number;
  taxPercent: number;
  lineTotal: number;
}

export interface SalesOrder {
  id: string;
  orderNumber: string;
  orderDate: string;
  customerId: string;
  customerName: string;
  requiredDeliveryDate: string;
  items: SalesOrderItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  grandTotal: number;
  deliveryAddress: string;
  status: SalesOrderStatus;
  notes?: string;
}

export interface DeliveryChallanItem {
  productId: string;
  productName: string;
  flavor: string;
  batchCode: string;
  quantityDispatched: number;
  unit: string;
}

export interface DeliveryChallan {
  id: string;
  challanNumber: string;
  date: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  deliveryAddress: string;
  vehicleDetails?: string;
  driverName?: string;
  contactNumber?: string;
  items: DeliveryChallanItem[];
  receiverAcknowledgement?: string;
  notes?: string;
}

export type InvoiceType = 'GST' | 'NON_GST';
export type PaymentStatus = 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';

export interface InvoiceItem {
  id: string;
  productId: string;
  description: string;
  flavor?: string;
  hsnCode: string;
  quantity: number;
  unit: string;
  rate: number;
  discountPercent: number;
  taxableValue: number;
  cgstRate: number; // e.g. 2.5%
  cgstAmount: number;
  sgstRate: number; // e.g. 2.5%
  sgstAmount: number;
  igstRate: number; // e.g. 5%
  igstAmount: number;
  lineTotal: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  orderId?: string;
  orderNumber?: string;
  challanId?: string;
  challanNumber?: string;
  customerId: string;
  customerName: string;
  customerGstin?: string;
  billingAddress: string;
  shippingAddress: string;
  invoiceType: InvoiceType;
  items: InvoiceItem[];
  subtotal: number;
  discountTotal: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  taxAmount: number;
  grandTotal: number;
  receivedAmount: number;
  outstandingAmount: number;
  paymentStatus: PaymentStatus;
  termsAndConditions?: string;
  notes?: string;
  sentDate?: string;
}

export type PaymentMethod =
  | 'BANK_TRANSFER'
  | 'NEFT_RTGS'
  | 'CHEQUE'
  | 'UPI'
  | 'CASH';

export interface PaymentAllocationItem {
  invoiceId: string;
  invoiceNumber: string;
  invoiceTotal: number;
  previouslyPaid: number;
  outstandingBefore: number;
  allocatedAmount: number;
  remainingBalance: number;
}

export interface CustomerPayment {
  id: string;
  paymentReference: string;
  customerId: string;
  customerName: string;
  paymentDate: string;
  amount: number;
  paymentMethod: PaymentMethod;
  bankReference?: string;
  notes?: string;
  attachmentName?: string;
  attachmentUrl?: string; // Simulated data URL or placeholder
  allocations: PaymentAllocationItem[];
}

export type JobWorkStatus =
  | 'RECEIVED'
  | 'IN_PROCESSING'
  | 'PROCESSED'
  | 'PARTIALLY_RETURNED'
  | 'RETURNED'
  | 'INVOICED';

export interface JobWorkProcessing {
  workPerformed: string;
  processingDate: string;
  inputQuantity: number;
  outputQuantity: number;
  unit: string;
  materialConsumedDetails?: string;
  wastageQuantity: number;
  operatorNotes?: string;
}

export interface CustomerJobWork {
  id: string;
  jobWorkReference: string;
  customerId: string;
  customerName: string;
  dateReceived: string;
  customerMaterialName: string;
  quantityReceived: number;
  unit: string;
  materialCondition: string;
  referenceDocument: string;
  status: JobWorkStatus;
  processingHistory: JobWorkProcessing[];
  returnedQuantity: number;
  returnChallanNumber?: string;
  returnDate?: string;
  serviceChargeRate: number;
  serviceTaxPercent: number;
  jobWorkInvoiceNumber?: string;
  invoiceAmount?: number;
  paymentStatus?: 'PENDING' | 'PAID';
  notes?: string;
}

export interface AppNotification {
  id: string;
  type: 'LOW_STOCK' | 'PRICE_CHANGE' | 'PENDING_PO' | 'AGING_READY' | 'PENDING_DISPATCH' | 'OVERDUE_INVOICE' | 'SYSTEM';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface CompanySettings {
  companyName: string;
  tradeName: string;
  gstin: string;
  pan: string;
  cin?: string;
  fssaiNumber: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  bankName: string;
  bankAccountNumber: string;
  bankIfsc: string;
  bankBranch: string;
  logoUrl?: string;
  termsAndConditions: string;
  defaultAgingHours: number;
  defaultBatchCodePrefix: string;
  defaultInvoicePrefix: string;
  defaultChallanPrefix: string;
  defaultPoPrefix: string;
  currencySymbol: string;
  taxDefaultGstPercent: number;
  allowNegativeStockOverride: boolean;
}

export interface EmailSettings {
  smtpHost: string;
  smtpPort: number;
  smtpUsername: string;
  smtpAppPassword: string;
  encryption: 'TLS' | 'SSL';
  fromName: string;
  fromEmail: string;
  toAddresses: string[];
  ccAddresses: string[];
}


