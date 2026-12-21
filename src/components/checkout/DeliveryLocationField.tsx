'use client';
import { useState } from 'react';
import { ErrorMessage, useFormikContext } from 'formik';
import { FiMapPin } from 'react-icons/fi';
import { isGoogleMapsLink, mapsLinkFromCoordinates } from 'lib/deliveryLocation';

type Status =
  | { kind: 'idle' }
  | { kind: 'locating' }
  | { kind: 'pinned'; accuracy: number }
  | { kind: 'error'; message: string };

const FIELD = 'deliveryLocation';

// Optional delivery pin for the checkout form. The customer can share the
// device's current location (one tap) or paste a Google Maps link; either way
// the form holds a Google Maps link. Nothing here submits or leaves the page,
// so the rest of the form keeps what was typed.
const DeliveryLocationField = () => {
  const { values, setFieldValue, setFieldTouched } = useFormikContext<{
    deliveryLocation?: string;
  }>();
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const value = values.deliveryLocation ?? '';

  const useCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus({
        kind: 'error',
        message:
          'This browser cannot share a location. You can paste a Google Maps link instead.'
      });
      return;
    }
    setStatus({ kind: 'locating' });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const link = mapsLinkFromCoordinates(
          position.coords.latitude,
          position.coords.longitude
        );
        if (!link) {
          setStatus({
            kind: 'error',
            message:
              'We could not read your location. You can paste a Google Maps link instead.'
          });
          return;
        }
        setFieldValue(FIELD, link);
        setStatus({ kind: 'pinned', accuracy: position.coords.accuracy });
      },
      (error) => {
        setStatus({
          kind: 'error',
          message:
            error.code === error.PERMISSION_DENIED
              ? 'Location access is blocked for this site. Allow it in your browser, or paste a Google Maps link instead.'
              : error.code === error.TIMEOUT
                ? 'Finding your location took too long. Try again, or paste a Google Maps link instead.'
                : 'We could not find your location. Try again, or paste a Google Maps link instead.'
        });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const validLink = isGoogleMapsLink(value);

  return (
    <div className="flex flex-col mb-1">
      <label htmlFor={FIELD} className="text-14 font-medium font-inter">
        Location Pin{' '}
        <span className="font-normal text-gray-500">(optional)</span>
      </label>
      <p className="text-12 text-gray-500 mt-0.5">
        Share a pin so our driver can find you without calling. It is only used
        to deliver your order.
      </p>

      <div className="mt-2 flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={status.kind === 'locating'}
          className="h-11 shrink-0 px-4 rounded-lg bg-primary text-black text-14 font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition disabled:opacity-60 disabled:cursor-wait"
        >
          <FiMapPin className="size-4" />
          {status.kind === 'locating'
            ? 'Finding your location…'
            : 'Use my current location'}
        </button>
        <input
          id={FIELD}
          name={FIELD}
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="or paste a Google Maps link"
          value={value}
          onChange={(e) => {
            setFieldValue(FIELD, e.target.value);
            setStatus({ kind: 'idle' });
          }}
          onBlur={() => setFieldTouched(FIELD, true)}
          className="p-2 rounded-lg border border-gray-300 h-11 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary w-full min-w-0 placeholder:text-14 placeholder:font-medium placeholder:text-[#0000003D]"
        />
      </div>

      <div aria-live="polite" className="text-13 mt-1.5">
        {status.kind === 'error' && (
          <p className="text-red-500">{status.message}</p>
        )}
        {status.kind !== 'error' && validLink && (
          <p className="text-[#008000] flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              {status.kind === 'pinned'
                ? `Location pinned${
                    status.accuracy > 100
                      ? ` (accurate to about ${Math.round(status.accuracy)} m, please check it)`
                      : ''
                  }.`
                : 'Location link added.'}
            </span>
            <a
              href={value.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="underline text-black"
            >
              Check on map
            </a>
            <button
              type="button"
              className="underline text-black"
              onClick={() => {
                setFieldValue(FIELD, '');
                setStatus({ kind: 'idle' });
              }}
            >
              Remove
            </button>
          </p>
        )}
      </div>
      <ErrorMessage
        name={FIELD}
        component="div"
        className="text-red-500 text-sm"
      />
    </div>
  );
};

export default DeliveryLocationField;
