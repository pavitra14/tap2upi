/**
 * tap2upi — build UPI payment links that open a UPI app.
 *
 * Zero dependencies. Works in browsers, Node, Deno and Bun.
 * Follows the NPCI UPI linking format: upi://pay?pa=…&pn=…&am=…&cu=INR&tn=…
 *
 * @module tap2upi
 */

/**
 * UPI apps that can be opened directly on iOS.
 * iOS has no shared handler for upi://, so each app needs its own scheme.
 * Android does not need these: upi:// opens the system app chooser.
 *
 * @type {ReadonlyArray<{id: string, name: string, iosPrefix: string}>}
 */
export const UPI_APPS = Object.freeze([
  { id: 'gpay', name: 'Google Pay', iosPrefix: 'tez://upi/pay' },
  { id: 'phonepe', name: 'PhonePe', iosPrefix: 'phonepe://pay' },
  { id: 'paytm', name: 'Paytm', iosPrefix: 'paytmmp://upi/pay' },
  { id: 'bhim', name: 'BHIM', iosPrefix: 'bhim://upi/pay' },
  { id: 'cred', name: 'CRED', iosPrefix: 'credpay://upi/pay' },
]);

/** Longest note most UPI apps accept without trimming. */
export const MAX_NOTE_LENGTH = 50;

/** Longest payee name we pass on. Apps show roughly this much. */
export const MAX_NAME_LENGTH = 60;

/** Most suggested amounts a pay page shows. */
export const MAX_AMOUNT_OPTIONS = 4;

const UPI_ID_RE = /^[a-z0-9][a-z0-9._-]{1,255}@[a-z][a-z0-9.-]{1,63}$/i;
const AMOUNT_RE = /^\d{1,7}(\.\d{1,2})?$/;

/**
 * Is this a well-formed UPI ID (also called a VPA), like `asha@okaxis`?
 * This checks the shape only. It cannot tell whether the ID exists.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidUpiId(value) {
  return typeof value === 'string' && UPI_ID_RE.test(value.trim());
}

/**
 * Turn user input into the amount format UPI apps expect.
 * Accepts "250", "250.5", "₹ 1,250.00". Returns "" for empty input.
 *
 * @param {unknown} value
 * @returns {string|null} "250", "250.50", "" when empty, or null when invalid.
 */
export function normalizeAmount(value) {
  if (value === undefined || value === null) return '';
  const raw = String(value).replace(/[₹,\s]/g, '').replace(/^rs\.?/i, '');
  if (raw === '') return '';
  if (!AMOUNT_RE.test(raw)) return null;
  const n = Number(raw);
  if (!(n > 0)) return null;
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

/**
 * Turn "50, 100, ₹200" into suggested amounts: ["50", "100", "200"].
 * Accepts a string or an array. Drops duplicates, keeps the given order.
 *
 * @param {unknown} value
 * @returns {string[]|null} [] when empty, or null when any amount is invalid or there are too many.
 */
export function normalizeAmountOptions(value) {
  if (value === undefined || value === null || value === '') return [];
  const parts = (Array.isArray(value) ? value : String(value).split(/[,;|]|\s{2,}/))
    .map((v) => String(v).trim())
    .filter(Boolean);
  const out = [];
  for (const p of parts) {
    const n = normalizeAmount(p);
    if (!n) return null;
    if (!out.includes(n)) out.push(n);
  }
  return out.length > MAX_AMOUNT_OPTIONS ? null : out;
}

/**
 * Format an amount for people: 1250 → "1,250", 99.5 → "99.50" (Indian grouping).
 *
 * @param {string|number} amount
 * @returns {string}
 */
export function formatAmount(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '';
  return n.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Encode a value for a UPI query string.
 * Spaces become %20 (some apps show a literal "+"), and "@" stays readable.
 *
 * @param {string} value
 * @returns {string}
 */
function encode(value) {
  return encodeURIComponent(value).replace(/%40/g, '@');
}

/**
 * @typedef {Object} PaymentRequest
 * @property {string} pa  Payee UPI ID, for example "asha@okaxis". Required.
 * @property {string} pn  Payee name shown in the app. Required.
 * @property {string|number} [am]  Amount in rupees. Leave out to let the payer type it.
 * @property {string} [tn]  Note shown to both people, up to 50 characters.
 * @property {string[]} [ao]  Suggested amounts the payer can tap, when no amount is set. Not sent to UPI apps.
 * @property {string} [cu]  Currency. UPI only supports "INR".
 * @property {string} [mc]  Merchant category code, for merchant UPI IDs only.
 * @property {string} [tr]  Transaction reference, for merchant UPI IDs only.
 */

/**
 * Check a payment request and return the cleaned values plus any problems.
 *
 * @param {Partial<PaymentRequest>} input
 * @returns {{ ok: boolean, value: PaymentRequest, errors: Record<string, string> }}
 */
export function validatePayment(input = {}) {
  const errors = {};
  const pa = String(input.pa ?? '').trim().toLowerCase();
  const pn = String(input.pn ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH);
  const tn = String(input.tn ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_NOTE_LENGTH);
  const am = normalizeAmount(input.am);
  const ao = normalizeAmountOptions(input.ao);

  if (!pa) errors.pa = 'Enter your UPI ID, like name@okaxis.';
  else if (!isValidUpiId(pa)) errors.pa = 'A UPI ID looks like name@bank, for example asha@okaxis.';
  if (!pn) errors.pn = 'Enter the name people should see when they pay.';
  if (am === null) errors.am = 'Use a number with up to two decimals, like 250 or 99.50.';
  if (ao === null) errors.ao = `Use up to ${MAX_AMOUNT_OPTIONS} amounts separated by commas, like 50, 100, 200.`;

  /** @type {PaymentRequest} */
  const value = { pa, pn, cu: 'INR' };
  if (am) value.am = am;
  if (tn) value.tn = tn;
  if (!am && ao && ao.length) value.ao = ao;
  if (input.mc) value.mc = String(input.mc).trim();
  if (input.tr) value.tr = String(input.tr).trim();

  return { ok: Object.keys(errors).length === 0, value, errors };
}

/**
 * Build the query part of a UPI link, in the order apps expect.
 *
 * @param {PaymentRequest} request
 * @returns {string} "pa=…&pn=…&am=…&cu=INR&tn=…"
 */
export function upiQuery(request) {
  const order = ['pa', 'pn', 'mc', 'tr', 'am', 'cu', 'tn'];
  const r = { cu: 'INR', ...request };
  return order
    .filter((k) => r[k] !== undefined && r[k] !== '')
    .map((k) => `${k}=${encode(String(r[k]))}`)
    .join('&');
}

/**
 * The standard UPI link. On Android it opens a chooser of every UPI app.
 *
 * @param {PaymentRequest} request
 * @returns {string} "upi://pay?…"
 */
export function upiLink(request) {
  return `upi://pay?${upiQuery(request)}`;
}

/**
 * A link that opens one specific UPI app. Needed on iOS.
 *
 * @param {string} appId  One of the ids in {@link UPI_APPS}.
 * @param {PaymentRequest} request
 * @returns {string}
 */
export function appLink(appId, request) {
  const app = UPI_APPS.find((a) => a.id === appId);
  if (!app) throw new Error(`Unknown UPI app "${appId}". Use one of: ${UPI_APPS.map((a) => a.id).join(', ')}`);
  return `${app.iosPrefix}?${upiQuery(request)}`;
}

/**
 * The https link to share, for example on Linktree. It opens the Tap2Upi pay page.
 *
 * @param {PaymentRequest} request
 * @param {string} [base] Where the pay page lives. Defaults to the public instance.
 * @returns {string}
 */
export function payPageLink(request, base = 'https://tap2upi.pavitra.dev/pay') {
  return `${base}?${payQuery(request)}`;
}

/**
 * The query string a pay page link carries: pa, pn, am, tn and ao.
 *
 * @param {PaymentRequest} request
 * @returns {string}
 */
export function payQuery(request) {
  const keep = ['pa', 'pn', 'am', 'tn', 'ao'];
  return keep
    .filter((k) => request[k] !== undefined && request[k] !== '' && !(Array.isArray(request[k]) && !request[k].length))
    .map((k) => `${k}=${Array.isArray(request[k]) ? request[k].map(encode).join(',') : encode(String(request[k]))}`)
    .join('&');
}

/**
 * A short, readable link that needs no database: the UPI ID and amount go in
 * the path, the name, note and suggested amounts in short query keys.
 *
 *   https://tap2upi.pavitra.dev/asha@okaxis
 *   https://tap2upi.pavitra.dev/asha@okaxis/250?n=Asha+Rao&t=Chai
 *   https://tap2upi.pavitra.dev/asha@okaxis?n=Asha+Rao&o=50,100,200
 *
 * The name is left out when it's the same as the UPI ID.
 *
 * @param {PaymentRequest} request
 * @param {string} [base] Site root. Defaults to the public instance.
 * @returns {string}
 */
export function shortLink(request, base = 'https://tap2upi.pavitra.dev') {
  let link = `${base.replace(/\/$/, '')}/${request.pa}`;
  if (request.am) link += `/${request.am}`;
  const params = new URLSearchParams();
  if (request.pn && request.pn !== request.pa) params.set('n', request.pn);
  if (request.tn) params.set('t', request.tn);
  if (!request.am && Array.isArray(request.ao) && request.ao.length) params.set('o', request.ao.join(','));
  const qs = params.toString().replace(/%2C/g, ',');
  return qs ? `${link}?${qs}` : link;
}

const SHORT_PATH_RE = /^\/([a-z0-9][a-z0-9._-]{1,255}@[a-z][a-z0-9.-]{1,63})(?:\/(\d{1,7}(?:\.\d{1,2})?))?\/?$/i;

/**
 * Read a payment request from a short link's path and query.
 * Returns null when the path isn't a short link.
 *
 * @param {string} pathname  location.pathname, like "/asha@okaxis/250"
 * @param {string} [search]  location.search, like "?n=Asha+Rao"
 * @returns {Partial<PaymentRequest>|null}
 */
export function parseShortLink(pathname, search = '') {
  let path;
  try {
    path = decodeURIComponent(String(pathname || ''));
  } catch {
    return null;
  }
  const m = path.match(SHORT_PATH_RE);
  if (!m) return null;
  const params = new URLSearchParams(String(search || '').replace(/^\?/, ''));
  const out = { pa: m[1].toLowerCase(), pn: params.get('n') || m[1].toLowerCase() };
  if (m[2]) out.am = m[2];
  if (params.get('t')) out.tn = params.get('t');
  if (params.get('o')) out.ao = params.get('o');
  return out;
}

/**
 * Read a payment request from a pay page URL's query string or hash.
 *
 * @param {string} search  location.search or location.hash
 * @returns {Partial<PaymentRequest>}
 */
export function parsePayParams(search) {
  const params = new URLSearchParams(String(search || '').replace(/^[?#]/, ''));
  const out = {};
  for (const k of ['pa', 'pn', 'am', 'tn', 'ao']) {
    const v = params.get(k);
    if (v !== null) out[k] = v;
  }
  return out;
}

/**
 * Rough platform check, used to pick which buttons to show.
 *
 * @param {string} userAgent
 * @param {number} [maxTouchPoints] navigator.maxTouchPoints, to spot iPads that report as Mac.
 * @returns {'ios'|'android'|'desktop'}
 */
export function detectPlatform(userAgent = '', maxTouchPoints = 0) {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  if (/macintosh/i.test(userAgent) && maxTouchPoints > 1) return 'ios';
  return 'desktop';
}

/**
 * Up to two initials for an avatar: "Asha Rao" → "AR".
 *
 * @param {string} name
 * @returns {string}
 */
export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '₹';
  const first = [...parts[0]][0] ?? '';
  const last = parts.length > 1 ? [...parts[parts.length - 1]][0] ?? '' : '';
  return (first + last).toUpperCase();
}
