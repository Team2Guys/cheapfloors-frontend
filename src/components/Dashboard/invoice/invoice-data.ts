/**
 * Everything the delivery invoice prints, derived from an order record.
 *
 * The invoice is not stored: its number, date and every line are worked out
 * from the order each time, so one exists for every order, past and future,
 * and it can never drift from the order it belongs to.
 *
 * The backend builds the same invoice as a PDF for the finance and purchasing
 * copies of the order email (cheapfloor-backend src/utils/invoice.ts); keep
 * the two in step so the printed page and the PDF say the same thing.
 *
 * Cheap Floors charges no VAT, so there is no tax line anywhere: every price
 * is shown as charged and subtotal + shipment is the total.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
// products is a JSON column written by the storefront checkout.

export type InvoiceOrder = {
  orderId?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  city?: string | null;
  emirate?: string | null;
  country?: string | null;
  products?: any[] | null;
  shipmentFee?: number | null;
  totalPrice?: number | null;
  shippingMethod?: { name?: string | null } | null;
  paymentStatus?: boolean | null;
  success?: boolean | null;
  orderStatus?: string | null;
  isfreesample?: boolean | string | null;
  transactionDate?: string | null;
  checkoutDate?: string | null;
  pay_methodType?: string | null;
  cardLastDigits?: number | null;
};

export const INVOICE_COMPANY = {
  name: 'Cheap Floors',
  phone: '+971 50 597 4385',
  email: 'cs@cheapfloors.ae',
  website: 'www.cheapfloors.ae',
  location: 'Dubai, UAE',
  currency: 'AED'
};

const text = (value: unknown): string =>
  typeof value === 'string'
    ? value.trim()
    : value == null
      ? ''
      : String(value).trim();

const number = (value: unknown): number | null => {
  const parsed =
    typeof value === 'number' ? value : parseFloat(String(value ?? ''));
  return Number.isFinite(parsed) ? parsed : null;
};

const round2 = (value: number): number => Math.round(value * 100) / 100;

/** Collapses the checkout's " , " spacing and stray trailing commas. */
const tidyAddressLine = (value: unknown): string =>
  text(value)
    .replace(/\s*,\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/(^,\s*)|(,\s*$)/g, '')
    .trim();

/** "INV-CF10001". */
export const invoiceNumber = (order: InvoiceOrder): string =>
  `INV-${text(order.orderId) || 'DRAFT'}`;

/** The payment moment when there was one, otherwise when checkout began. */
export const invoiceDateIso = (order: InvoiceOrder): string | null =>
  order.transactionDate || order.checkoutDate || null;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * "15 Sep 2026", on the Dubai clock so the server and browser agree. The
 * month comes from a fixed list because engines disagree on "Sep"/"Sept".
 */
export const formatInvoiceDate = (iso?: string | null): string => {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dubai',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric'
  }).formatToParts(date);
  const read = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? '';
  const month = MONTHS[Number(read('month')) - 1] ?? read('month');
  return `${read('day')} ${month} ${read('year')}`;
};

export const money = (value?: number | null): string =>
  (typeof value === 'number' && Number.isFinite(value)
    ? value
    : 0
  ).toLocaleString('en-AE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

/** "52.5" shows as "52.50"; whole numbers stay whole. */
const quantityNumber = (value: number): string =>
  Number.isInteger(value) ? String(value) : value.toFixed(2);

/**
 * Shows a UAE number as "+971 55 894 8145". The checkout stores whatever the
 * customer typed, so the digits are normalised first. Anything that is not a
 * 9-digit UAE number is returned as typed rather than guessed at.
 */
export const formatPhone = (value: unknown): string => {
  const raw = text(value);
  if (!raw) return '';
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('00971')) digits = digits.slice(5);
  else if (digits.startsWith('971')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length !== 9) return raw;
  return `+971 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
};

export const customerName = (order: InvoiceOrder): string =>
  [text(order.firstName), text(order.lastName)].filter(Boolean).join(' ');

/** Street line first, then "City, Emirate, Country" with repeats removed. */
export const addressLines = (order: InvoiceOrder): string[] => {
  const street = tidyAddressLine(order.address);
  const locality: string[] = [];
  for (const part of [order.city, order.emirate, order.country].map(text)) {
    if (
      part &&
      part.toLowerCase() !== 'other' &&
      !locality.some((seen) => seen.toLowerCase() === part.toLowerCase())
    ) {
      locality.push(part);
    }
  }
  return [street, locality.join(', ')].filter(Boolean);
};

/** "Standard Shipping · Dubai" — the service and the emirate it goes to. */
export const shippingSummary = (order: InvoiceOrder): string => {
  const label = text(order.shippingMethod?.name) || 'Standard Shipping';
  const emirate = text(order.emirate);
  return emirate ? `${label} · ${emirate}` : label;
};

export type SpecLine = { label: string; value?: string };

export type InvoiceLine = {
  key: string;
  name: string;
  /** What the quantity counts: "52.50 m²", "3 pcs", "1". */
  quantityLabel: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  specs: SpecLine[];
};

export const isAccessory = (item: any): boolean => {
  const category = text(item?.category).toLowerCase();
  return category === 'accessories' || category === 'accessory';
};

const colourOf = (item: any): string => {
  const name = text(item?.selectedColor?.colorName);
  const code = text(item?.selectedColor?.color);
  if (name && code && name.toLowerCase() !== code.toLowerCase()) {
    return `${name} (${code})`;
  }
  return name || code;
};

/**
 * One order item as invoice lines. Flooring is sold by area, so its line is
 * the area at the price per m²; installation, when it was added, is its own
 * line so each row's quantity × unit price is its amount. Accessories are
 * sold by the piece. A free sample is one sample piece at no charge.
 */
export const invoiceLines = (
  item: any,
  index: number,
  isFreeSample = false
): InvoiceLine[] => {
  const key = String(item?.id ?? index);
  const name = text(item?.name) || 'Product';
  const colour = colourOf(item);

  if (isFreeSample) {
    const specs: SpecLine[] = [{ label: 'Sample piece' }];
    if (colour) specs.unshift({ label: 'Colour', value: colour });
    return [
      {
        key: `${key}-${index}`,
        name,
        quantityLabel: '1',
        quantity: 1,
        unitPrice: 0,
        amount: 0,
        specs
      }
    ];
  }

  if (isAccessory(item)) {
    const pieces = Math.max(1, Math.round(number(item?.requiredBoxes) ?? 1));
    const unitPrice = number(item?.price) ?? number(item?.pricePerBox) ?? 0;
    const amount = number(item?.totalPrice) ?? unitPrice * pieces;
    const specs: SpecLine[] = [];
    if (colour) specs.push({ label: 'Colour', value: colour });
    specs.push({ label: 'Accessory' });
    return [
      {
        key: `${key}-${index}`,
        name,
        quantityLabel: `${pieces} ${pieces === 1 ? 'pc' : 'pcs'}`,
        quantity: pieces,
        unitPrice,
        amount: round2(amount),
        specs
      }
    ];
  }

  const area = Math.max(0, number(item?.squareMeter) ?? 0);
  const unitPrice = number(item?.price) ?? 0;
  const installation =
    item?.addInstallation === true
      ? Math.max(0, number(item?.installationCost) ?? 0)
      : 0;
  const charged = number(item?.totalPrice) ?? unitPrice * area + installation;
  const boxes = Math.round(number(item?.requiredBoxes) ?? 0);

  const specs: SpecLine[] = [];
  if (colour) specs.push({ label: 'Colour', value: colour });
  if (boxes > 0) specs.push({ label: 'Boxes', value: String(boxes) });
  if (item?.isClearance) specs.push({ label: 'Clearance bundle' });
  specs.push({
    label: 'Installation',
    value: installation > 0 ? 'Included' : 'Not included'
  });

  const lines: InvoiceLine[] = [
    {
      key: `${key}-${index}`,
      name,
      quantityLabel: `${quantityNumber(area)} m²`,
      quantity: area,
      unitPrice,
      amount: round2(charged - installation),
      specs
    }
  ];

  if (installation > 0) {
    lines.push({
      key: `${key}-${index}-installation`,
      name: `Installation — ${name}`,
      quantityLabel: `${quantityNumber(area)} m²`,
      quantity: area,
      unitPrice: area > 0 ? round2(installation / area) : installation,
      amount: round2(installation),
      specs: []
    });
  }

  return lines;
};

export type PaymentState = 'paid' | 'free' | 'pending' | 'failed' | 'cancelled';

const isFreeSampleOrder = (order: InvoiceOrder): boolean =>
  order.isfreesample === true || order.isfreesample === 'true';

export const paymentState = (order: InvoiceOrder): PaymentState => {
  const stage = text(order.orderStatus).toLowerCase();
  if (stage === 'cancel' || stage === 'canceled' || stage === 'cancelled')
    return 'cancelled';
  if (isFreeSampleOrder(order) && !number(order.totalPrice)) return 'free';
  if (order.paymentStatus) return 'paid';
  if (order.success === false) return 'failed';
  return 'pending';
};

export const PAYMENT_LABEL: Record<PaymentState, string> = {
  paid: 'Paid',
  free: 'Free',
  pending: 'Pending',
  failed: 'Failed',
  cancelled: 'Cancelled'
};

/** The small line under the amount in the "Amount due" box. */
export const BALANCE_NOTE: Record<PaymentState, string> = {
  paid: 'Paid · no balance due',
  free: 'Free sample · no charge',
  pending: 'Payment pending · due before delivery',
  failed: 'Payment failed · due before delivery',
  cancelled: 'Order cancelled'
};

const BASE_TERMS = [
  'Please check your order properly at the time of delivery — count the boxes and inspect the product, colour and packaging in front of the delivery agent. Any damage, shortage or discrepancy must be reported at the time of delivery; claims raised later cannot be accepted.',
  'Quantities are supplied for the area confirmed by the customer at the time of ordering. Unused items in their original packaging can be returned within 7 days of delivery, in line with the Cheap Floors return and refund policy.',
  'Warranty cover is as stated for each product and excludes damage from misuse, incorrect installation or normal wear.',
  'Installation is the customer’s responsibility unless an installation line appears on this invoice.',
  'Slight variation in shade and pattern between production batches and screen images is normal and is not considered a defect.'
];

const PAYMENT_TERM: Record<PaymentState, string> = {
  paid: 'Prices are in UAE Dirhams. This invoice confirms full payment received; no balance is due.',
  free: 'Prices are in UAE Dirhams. This is a free sample order; no payment is due.',
  pending:
    'Prices are in UAE Dirhams. The amount due must be settled before or on delivery.',
  failed:
    'Prices are in UAE Dirhams. The amount due must be settled before or on delivery.',
  cancelled:
    'Prices are in UAE Dirhams. This order has been cancelled; any payment made will be refunded.'
};

/** "Credit Card ···· 4242" when the gateway reported it, else null. */
export const paymentMethodLabel = (order: InvoiceOrder): string | null => {
  const type = text(order.pay_methodType);
  if (!type) return null;
  const last = text(order.cardLastDigits);
  return last ? `${type} ···· ${last}` : type;
};

/** "1 item", "3 items", "2 samples" — the count in the subtotal label. */
export const itemCountLabel = (
  count: number,
  isFreeSample: boolean
): string => {
  const noun = isFreeSample ? 'sample' : 'item';
  return `${count} ${noun}${count === 1 ? '' : 's'}`;
};

export type InvoiceModel = {
  number: string;
  date: string;
  orderNumber: string;
  currency: string;
  customer: { name: string; phone: string; email: string };
  deliveryLines: string[];
  shipping: string;
  lines: InvoiceLine[];
  itemCount: number;
  subtotal: number;
  shipment: number;
  total: number;
  payment: PaymentState;
  paymentLabel: string;
  paymentMethod: string | null;
  balanceNote: string;
  isFreeSample: boolean;
  terms: string[];
};

/** Builds the whole printable invoice from one order record. */
export const buildInvoice = (order: InvoiceOrder): InvoiceModel => {
  const payment = paymentState(order);
  const isFreeSample = isFreeSampleOrder(order);
  const items = Array.isArray(order.products) ? order.products : [];
  const lines = items.flatMap((item, index) =>
    invoiceLines(item, index, isFreeSample)
  );
  const subtotal = round2(lines.reduce((sum, line) => sum + line.amount, 0));
  const shipment = number(order.shipmentFee) ?? 0;
  const total = number(order.totalPrice) ?? subtotal + shipment;

  return {
    number: invoiceNumber(order),
    date: formatInvoiceDate(invoiceDateIso(order)),
    orderNumber: text(order.orderId) || '—',
    currency: INVOICE_COMPANY.currency,
    customer: {
      name: customerName(order) || 'Customer',
      phone: formatPhone(order.phone),
      email: text(order.email)
    },
    deliveryLines: addressLines(order),
    shipping: shippingSummary(order),
    lines,
    itemCount: items.length,
    subtotal,
    shipment,
    total,
    payment,
    paymentLabel: PAYMENT_LABEL[payment],
    paymentMethod: paymentMethodLabel(order),
    balanceNote: BALANCE_NOTE[payment],
    isFreeSample,
    terms: [...BASE_TERMS, PAYMENT_TERM[payment]]
  };
};
