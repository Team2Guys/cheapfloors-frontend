import { FindUs } from 'data/data';
import { IAppointment } from 'types/types';

/**
 * Lead sources for the dashboard home, worked out on the server from the
 * appointment requests so no names, emails or phones reach the browser, only
 * counts.
 *
 * What an appointment request stores today:
 * - "Customer said": findUs, the optional "How did you find us?" select on
 *   the measurement and installation forms (data/data.ts FindUs).
 * - "Tracked": nothing. A request records no referrer, UTM or first visit,
 *   and no time it was made (preferredDate is the visit the customer asked
 *   for), so the card can only show all-time counts.
 */

export type AppointmentKind = 'measurement' | 'installation';

export interface LeadSourceCounts {
  /** Requests per form. */
  total: Record<AppointmentKind, number>;
  /** "How did you find us?" answers per form, by label; blanks are left out. */
  customerSaid: Record<AppointmentKind, Record<string, number>>;
}

// The GraphQL enum names the backend returns for Appointment.AppointsType.
const KIND_BY_TYPE: Record<string, AppointmentKind> = {
  APPOINTMENTS: 'measurement',
  INSTALLATIONS: 'installation'
};

// Option values as stored, shown with their form label (plus the brand's own
// spelling of TikTok).
const LABELS: Record<string, string> = {
  ...Object.fromEntries(FindUs.map((option) => [option.value, option.label])),
  Tiktok: 'TikTok'
};

const labelOf = (value: string) => LABELS[value] ?? value.slice(0, 40);

export const toLeadSourceCounts = (
  appointments: Pick<IAppointment, 'AppointsType' | 'findUs'>[]
): LeadSourceCounts => {
  const counts: LeadSourceCounts = {
    total: { measurement: 0, installation: 0 },
    customerSaid: { measurement: {}, installation: {} }
  };

  for (const appointment of appointments) {
    const kind = KIND_BY_TYPE[appointment.AppointsType];
    if (!kind) continue;
    counts.total[kind] += 1;

    const answer = (appointment.findUs ?? '').trim();
    if (!answer) continue;
    const label = labelOf(answer);
    counts.customerSaid[kind][label] = (counts.customerSaid[kind][label] ?? 0) + 1;
  }

  return counts;
};
