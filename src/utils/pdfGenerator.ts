import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Invoice, DeliveryChallan, CompanySettings } from '../types';
import { formatCurrency, formatDate } from './formatters';

export function generateInvoicePDF(invoice: Invoice, company: CompanySettings): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Header Colors
  doc.setFillColor(15, 23, 42); // Navy Blue
  doc.rect(0, 0, 210, 25, 'F');

  // Company Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(company.companyName, 14, 12);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`${company.address}, ${company.city}, ${company.state} - ${company.pincode} | GSTIN: ${company.gstin}`, 14, 18);

  // Document Title
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  const title = invoice.invoiceType === 'GST' ? 'TAX INVOICE' : 'COMMERCIAL INVOICE';
  doc.text(title, 14, 35);

  // Invoice Meta
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Invoice No: ${invoice.invoiceNumber}`, 14, 42);
  doc.text(`Invoice Date: ${formatDate(invoice.invoiceDate)}`, 14, 47);
  doc.text(`Due Date: ${formatDate(invoice.dueDate)}`, 14, 52);
  if (invoice.orderNumber) doc.text(`Ref Order: ${invoice.orderNumber}`, 14, 57);

  // Customer Meta (Right Box)
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To & Ship To:', 120, 35);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.customerName, 120, 41);
  if (invoice.customerGstin) doc.text(`GSTIN: ${invoice.customerGstin}`, 120, 46);
  const splitAddress = doc.splitTextToSize(invoice.billingAddress, 75);
  doc.text(splitAddress, 120, 51);

  // Table Items
  const tableData = invoice.items.map((item, idx) => [
    idx + 1,
    item.description,
    item.hsnCode,
    `${item.quantity} ${item.unit}`,
    `₹${item.rate.toFixed(2)}`,
    item.discountPercent > 0 ? `${item.discountPercent}%` : '-',
    `₹${item.taxableValue.toFixed(2)}`,
    invoice.invoiceType === 'GST' ? `${(item.cgstRate + item.sgstRate)}%` : '-',
    `₹${item.lineTotal.toFixed(2)}`,
  ]);

  autoTable(doc, {
    startY: 68,
    head: [['#', 'Description', 'HSN', 'Qty', 'Rate', 'Disc', 'Taxable', 'Tax %', 'Total']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontSize: 8,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [30, 41, 59],
    },
    styles: {
      cellPadding: 2,
    },
    columnStyles: {
      0: { cellWidth: 8 },
      1: { cellWidth: 50 },
      2: { cellWidth: 18 },
      3: { cellWidth: 20 },
      4: { cellWidth: 20 },
      5: { cellWidth: 14 },
      6: { cellWidth: 22 },
      7: { cellWidth: 16 },
      8: { cellWidth: 22, halign: 'right' },
    },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 8;

  // Totals Section
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Taxable Amount: ₹${invoice.taxableAmount.toFixed(2)}`, 140, finalY);

  if (invoice.invoiceType === 'GST') {
    doc.text(`CGST: ₹${invoice.cgstTotal.toFixed(2)}`, 140, finalY + 5);
    doc.text(`SGST: ₹${invoice.sgstTotal.toFixed(2)}`, 140, finalY + 10);
  }

  doc.setFont('helvetica', 'bold');
  doc.text(`Grand Total: ₹${invoice.grandTotal.toFixed(2)}`, 140, finalY + 17);
  doc.text(`Received Amount: ₹${invoice.receivedAmount.toFixed(2)}`, 140, finalY + 22);
  doc.text(`Outstanding Balance: ₹${invoice.outstandingAmount.toFixed(2)}`, 140, finalY + 27);

  // Bank Details (Bottom Left)
  doc.setFont('helvetica', 'bold');
  doc.text('Bank Remittance Details:', 14, finalY);
  doc.setFont('helvetica', 'normal');
  doc.text(`Bank: ${company.bankName}`, 14, finalY + 5);
  doc.text(`Account No: ${company.bankAccountNumber}`, 14, finalY + 10);
  doc.text(`IFSC Code: ${company.bankIfsc}`, 14, finalY + 15);
  doc.text(`Branch: ${company.bankBranch}`, 14, finalY + 20);

  // Terms and Signature
  doc.setFontSize(7.5);
  doc.text('Terms & Conditions:', 14, finalY + 32);
  const splitTerms = doc.splitTextToSize(invoice.termsAndConditions || company.termsAndConditions, 120);
  doc.text(splitTerms, 14, finalY + 36);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`For ${company.companyName}`, 140, finalY + 36);
  doc.setFont('helvetica', 'normal');
  doc.text('M. John Bosco', 140, finalY + 45);
  doc.text('Authorized Signatory', 140, finalY + 50);

  // Save the PDF
  doc.save(`${invoice.invoiceNumber}.pdf`);
}

export function generateChallanPDF(challan: DeliveryChallan, company: CompanySettings): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Header Banner
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 25, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(company.companyName, 14, 12);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`${company.address}, ${company.city} | FSSAI: ${company.fssaiNumber}`, 14, 18);

  // Title
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('DELIVERY CHALLAN / DISPATCH NOTE', 14, 35);

  // Challan Info
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Challan No: ${challan.challanNumber}`, 14, 42);
  doc.text(`Date: ${formatDate(challan.date)}`, 14, 47);
  doc.text(`Sales Order Ref: ${challan.orderNumber}`, 14, 52);
  if (challan.vehicleDetails) doc.text(`Vehicle No: ${challan.vehicleDetails}`, 14, 57);
  if (challan.driverName) doc.text(`Driver: ${challan.driverName}`, 14, 62);

  // Consignee Info
  doc.setFont('helvetica', 'bold');
  doc.text('Ship To / Consignee:', 120, 35);
  doc.setFont('helvetica', 'normal');
  doc.text(challan.customerName, 120, 41);
  const splitAddress = doc.splitTextToSize(challan.deliveryAddress, 75);
  doc.text(splitAddress, 120, 46);

  // Items Table
  const tableData = challan.items.map((item, idx) => [
    idx + 1,
    item.productName,
    item.flavor,
    item.batchCode,
    item.quantityDispatched,
    item.unit,
  ]);

  autoTable(doc, {
    startY: 70,
    head: [['#', 'Product Description', 'Flavor', 'Batch Code', 'Quantity', 'Unit']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [30, 41, 59],
    },
    styles: { cellPadding: 2.5 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 12;

  // Acknowledgement Box
  doc.setDrawColor(203, 213, 225);
  doc.rect(14, finalY, 90, 30);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text("Receiver's Acknowledgement:", 16, finalY + 5);
  doc.setFont('helvetica', 'normal');
  doc.text('Received the above goods in good order and condition.', 16, finalY + 10);
  doc.text('Signature & Stamp: _______________________', 16, finalY + 24);

  // Dispatch Authorized Signatory
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`For ${company.companyName}`, 130, finalY + 5);
  doc.setFont('helvetica', 'normal');
  doc.text('Stores & Dispatch Officer', 130, finalY + 24);

  doc.save(`${challan.challanNumber}.pdf`);
}

