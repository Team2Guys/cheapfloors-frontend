import React from 'react';
import {
  INVOICE_COMPANY,
  itemCountLabel,
  money,
  type InvoiceModel
} from './invoice-data';

/**
 * The paper invoice that travels with a delivery: the driver hands it over,
 * the customer checks the order against it and both sign at the bottom.
 *
 * It is a fixed-format document, so it does not follow the dashboard theme:
 * black on white with beige panels, on screen and on paper. The styles live
 * here as a scoped sheet rather than Tailwind utilities so the print rules sit
 * next to what they affect.
 */

const LOGO_SRC = '/assets/images/logo.png';

const styles = `
.inv-page {
  --inv-ink: #111111;
  --inv-muted: #555555;
  --inv-faint: #8a8580;
  --inv-line: #d9d4cc;
  --inv-panel: #f3efe8;
  --inv-panel-line: #e5dfd5;
  box-sizing: border-box;
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  padding: 44px 48px 40px;
  background: #ffffff;
  color: var(--inv-ink);
  font-family: var(--font-Inter), Inter, ui-sans-serif, system-ui, Arial, sans-serif;
  font-size: 12.5px;
  line-height: 1.45;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.inv-page *, .inv-page *::before, .inv-page *::after { box-sizing: inherit; }
.inv-page p { margin: 0; }

.inv-label {
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--inv-faint);
}

/* Header */
.inv-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding-bottom: 18px;
  border-bottom: 2px solid var(--inv-ink);
}
.inv-brand img { display: block; height: 48px; width: auto; }
.inv-brand p { margin-top: 12px; color: var(--inv-muted); font-size: 12px; }
.inv-title {
  margin: 0;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: 0.28em;
  line-height: 1;
  text-align: right;
}
.inv-meta {
  margin: 14px 0 0;
  display: grid;
  grid-template-columns: auto auto;
  gap: 4px 14px;
  justify-content: end;
  font-size: 12px;
}
.inv-meta dt { color: var(--inv-muted); text-align: right; }
.inv-meta dd { margin: 0; font-weight: 700; text-align: right; }

/* Parties */
.inv-parties {
  display: grid;
  grid-template-columns: 1.1fr 1.3fr 1fr;
  gap: 22px;
  padding: 18px 0 20px;
  border-bottom: 1px solid var(--inv-line);
}
.inv-parties .inv-label { margin-bottom: 8px; }
.inv-party-name { font-weight: 700; font-size: 14px; margin-bottom: 4px; }
.inv-party p { color: var(--inv-muted); overflow-wrap: anywhere; }
.inv-party .inv-party-name, .inv-party strong { color: var(--inv-ink); }
.inv-party-ship { margin-top: 8px; }
.inv-due {
  border: 1px solid var(--inv-panel-line);
  background: var(--inv-panel);
  padding: 14px 16px;
  text-align: right;
}
.inv-due .inv-label { margin-bottom: 6px; }
.inv-due-amount {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: 0.01em;
}
.inv-due-note { margin-top: 6px; font-size: 11.5px; color: var(--inv-muted); }

/* Lines */
.inv-table {
  width: 100%;
  margin-top: 18px;
  border-collapse: collapse;
  table-layout: fixed;
}
.inv-table thead th {
  background: var(--inv-ink);
  color: #ffffff;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-align: left;
  padding: 10px 12px;
}
.inv-table th.inv-num, .inv-table td.inv-num { text-align: right; }
.inv-table th.inv-qty, .inv-table td.inv-qty { text-align: center; white-space: nowrap; }
.inv-table tbody td {
  padding: 12px;
  vertical-align: top;
  border-bottom: 1px solid var(--inv-line);
}
.inv-table tbody tr:last-child td { border-bottom: 1px solid var(--inv-ink); }
.inv-item-name { font-weight: 700; font-size: 13.5px; }
.inv-specs {
  margin: 8px 0 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 3px 16px;
  color: var(--inv-muted);
  font-size: 11.5px;
}
.inv-specs span { color: var(--inv-ink); }
.inv-amount { font-weight: 700; }

/* Totals */
.inv-totals-wrap { display: flex; justify-content: flex-end; }
.inv-totals {
  width: 320px;
  margin: 8px 0 0;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 16px;
  padding: 10px 12px 0 0;
  font-size: 12.5px;
}
.inv-totals dt { color: var(--inv-muted); }
.inv-totals dd { margin: 0; text-align: right; }
.inv-totals .inv-strong { color: var(--inv-ink); font-weight: 700; }
.inv-totals .inv-grand-dt, .inv-totals .inv-grand-dd {
  margin-top: 4px;
  padding-top: 12px;
  border-top: 2px solid var(--inv-ink);
  font-size: 15px;
  font-weight: 700;
  color: var(--inv-ink);
}

/* Terms */
.inv-terms {
  margin-top: 24px;
  border: 1px solid var(--inv-panel-line);
  background: var(--inv-panel);
  padding: 14px 18px;
  break-inside: avoid;
}
.inv-terms .inv-label { margin-bottom: 8px; }
.inv-terms ol { margin: 0; padding-left: 18px; font-size: 11.5px; color: #2b2b2b; list-style: decimal; }
.inv-terms li { margin: 0 0 3px; }
.inv-terms li strong { color: var(--inv-ink); }

/* Signatures */
.inv-sign {
  margin-top: 22px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  break-inside: avoid;
}
.inv-sign-box { border: 1px solid var(--inv-line); padding: 14px 16px 16px; }
.inv-sign-box .inv-label { margin-bottom: 14px; }
.inv-sign-line {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 30px;
  margin-top: 8px;
  border-bottom: 1.5px solid var(--inv-ink);
  color: var(--inv-muted);
  font-size: 11.5px;
}

/* Footer */
.inv-foot {
  margin-top: 80px;
  padding-top: 14px;
  border-top: 1px solid var(--inv-line);
  display: flex;
  justify-content: space-between;
  gap: 24px;
  color: var(--inv-muted);
  font-size: 11.5px;
}
.inv-foot .inv-right { text-align: right; }

@media (max-width: 640px) {
  .inv-page { padding: 24px 18px; }
  .inv-parties { grid-template-columns: 1fr; }
  .inv-due { text-align: left; }
  .inv-specs, .inv-sign { grid-template-columns: 1fr; }
  .inv-foot { flex-direction: column; }
  .inv-foot .inv-right { text-align: left; }
}

@page { size: A4; margin: 12mm; }
@media print {
  .inv-page { max-width: none; padding: 0; font-size: 12px; }
  .inv-foot { margin-top: 48px; }
}
`;

const CURRENCY = INVOICE_COMPANY.currency;

const InvoiceDocument: React.FC<{ invoice: InvoiceModel }> = ({ invoice }) => (
  <article className="inv-page" aria-label={`Invoice ${invoice.number}`}>
    <style dangerouslySetInnerHTML={{ __html: styles }} />

    <header className="inv-head">
      <div className="inv-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LOGO_SRC} alt={INVOICE_COMPANY.name} />
        <p>
          {INVOICE_COMPANY.phone} &nbsp;·&nbsp; {INVOICE_COMPANY.website}
        </p>
      </div>

      <div>
        <h1 className="inv-title">INVOICE</h1>
        <dl className="inv-meta">
          <dt>Invoice No.</dt>
          <dd>{invoice.number}</dd>
          <dt>Invoice Date</dt>
          <dd>{invoice.date}</dd>
          <dt>Order No.</dt>
          <dd>{invoice.orderNumber}</dd>
          <dt>Currency</dt>
          <dd>{invoice.currency}</dd>
        </dl>
      </div>
    </header>

    <section className="inv-parties">
      <div className="inv-party">
        <p className="inv-label">Billed to</p>
        <p className="inv-party-name">{invoice.customer.name}</p>
        {invoice.customer.phone && <p>{invoice.customer.phone}</p>}
        {invoice.customer.email && <p>{invoice.customer.email}</p>}
      </div>

      <div className="inv-party">
        <p className="inv-label">Delivery address</p>
        {invoice.deliveryLines.length === 0 ? (
          <p>—</p>
        ) : (
          invoice.deliveryLines.map((line) => <p key={line}>{line}</p>)
        )}
        <p className="inv-party-ship">
          Shipping: <strong>{invoice.shipping}</strong>
        </p>
      </div>

      <div className="inv-due">
        <p className="inv-label">Amount due</p>
        <p className="inv-due-amount">
          {CURRENCY} {money(invoice.total)}
        </p>
        <p className="inv-due-note">{invoice.balanceNote}</p>
      </div>
    </section>

    <table className="inv-table">
      <colgroup>
        <col />
        <col style={{ width: '96px' }} />
        <col style={{ width: '96px' }} />
        <col style={{ width: '112px' }} />
      </colgroup>
      <thead>
        <tr>
          <th>Product &amp; specification</th>
          <th className="inv-qty">Qty</th>
          <th className="inv-num">Unit</th>
          <th className="inv-num">Amount</th>
        </tr>
      </thead>
      <tbody>
        {invoice.lines.length === 0 ? (
          <tr>
            <td colSpan={4}>This order has no line items.</td>
          </tr>
        ) : (
          invoice.lines.map((line) => (
            <tr key={line.key}>
              <td>
                <p className="inv-item-name">{line.name}</p>
                {line.specs.length > 0 && (
                  <dl className="inv-specs">
                    {line.specs.map((spec) => (
                      <div key={spec.label}>
                        {spec.value !== undefined ? (
                          <>
                            {spec.label}: <span>{spec.value}</span>
                          </>
                        ) : (
                          spec.label
                        )}
                      </div>
                    ))}
                  </dl>
                )}
              </td>
              <td className="inv-qty">{line.quantityLabel}</td>
              <td className="inv-num">{money(line.unitPrice)}</td>
              <td className="inv-num inv-amount">{money(line.amount)}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>

    <div className="inv-totals-wrap">
      <dl className="inv-totals">
        <dt>Subtotal ({itemCountLabel(invoice.itemCount, invoice.isFreeSample)})</dt>
        <dd>{money(invoice.subtotal)}</dd>
        <dt>Shipment</dt>
        <dd>{invoice.shipment > 0 ? money(invoice.shipment) : 'Free'}</dd>
        <dt>Payment status</dt>
        <dd className="inv-strong">{invoice.paymentLabel}</dd>
        {invoice.paymentMethod && (
          <>
            <dt>Payment method</dt>
            <dd>{invoice.paymentMethod}</dd>
          </>
        )}
        <dt className="inv-grand-dt">Total</dt>
        <dd className="inv-grand-dd">
          {CURRENCY} {money(invoice.total)}
        </dd>
      </dl>
    </div>

    <section className="inv-terms">
      <p className="inv-label">Terms &amp; conditions</p>
      <ol>
        {invoice.terms.map((term, index) => {
          // The first clause is the one the driver relies on, so its lead-in
          // is set bold.
          const dash = index === 0 ? term.indexOf(' — ') : -1;
          return (
            <li key={index}>
              {dash > 0 ? (
                <>
                  <strong>{term.slice(0, dash)}</strong>
                  {term.slice(dash)}
                </>
              ) : (
                term
              )}
            </li>
          );
        })}
      </ol>
    </section>

    <section className="inv-sign">
      <div className="inv-sign-box">
        <p className="inv-label">Received &amp; checked by customer</p>
        <div className="inv-sign-line">Name</div>
        <div className="inv-sign-line">Signature</div>
      </div>
      <div className="inv-sign-box">
        <p className="inv-label">Delivered by</p>
        <div className="inv-sign-line">Name</div>
        <div className="inv-sign-line">Signature</div>
      </div>
    </section>

    <footer className="inv-foot">
      <div>
        <p>Thank you for your order with {INVOICE_COMPANY.name}.</p>
        <p>
          Support: {INVOICE_COMPANY.phone} (WhatsApp) &nbsp;·&nbsp;{' '}
          {INVOICE_COMPANY.email}
        </p>
      </div>
      <div className="inv-right">
        <p>
          {INVOICE_COMPANY.name} · {INVOICE_COMPANY.location}
        </p>
        <p>Invoice {invoice.number}</p>
      </div>
    </footer>
  </article>
);

export default InvoiceDocument;
