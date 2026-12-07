import type { LeadSourceView } from 'components/Dashboard/LeadSources';
import type { AppointmentKind, LeadSourceCounts } from './lead-sources';

const count = (value: number) => value.toLocaleString('en-AE');

/**
 * The two views of the Lead sources card, for the appointment forms this
 * admin may see (measurement, installation or both).
 */
export const appointmentLeadViews = (
  counts: LeadSourceCounts,
  kinds: AppointmentKind[]
): { tracked: LeadSourceView; customerSaid: LeadSourceView } => {
  const total = kinds.reduce((sum, kind) => sum + counts.total[kind], 0);
  const said = new Map<string, number>();
  for (const kind of kinds) {
    for (const [label, value] of Object.entries(counts.customerSaid[kind])) {
      said.set(label, (said.get(label) ?? 0) + value);
    }
  }
  const answered = [...said.values()].reduce((sum, value) => sum + value, 0);
  const blank = total - answered;

  return {
    // Nothing is recorded automatically on an appointment request yet.
    tracked: {
      rows: [],
      empty: {
        title: total ? 'Not recorded yet' : 'No appointment requests yet',
        body: total
          ? 'Appointment requests don’t store where the visitor came from (referrer, UTM or first visit), so there is nothing to count here. Customer said shows what customers picked in the form.'
          : undefined
      }
    },
    customerSaid: {
      rows: [...said].map(([label, value]) => ({ label, count: value })),
      note:
        answered && blank
          ? `Based on ${count(answered)} of ${count(total)} requests; ${count(blank)} left “How did you find us?” blank.`
          : undefined,
      empty: {
        title: total ? 'No answers yet' : 'No appointment requests yet',
        body: total
          ? `None of the ${count(total)} requests answered “How did you find us?”.`
          : undefined
      }
    }
  };
};
