import React from 'react';
import { Invoice, CompanySettings } from '../../types';
import { formatDate, numberToWords } from '../../utils/formatters';
import { QrCode } from 'lucide-react';
import { CHILLMOUNT_LOGO } from '../../constants/assets';

interface InvoiceDocumentViewProps {
  invoice: Invoice;
  settings: CompanySettings;
}

export const InvoiceDocumentView: React.FC<InvoiceDocumentViewProps> = ({
  invoice,
  settings,
}) => {
  // Derive item calculations matching attachment
  const totalQty = (invoice.items || []).reduce((sum, it) => sum + (Number(it.quantity) || 0), 0);
  const subtotal = invoice.subtotal || invoice.taxableAmount || 0;
  const taxTotal = invoice.taxAmount || ((invoice.cgstTotal || 0) + (invoice.sgstTotal || 0)) || 0;
  const exactTotal = subtotal + taxTotal;
  const grandTotalRounded = Math.round(exactTotal);
  const roundOff = Number((grandTotalRounded - exactTotal).toFixed(2));
  const primaryUnit = invoice.items?.[0]?.unit || 'Nos';

  // Company and customer fallback coordinates matching attachment
  const companyName = settings.companyName || 'Mountain enterprises';
  const companyAddress = settings.address || '1/2, Ayyappan Nagar, 2nd Main Road, Thirumullaivoyal, Chennai - 600062';
  const companyState = settings.state ? `${settings.state}, INDIA.` : 'Tamil Nadu, INDIA.';
  const companyGstin = settings.gstin || '33JXIPS9555Q1Z5';

  const bankName = settings.bankName || 'IDBI Bank';
  const bankAccount = settings.bankAccountNumber || '0300102000003296';
  const bankIfsc = settings.bankIfsc || 'IBKL000030';

  return (
    <div
      className="invoice-document-sheet bg-white mx-auto shadow-sm printable-card"
      style={{
        width: '100%',
        maxWidth: '820px',
        border: '2px solid #000000',
        fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        color: '#000000',
        fontSize: '12px',
        lineHeight: '1.3',
        boxSizing: 'border-box',
      }}
    >
      {/* Header Box (Logo + Company + Invoice Tag) */}
      <div className="d-flex border-bottom" style={{ borderColor: '#000000' }}>
        {/* Brand Logo Box */}
        <div
          className="p-2 d-flex flex-column align-items-center justify-content-center text-center"
          style={{ width: '25%', borderRight: '1.5px solid #000000', minHeight: '100px' }}
        >
          <img
            src={settings.logoUrl || CHILLMOUNT_LOGO}
            alt="Chillmount"
            style={{ maxHeight: '96px', maxWidth: '100%', objectFit: 'contain' }}
          />
        </div>

        {/* Company Info Box */}
        <div
          className="p-3"
          style={{ width: '48%', borderRight: '1.5px solid #000000', fontSize: '12px' }}
        >
          <h5 className="fw-bold mb-1 text-uppercase" style={{ letterSpacing: '0.5px', fontSize: '15px' }}>
            {companyName}
          </h5>
          <div>{companyAddress}</div>
          <div>{companyState}</div>
          <div className="fw-bold mt-1">GST : {companyGstin}</div>
        </div>

        {/* Document Type & Invoice Number Box */}
        <div
          className="p-3 d-flex flex-column justify-content-between text-end"
          style={{ width: '27%' }}
        >
          <div className="text-decoration-underline fw-bold" style={{ fontSize: '13px' }}>
            Original
          </div>
          <div>
            <div className="fw-bold text-decoration-underline" style={{ fontSize: '14px' }}>
              Tax Invoice
            </div>
            <div className="fw-bold font-monospace mt-1" style={{ fontSize: '13px' }}>
              {invoice.invoiceNumber}
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Meta Grid (Dates & PO | Bill To | Ship To) */}
      <div className="d-flex border-bottom" style={{ borderColor: '#000000' }}>
        {/* Column 1: Dates & PO */}
        <div
          className="p-2"
          style={{ width: '28%', borderRight: '1.5px solid #000000', fontSize: '11px' }}
        >
          <div className="mb-1">
            <strong>Invoice Date : </strong> {formatDate(invoice.invoiceDate)}
          </div>
          <div className="mb-1">
            <strong>Terms : </strong> Due On Receipt
          </div>
          <div className="mb-1">
            <strong>Due Date : </strong> {formatDate(invoice.dueDate)}
          </div>
          <div className="mb-1">
            <strong>Purchase Order : </strong> {invoice.orderNumber || 'Verbal'}
          </div>
          <div>
            <strong>Place Of Supply : </strong> Tamil Nadu : 33
          </div>
        </div>

        {/* Column 2: Bill To */}
        <div
          className="p-2"
          style={{ width: '36%', borderRight: '1.5px solid #000000', fontSize: '11px' }}
        >
          <div className="fw-bold text-decoration-underline mb-1">Bill To :</div>
          <div className="fw-bold text-uppercase">{invoice.customerName}</div>
          <div className="text-secondary" style={{ whiteSpace: 'pre-line' }}>
            {invoice.billingAddress || 'Local Market, City Store'}
          </div>
          <div className="fw-bold mt-1 font-monospace">
            GST No: {invoice.customerGstin || '33AHZPD6371R3ZD'}
          </div>
        </div>

        {/* Column 3: Ship To */}
        <div className="p-2" style={{ width: '36%', fontSize: '11px' }}>
          <div className="fw-bold text-decoration-underline mb-1">Ship To :</div>
          <div className="fw-bold text-uppercase">{invoice.customerName}</div>
          <div className="text-secondary" style={{ whiteSpace: 'pre-line' }}>
            {invoice.shippingAddress || invoice.billingAddress || 'Local Cold Store Depot'}
          </div>
        </div>
      </div>

      {/* Shipping Details Bar */}
      <div
        className="p-1 px-2 fw-bold border-bottom"
        style={{
          borderColor: '#000000',
          backgroundColor: '#ffffff',
          fontSize: '11.5px',
        }}
      >
        Shipping Details : Supply Of Bulk Ice Creams
      </div>

      {/* Main Items Table */}
      <div className="table-responsive m-0 p-0">
        <table
          className="table m-0"
          style={{
            borderCollapse: 'collapse',
            width: '100%',
            fontSize: '11.5px',
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: '1.5px solid #000000',
                backgroundColor: '#f8fafc',
                fontWeight: 'bold',
                textAlign: 'center',
              }}
            >
              <th style={{ width: '5%', borderRight: '1px solid #000000', padding: '6px 4px' }}>S.No</th>
              <th style={{ width: '32%', borderRight: '1px solid #000000', padding: '6px 8px', textAlign: 'left' }}>Items Description</th>
              <th style={{ width: '13%', borderRight: '1px solid #000000', padding: '6px 4px' }}>HSN / SAC Code</th>
              <th style={{ width: '7%', borderRight: '1px solid #000000', padding: '6px 4px' }}>Qty</th>
              <th style={{ width: '8%', borderRight: '1px solid #000000', padding: '6px 4px' }}>Units</th>
              <th style={{ width: '9%', borderRight: '1px solid #000000', padding: '6px 6px', textAlign: 'right' }}>Rate</th>
              <th style={{ width: '11%', borderRight: '1px solid #000000', padding: '6px 6px', textAlign: 'right' }}>Amount</th>
              <th style={{ width: '9%', borderRight: '1px solid #000000', padding: '6px 6px', textAlign: 'right' }}>Tax @ 5%</th>
              <th style={{ width: '11%', padding: '6px 6px', textAlign: 'right' }}>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {(invoice.items || []).map((item, idx) => {
              const qty = Number(item.quantity) || 0;
              const rate = Number(item.rate) || 0;
              const lineTaxable = Number(item.taxableValue) || (qty * rate);
              const lineTax = (Number(item.cgstAmount) || 0) + (Number(item.sgstAmount) || 0) || (lineTaxable * 0.05);
              const lineTotal = Number(item.lineTotal) || (lineTaxable + lineTax);

              return (
                <tr key={item.id || idx} style={{ borderBottom: '1px solid #000000' }}>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #000000', padding: '6px 4px' }}>
                    {idx + 1}
                  </td>
                  <td style={{ borderRight: '1px solid #000000', padding: '6px 8px', fontWeight: '500' }}>
                    {item.description}
                  </td>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #000000', padding: '6px 4px', fontFamily: 'monospace' }}>
                    {item.hsnCode || '21050000'}
                  </td>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #000000', padding: '6px 4px', fontWeight: 'bold' }}>
                    {qty}
                  </td>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #000000', padding: '6px 4px' }}>
                    {item.unit || 'Nos'}
                  </td>
                  <td style={{ textAlign: 'right', borderRight: '1px solid #000000', padding: '6px 6px' }}>
                    {rate.toFixed(2)}
                  </td>
                  <td style={{ textAlign: 'right', borderRight: '1px solid #000000', padding: '6px 6px' }}>
                    {lineTaxable.toFixed(2)}
                  </td>
                  <td style={{ textAlign: 'right', borderRight: '1px solid #000000', padding: '6px 6px' }}>
                    {lineTax.toFixed(2)}
                  </td>
                  <td style={{ textAlign: 'right', padding: '6px 6px', fontWeight: 'bold' }}>
                    {lineTotal.toFixed(2)}
                  </td>
                </tr>
              );
            })}

            {/* Pad empty rows if fewer than 5 items for consistent format */}
            {Array.from({ length: Math.max(0, 5 - (invoice.items?.length || 0)) }).map((_, padIdx) => (
              <tr key={`pad-${padIdx}`} style={{ borderBottom: '1px solid #000000' }}>
                <td style={{ textAlign: 'center', borderRight: '1px solid #000000', padding: '10px 4px' }}>&nbsp;</td>
                <td style={{ borderRight: '1px solid #000000', padding: '10px 8px' }}>&nbsp;</td>
                <td style={{ borderRight: '1px solid #000000', padding: '10px 4px' }}>&nbsp;</td>
                <td style={{ borderRight: '1px solid #000000', padding: '10px 4px' }}>&nbsp;</td>
                <td style={{ borderRight: '1px solid #000000', padding: '10px 4px' }}>&nbsp;</td>
                <td style={{ borderRight: '1px solid #000000', padding: '10px 6px' }}>&nbsp;</td>
                <td style={{ borderRight: '1px solid #000000', padding: '10px 6px' }}>&nbsp;</td>
                <td style={{ borderRight: '1px solid #000000', padding: '10px 6px' }}>&nbsp;</td>
                <td style={{ padding: '10px 6px' }}>&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Notes & Summary Block */}
      <div className="d-flex border-bottom" style={{ borderColor: '#000000' }}>
        {/* Notes */}
        <div
          className="p-2"
          style={{ width: '40%', borderRight: '1.5px solid #000000', fontSize: '11.5px' }}
        >
          <strong>Notes : </strong> {invoice.notes || 'Thanks For Your Business'}
        </div>

        {/* Total Qty */}
        <div
          className="p-2 d-flex align-items-center justify-content-center"
          style={{ width: '22%', borderRight: '1.5px solid #000000', fontSize: '12px' }}
        >
          <strong>Total Qty : </strong> &nbsp;
          <span className="fw-bold">{totalQty} {primaryUnit}</span>
        </div>

        {/* Financial Totals Column */}
        <div className="p-0" style={{ width: '38%' }}>
          <table className="table m-0" style={{ fontSize: '11.5px', borderCollapse: 'collapse', width: '100%' }}>
            <tbody>
              <tr style={{ borderBottom: '1px solid #000000' }}>
                <td style={{ padding: '4px 8px', textAlign: 'right', fontWeight: 'bold' }}>Sub Total</td>
                <td style={{ padding: '4px 8px', textAlign: 'right', width: '45%' }}>
                  {subtotal.toFixed(2)}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #000000' }}>
                <td style={{ padding: '4px 8px', textAlign: 'right' }}>Round Off</td>
                <td style={{ padding: '4px 8px', textAlign: 'right' }}>
                  {roundOff >= 0 ? `+${roundOff.toFixed(2)}` : roundOff.toFixed(2)}
                </td>
              </tr>
              <tr style={{ borderBottom: '1.5px solid #000000' }}>
                <td style={{ padding: '4px 8px', textAlign: 'right' }}>Transport Charges</td>
                <td style={{ padding: '4px 8px', textAlign: 'right' }}>0.00</td>
              </tr>
              <tr style={{ backgroundColor: '#fcfcfc' }}>
                <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 'bold', fontSize: '12.5px' }}>
                  Grand Total
                </td>
                <td style={{ padding: '6px 8px', textAlign: 'right', fontWeight: 'bold', fontSize: '13px' }}>
                  ₹{grandTotalRounded.toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Total In Words Banner */}
      <div
        className="p-2 border-bottom text-center"
        style={{ borderColor: '#000000', backgroundColor: '#ffffff' }}
      >
        <div className="fw-bold" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
          Total In Words :
        </div>
        <div
          className="fw-bold mt-1"
          style={{ fontSize: '14px', letterSpacing: '0.2px' }}
        >
          {numberToWords(grandTotalRounded)}
        </div>
      </div>

      {/* Footer 3-Column Block (Bank & Terms | QR Code | Signatory) */}
      <div className="d-flex" style={{ minHeight: '135px' }}>
        {/* Left Column: Bank Details & Terms */}
        <div
          className="p-2"
          style={{ width: '48%', borderRight: '1.5px solid #000000', fontSize: '11px' }}
        >
          <div className="mb-2">
            <div><strong>Account Name : </strong> {companyName}</div>
            <div><strong>Name of Bank : </strong> {bankName}</div>
            <div><strong>A/c. No : </strong> <span className="font-monospace fw-bold">{bankAccount}</span></div>
            <div><strong>IFS Code : </strong> <span className="font-monospace fw-bold">{bankIfsc}</span></div>
          </div>

          <div className="border-top pt-1 mt-1" style={{ borderColor: '#000000', fontSize: '10px' }}>
            <div className="fw-bold text-decoration-underline mb-1">Terms & Conditions :</div>
            <ol className="ps-3 mb-0" style={{ lineHeight: '1.3' }}>
              <li>Goods Once Sold Will Not Be Take Back Or Exchanged.</li>
              <li>Expired (or) Complaints Goods Only Will Be Exchanged.</li>
              <li>We Abide By The Law Under Chennai Jurisdiction.</li>
            </ol>
          </div>
        </div>

        {/* Center Column: UPI Payment QR Code */}
        <div
          className="p-2 d-flex flex-column align-items-center justify-content-center text-center"
          style={{ width: '22%', borderRight: '1.5px solid #000000' }}
        >
          <div
            className="p-2 border rounded bg-white shadow-sm mb-1 d-flex flex-column align-items-center justify-content-center"
            style={{ width: '92px', height: '92px', borderColor: '#000000' }}
          >
            <QrCode size={70} strokeWidth={1.8} className="text-dark" />
          </div>
          <div className="fw-bold" style={{ fontSize: '10px', textTransform: 'uppercase' }}>
            QR Code For Payment
          </div>
        </div>

        {/* Right Column: Signatory */}
        <div
          className="p-2 d-flex flex-column justify-content-between text-center"
          style={{ width: '30%' }}
        >
          <div className="fw-bold" style={{ fontSize: '12px' }}>
            For {companyName}
          </div>

          {/* Signature Graphic */}
          <div className="my-2">
            <div
              style={{
                fontFamily: '"Brush Script MT", "Caveat", cursive, sans-serif',
                fontSize: '30px',
                color: '#1e3a8a',
                transform: 'rotate(-3deg)',
                display: 'inline-block',
                lineHeight: '1',
              }}
            >
              M. John Bosco
            </div>
          </div>

          <div className="fw-bold border-top pt-1" style={{ borderColor: '#000000', fontSize: '11px' }}>
            Authorized Signatory
          </div>
        </div>
      </div>
    </div>
  );
};

