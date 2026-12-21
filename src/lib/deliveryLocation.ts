// The delivery pin a customer can share at checkout. It is always a Google
// Maps link: built from the browser's coordinates, or pasted by the customer.
// The backend applies the same rules again before storing it
// (cheapfloors-backend src/sales-products/delivery-location.ts).

const GOOGLE_MAPS_HOSTS = [
  'maps.app.goo.gl',
  'goo.gl',
  'maps.google.com',
  'www.google.com',
  'google.com',
  'www.google.ae',
  'google.ae',
  'maps.google.ae'
];

/** A Google Maps link for a point, or null when it is not on the globe. */
export const mapsLinkFromCoordinates = (
  latitude: number,
  longitude: number
): string | null => {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
};

/** True for an https link to Google Maps (full, short or shared). */
export const isGoogleMapsLink = (value?: string | null): boolean => {
  if (!value || value.length > 500) return false;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:') return false;
    if (url.username || url.password) return false;
    const host = url.hostname.toLowerCase();
    if (!GOOGLE_MAPS_HOSTS.includes(host)) return false;
    // google.com hosts much more than Maps; goo.gl only its /maps short links.
    if (host === 'maps.app.goo.gl' || host.startsWith('maps.')) return true;
    return url.pathname === '/maps' || url.pathname.startsWith('/maps/');
  } catch {
    return false;
  }
};
