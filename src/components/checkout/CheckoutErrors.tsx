'use client';
import { useEffect, useRef } from 'react';
import { useFormikContext } from 'formik';
import { readCheckoutDraft, type CheckoutPath } from 'lib/checkoutDraft';

// Top to bottom, as the fields appear on the page.
const FIELD_ORDER = [
  'firstName',
  'lastName',
  'email',
  'phone',
  'country',
  'emirate',
  'city',
  'otherCity',
  'address',
  'deliveryLocation',
  'terms'
];

const goToField = (name: string) => {
  const field = document.querySelector<HTMLElement>(
    `[data-field="${name}"], [name="${name}"]`
  );
  field?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  field?.focus({ preventScroll: true });
};

// Sits above the pay button. When pressing it finds something to correct, this
// lists exactly what and takes the customer to the first one: on a phone the
// fields are far above the button. It also refills the form after a payment
// that did not go through.
const CheckoutErrors = ({ path }: { path: CheckoutPath }) => {
  const { values, errors, submitCount, isSubmitting, setValues, setTouched } =
    useFormikContext<Record<string, unknown>>();
  const wasSubmitting = useRef(false);

  const found = FIELD_ORDER.filter((name) => errors[name]);

  useEffect(() => {
    const draft = readCheckoutDraft(path);
    if (!draft) return;
    setValues({ ...values, ...draft });
    // Shows straight away what is wrong with a field, if anything is.
    setTouched(Object.fromEntries(FIELD_ORDER.map((name) => [name, true])));
  }, []);

  useEffect(() => {
    if (wasSubmitting.current && !isSubmitting && found.length > 0)
      goToField(found[0]);
    wasSubmitting.current = isSubmitting;
  }, [isSubmitting]);

  if (submitCount === 0 || found.length === 0) return null;

  return (
    <div
      role="alert"
      className="mb-3 rounded-lg border border-red-500 bg-red-50 p-3 text-14"
    >
      <p className="font-semibold text-red-600">
        Please correct {found.length === 1 ? 'this' : `these ${found.length}`}{' '}
        before payment:
      </p>
      <ul className="mt-1 list-disc pl-5 space-y-1 text-red-600">
        {found.map((name) => (
          <li key={name}>
            <button
              type="button"
              className="text-left underline align-top"
              onClick={() => goToField(name)}
            >
              {String(errors[name])}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CheckoutErrors;
