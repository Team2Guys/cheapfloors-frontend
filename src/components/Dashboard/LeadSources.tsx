'use client';
import React, { useState } from 'react';

export interface LeadSourceRow {
  label: string;
  count: number;
}

export interface LeadSourceView {
  rows: LeadSourceRow[];
  /** A line under the rows, e.g. how many requests left the answer blank. */
  note?: string;
  /** Shown in place of the rows when there are none. */
  empty: { title: string; body?: string };
}

const VIEWS = [
  { key: 'tracked', label: 'Tracked' },
  { key: 'customerSaid', label: 'Customer said' }
] as const;

type ViewKey = (typeof VIEWS)[number]['key'];

const SourceRows = ({ view }: { view: LeadSourceView }) => {
  const rows = [...view.rows]
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  if (!rows.length) {
    return (
      <div className="flex min-h-[180px] flex-col items-center justify-center px-4 py-6 text-center">
        <p className="text-sm font-medium text-dash-ink">{view.empty.title}</p>
        {view.empty.body && (
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-dash-muted">{view.empty.body}</p>
        )}
      </div>
    );
  }

  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const max = rows[0].count;

  return (
    <>
      <ul className="space-y-5">
        {rows.map((row) => (
          <li key={row.label}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 truncate text-sm font-semibold text-dash-ink" title={row.label}>
                {row.label}
              </span>
              <span className="shrink-0 text-[13px] tabular-nums text-dash-muted">
                {row.count.toLocaleString('en-AE')} ({Math.round((row.count / total) * 100)}%)
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-dash-sunken">
              <div
                className="h-full rounded-full bg-indigo-500 dark:bg-indigo-400"
                style={{ width: `${Math.max(2, (row.count / max) * 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
      {view.note && <p className="mt-5 text-xs text-dash-muted">{view.note}</p>}
    </>
  );
};

/**
 * Where leads came from, two ways: the source recorded automatically
 * (Tracked) and what the customer picked themselves (Customer said).
 */
const LeadSources = ({
  description,
  tracked,
  customerSaid,
  className = ''
}: {
  description: string;
  tracked: LeadSourceView;
  customerSaid: LeadSourceView;
  className?: string;
}) => {
  const views: Record<ViewKey, LeadSourceView> = { tracked, customerSaid };
  // Open on the first view that has something to show.
  const [active, setActive] = useState<ViewKey>(
    tracked.rows.some((row) => row.count > 0) || !customerSaid.rows.some((row) => row.count > 0)
      ? 'tracked'
      : 'customerSaid'
  );

  return (
    <section className={`rounded-xl border border-dash-line bg-dash-surface ${className}`}>
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-dash-line px-5 py-4">
        <div className="min-w-[11rem] flex-1">
          <h3 className="text-[15px] font-semibold text-dash-ink">Lead sources</h3>
          <p className="mt-0.5 text-xs text-dash-muted">{description}</p>
        </div>
        <div
          role="tablist"
          aria-label="Lead source view"
          className="inline-flex shrink-0 rounded-lg bg-dash-sunken p-0.5"
        >
          {VIEWS.map((view) => (
            <button
              key={view.key}
              type="button"
              role="tab"
              aria-selected={active === view.key}
              onClick={() => setActive(view.key)}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                active === view.key
                  ? 'bg-dash-surface text-dash-ink shadow-sm'
                  : 'text-dash-muted hover:text-dash-ink'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>
      </header>
      <div className="p-5" role="tabpanel">
        <SourceRows view={views[active]} />
      </div>
    </section>
  );
};

export default LeadSources;
