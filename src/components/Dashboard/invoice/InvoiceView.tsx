'use client';

import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import { FiArrowLeft, FiPrinter } from 'react-icons/fi';
import InvoiceDocument from './InvoiceDocument';
import { buildInvoice, type InvoiceOrder } from './invoice-data';

/**
 * Full-page view of one order's delivery invoice, outside the sidebar frame so
 * what is on screen is what comes out of the printer. "Print / Save as PDF"
 * uses the browser's own dialog, which offers both a printer and a PDF file.
 */

const toolbarStyles = `
@media print {
  .inv-toolbar { display: none !important; }
  .inv-screen { padding: 0 !important; background: #ffffff !important; min-height: 0 !important; }
  .inv-sheet { border: 0 !important; box-shadow: none !important; }
}
`;

const InvoiceView = ({
  order,
  backHref
}: {
  order: InvoiceOrder | null;
  backHref: string;
}) => {
  const invoice = useMemo(() => (order ? buildInvoice(order) : null), [order]);

  // The browser names a saved PDF after the tab, so the tab is named after
  // the invoice while it is open.
  useEffect(() => {
    if (!invoice) return;
    const previous = document.title;
    document.title = `${invoice.number} · Cheap Floors`;
    return () => {
      document.title = previous;
    };
  }, [invoice]);

  return (
    <div className="dash-root inv-screen min-h-screen bg-dash-canvas pb-10 text-dash-ink">
      <style dangerouslySetInnerHTML={{ __html: toolbarStyles }} />

      <div className="inv-toolbar sticky top-0 z-10 border-b border-dash-line bg-dash-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-[820px] flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-lg border border-dash-line bg-dash-surface px-3 py-2 text-sm font-medium text-dash-ink transition-colors hover:bg-dash-sunken"
          >
            <FiArrowLeft className="size-4" /> Back to orders
          </Link>

          <div className="flex items-center gap-3">
            {invoice && (
              <span className="hidden text-13 text-dash-muted sm:inline">
                {invoice.number} · {invoice.customer.name}
              </span>
            )}
            <button
              type="button"
              disabled={!invoice}
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-dash-accent px-3 py-2 text-sm font-semibold text-dash-accent-ink transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              <FiPrinter className="size-4" /> Print / Save as PDF
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[820px] px-0 pt-6 sm:px-4">
        {invoice ? (
          <div className="inv-sheet shadow-sm sm:rounded-xl sm:border sm:border-dash-line">
            <InvoiceDocument invoice={invoice} />
          </div>
        ) : (
          <p className="mx-4 rounded-xl border border-dash-line bg-dash-surface px-3 py-2.5 text-dash-muted sm:mx-0">
            This order could not be found, so there is no invoice to show.
          </p>
        )}
      </div>
    </div>
  );
};

export default InvoiceView;
