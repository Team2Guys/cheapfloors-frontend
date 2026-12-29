// What CCAvenue accepts in the billing details it is sent. It checks them
// before showing the card page: one value it does not accept and the customer
// is sent back with "Invalid", unable to pay (orders CF10390 and CF10391).
// Each check returns the exact message to show under the field, or null.
//
//   name     letters and spaces, 60 (first and last name together)
//   area     letters and spaces, 30
//   address  letters, numbers, spaces and # , ( ) / . - , 150
//
// The backend cleans the same fields again before sending them
// (cheapfloors-backend src/sales-products/ccavenue-billing.ts).

export const NAME_MAX = 60;
export const AREA_MAX = 30;
export const ADDRESS_MAX = 150;

/** The value the Area dropdown holds when the customer types their own. */
export const OTHER_AREA = 'Other';

const LETTERS = /[A-Za-z ]/;
const ADDRESS_CHARACTERS = /[A-Za-z0-9 #,()/.-]/;

const CHARACTER_NAMES: Record<string, string> = {
  "'": "apostrophes (')",
  '\u2018': "apostrophes (')",
  '\u2019': "apostrophes (')",
  '`': "apostrophes (')",
  '"': 'quotation marks (")',
  '\u201c': 'quotation marks (")',
  '\u201d': 'quotation marks (")',
  ',': 'commas (,)',
  '.': 'full stops (.)',
  '-': 'hyphens (-)',
  '\u2013': 'long dashes (\u2013)',
  '\u2014': 'long dashes (\u2014)',
  '(': 'brackets ( )',
  ')': 'brackets ( )',
  '/': 'slashes (/)',
  '&': 'the & sign',
  '@': 'the @ sign',
  '#': 'the # sign'
};

/** One space between words, none at the ends. */
export const tidy = (value?: string | null): string =>
  (value ?? '').replace(/\s+/g, ' ').trim();

const describe = (character: string): string => {
  if (CHARACTER_NAMES[character]) return CHARACTER_NAMES[character];
  if (/\d/.test(character)) return 'numbers';
  return `"${character}"`;
};

const list = (items: string[]): string =>
  items.length < 2
    ? items.join('')
    : `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;

const characterProblem = (
  label: string,
  value: string,
  allowed: RegExp,
  allowedText: string
): string | null => {
  const refused = [...value].filter((character) => !allowed.test(character));
  if (refused.length === 0) return null;
  // Arabic, Cyrillic, accented letters: naming each one would not help.
  if (refused.some((character) => /\p{L}/u.test(character)))
    return `${label} must be in English letters (A to Z), without accents.`;
  const names = [...new Set(refused.map(describe))].slice(0, 4);
  return `${label} cannot have ${list(names)}. Please use only ${allowedText}`;
};

const problems = (...found: (string | null)[]): string | null =>
  found.filter(Boolean).join(' ') || null;

export const nameProblem = (
  label: string,
  value?: string | null
): string | null =>
  characterProblem(label, tidy(value), LETTERS, 'letters and spaces.');

export const fullNameLengthProblem = (
  firstName?: string | null,
  lastName?: string | null
): string | null => {
  const { length } = tidy(`${firstName ?? ''} ${lastName ?? ''}`);
  return length > NAME_MAX
    ? `First and last name together are ${length} characters. The limit is ${NAME_MAX}, please shorten them.`
    : null;
};

export const areaProblem = (value?: string | null): string | null => {
  const area = tidy(value);
  return problems(
    area.length > AREA_MAX
      ? `Area is ${area.length} characters. The limit is ${AREA_MAX}, please shorten it and put the rest in Address.`
      : null,
    characterProblem('Area', area, LETTERS, 'letters and spaces.')
  );
};

export const addressProblem = (value?: string | null): string | null => {
  const address = tidy(value);
  return problems(
    address.length > ADDRESS_MAX
      ? `Address is ${address.length} characters. The limit is ${ADDRESS_MAX}, please move extra details to Additional Information.`
      : null,
    characterProblem(
      'Address',
      address,
      ADDRESS_CHARACTERS,
      'letters, numbers, spaces and these signs: # , ( ) / . -'
    )
  );
};
