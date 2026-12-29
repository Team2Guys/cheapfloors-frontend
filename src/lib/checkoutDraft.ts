// The checkout form as it was when the customer left for the payment page, so
// a payment that fails brings them back to a filled-in form to correct, not an
// empty one. sessionStorage: this tab only, gone when it closes, and removed
// once the payment succeeds.

const KEY = 'checkoutDraft';
const PATHS = ['/checkout', '/freesample-checkout'] as const;

export type CheckoutPath = (typeof PATHS)[number];
type Draft = { path: CheckoutPath; values: Record<string, unknown> };

const read = (): Draft | null => {
  try {
    const draft = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    return PATHS.includes(draft?.path) && typeof draft.values === 'object'
      ? draft
      : null;
  } catch {
    return null;
  }
};

export const saveCheckoutDraft = (path: CheckoutPath, values: object) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ path, values }));
  } catch {
    // Storage full or blocked: the payment must still go ahead.
  }
};

export const readCheckoutDraft = (path: CheckoutPath) => {
  const draft = read();
  return draft?.path === path ? draft.values : null;
};

/** The checkout to go back to after a failed payment. */
export const lastCheckoutPath = (): CheckoutPath => read()?.path ?? '/checkout';

export const clearCheckoutDraft = () => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
};
