import dayjs from 'dayjs';

export const formatCurrency = (amount: number | undefined | null): string => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (dateStr: string | undefined | null): string => {
  if (!dateStr) return '-';
  return dayjs(dateStr).format('DD MMM YYYY');
};

export const formatDateTime = (dateStr: string | undefined | null): string => {
  if (!dateStr) return '-';
  return dayjs(dateStr).format('DD MMM YYYY, hh:mm A');
};

export const formatQuantity = (qty: number | undefined | null, unit: string = ''): string => {
  if (qty === undefined || qty === null || isNaN(qty)) return `0 ${unit}`.trim();
  return `${new Intl.NumberFormat('en-IN').format(qty)} ${unit}`.trim();
};

export const getStatusBadgeClass = (status: string): string => {
  const s = status.toUpperCase();
  if (['ACTIVE', 'COMPLETED', 'RECEIVED', 'PAID', 'ACCEPTED', 'CONFIRMED', 'DISPATCHED'].includes(s)) {
    return 'badge-status-success';
  }
  if (['PARTIALLY_RECEIVED', 'PARTIALLY_PAID', 'PARTIALLY_DISPATCHED', 'AGING', 'FLAVOR_ALLOCATION', 'IN_PROCESSING', 'INCOMPLETE'].includes(s)) {
    return 'badge-status-warning';
  }
  if (['DRAFT', 'PLANNED', 'PENDING_APPROVAL', 'ORDERED', 'READY_FOR_DISPATCH'].includes(s)) {
    return 'badge-status-info';
  }
  if (['INACTIVE', 'CANCELLED', 'REJECTED', 'UNPAID', 'OVERDUE'].includes(s)) {
    return 'badge-status-danger';
  }
  return 'badge-status-secondary';
};

export const numberToWords = (num: number | undefined | null): string => {
  if (num === undefined || num === null || isNaN(num) || num === 0) return 'Rupees Zero Only';

  const a = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen'
  ];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const inWords = (n: number): string => {
    let str = '';
    if (n >= 10000000) {
      str += inWords(Math.floor(n / 10000000)) + ' Crore ';
      n %= 10000000;
    }
    if (n >= 100000) {
      str += inWords(Math.floor(n / 100000)) + ' Lakh ';
      n %= 100000;
    }
    if (n >= 1000) {
      str += inWords(Math.floor(n / 1000)) + ' Thousand ';
      n %= 1000;
    }
    if (n >= 100) {
      str += inWords(Math.floor(n / 100)) + ' Hundred ';
      n %= 100;
    }
    if (n > 0) {
      if (n < 20) {
        str += a[n] + ' ';
      } else {
        str += b[Math.floor(n / 10)] + ' ' + a[n % 10] + ' ';
      }
    }
    return str.trim();
  };

  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);

  let result = 'Rupees ' + inWords(rupees);
  if (paise > 0) {
    result += ' and ' + inWords(paise) + ' Paise';
  }
  return result + ' Only';
};

