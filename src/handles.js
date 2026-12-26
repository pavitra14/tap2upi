/**
 * UPI handles (the part after the "@"), the apps that give them out and the
 * bank that runs them. Used by the /handles page and the "Did you mean" hint.
 *
 * Every row comes from an official list. See CONTRIBUTING.md to add or fix one.
 * The list is always behind, so nothing may ever block a handle that isn't here.
 */
export const HANDLE_SOURCES = Object.freeze({
  npci: {
    name: 'NPCI, third-party apps on UPI',
    url: 'https://npci.org.in/what-we-do/upi/3rd-party-apps',
    checked: '2026-12-26',
    note: 'The copy we could read has no date and may be a year or more old.',
  },
  yes: {
    name: 'Yes Bank, UPI third-party app list',
    url: 'https://www.yes.bank.in/sites/web/content/published/api/v1.1/assets/CONTAAC3CB6743B9444D808FE95D786AE093/native/upi_tpap_website_v1.pdf?download=false',
    checked: '2026-12-26',
  },
  bhim: { name: 'BHIM, frequently asked questions', url: 'https://www.bhimupi.org.in/faq-s.html', checked: '2026-12-26' },
  federal: { name: 'Federal Bank, UPI', url: 'https://federal.bank.in/upi', checked: '2026-12-26' },
});

const rows = [
  // handle, app, bank, source
  ['okaxis', 'Google Pay', 'Axis Bank', 'npci'],
  ['okhdfcbank', 'Google Pay', 'HDFC Bank', 'npci'],
  ['okicici', 'Google Pay', 'ICICI Bank', 'npci'],
  ['oksbi', 'Google Pay', 'State Bank of India', 'npci'],
  ['ybl', 'PhonePe', 'Yes Bank', 'npci'],
  ['ibl', 'PhonePe', 'ICICI Bank', 'npci'],
  ['axl', 'PhonePe', 'Axis Bank', 'npci'],
  ['ptaxis', 'Paytm', 'Axis Bank', 'npci'],
  ['pthdfc', 'Paytm', 'HDFC Bank', 'npci'],
  ['ptsbi', 'Paytm', 'State Bank of India', 'npci'],
  ['ptyes', 'Paytm', 'Yes Bank', 'npci'],
  ['paytm', 'Paytm (older IDs)', 'Yes Bank', 'npci'],
  ['upi', 'BHIM', 'Your own bank', 'bhim'],
  ['axisb', 'CRED', 'Axis Bank', 'npci'],
  ['yescred', 'CRED', 'Yes Bank', 'yes'],
  ['apl', 'Amazon Pay', 'Axis Bank', 'npci'],
  ['yapl', 'Amazon Pay', 'Yes Bank', 'npci'],
  ['rapl', 'Amazon Pay', 'RBL Bank', 'npci'],
  ['waicici', 'WhatsApp', 'ICICI Bank', 'npci'],
  ['waaxis', 'WhatsApp', 'Axis Bank', 'npci'],
  ['wahdfcbank', 'WhatsApp', 'HDFC Bank', 'npci'],
  ['wasbi', 'WhatsApp', 'State Bank of India', 'npci'],
  ['superyes', 'super.money', 'Yes Bank', 'yes'],
  ['naviaxis', 'Navi', 'Axis Bank', 'npci'],
  ['nyes', 'Navi', 'Yes Bank', 'yes'],
  ['yesg', 'Groww', 'Yes Bank', 'npci'],
  ['jupiteraxis', 'Jupiter', 'Axis Bank', 'npci'],
  ['sliceaxis', 'slice', 'Axis Bank', 'npci'],
  ['goaxb', 'Kiwi', 'Axis Bank', 'npci'],
  ['yespop', 'POPclub', 'Yes Bank', 'yes'],
  ['yesfam', 'FamApp', 'Yes Bank', 'yes'],
  ['oneyes', 'OneCard', 'Yes Bank', 'yes'],
  ['fkaxis', 'Flipkart', 'Axis Bank', 'npci'],
  ['tapicici', 'Tata Neu', 'ICICI Bank', 'npci'],
  ['ikwik', 'MobiKwik', 'HDFC Bank', 'npci'],
  ['pingpay', 'Samsung Pay', 'Axis Bank', 'npci'],
  ['abfspay', 'Bajaj Finserv, Bajaj Markets', 'Axis Bank', 'npci'],
  ['bpyes', 'Bajaj Finserv', 'Yes Bank', 'yes'],
  ['icici', 'WhatsApp, Goibibo, MakeMyTrip', 'ICICI Bank', 'npci'],
  ['idfcbank', 'Fave, Ultracash', 'IDFC FIRST Bank', 'npci'],
  ['abcdicici', 'Aditya Birla Capital Digital', 'ICICI Bank', 'npci'],
  ['niyoicici', 'Niyo Global', 'ICICI Bank', 'npci'],
  ['shriramhdfcbank', 'Shriram One', 'HDFC Bank', 'npci'],
  ['timecosmos', 'Timepay', 'Cosmos Co-operative Bank', 'npci'],
  ['seyes', 'SalarySe', 'Yes Bank', 'yes'],
  ['yescurie', 'Curie Money', 'Yes Bank', 'yes'],
  ['pnyes', 'PayNearby Saathi', 'Yes Bank', 'yes'],
  ['fbyes', 'Fibe', 'Yes Bank', 'yes'],
  ['mlyes', 'Multipl', 'Yes Bank', 'yes'],
  ['smyes', 'Snapmint', 'Yes Bank', 'yes'],
  ['jpyes', 'Jumpp', 'Yes Bank', 'yes'],
  ['fbl', 'Federal Bank', 'Federal Bank', 'federal'],
];

/** @type {ReadonlyArray<{handle: string, app: string, bank: string, source: string}>} */
export const HANDLES = Object.freeze(rows.map(([handle, app, bank, source]) => Object.freeze({ handle, app, bank, source })));

/**
 * Handles that exist but aren't in an official list we could read, so they stay
 * off the page. They're here only to stop a wrong hint, such as turning
 * "hdfcbank" into "idfcbank".
 */
const NOT_A_SLIP = new Set([
  'hdfcbank', 'axisbank', 'kotak', 'kotak811', 'barodampay', 'centralbank', 'indus', 'indie', 'equitas', 'airtel',
  'finobank', 'postbank', 'slicepay', 'inhdfc', 'mvhdfc', 'fifederal', 'jarunity', 'kphdfc', 'rmrbl', 'freoicici',
  'zoicici', 'freecharge', 'bpunity', 'trans',
]);

/**
 * Suggest a known handle for one that looks like a typing slip, such as "okaxs".
 * Returns null for known handles and for ones that aren't close to anything.
 *
 * Short handles are skipped: there are too many real three and four letter
 * ones that differ by a letter.
 *
 * @param {string} upiId  "asha@okaxs"
 * @returns {string|null} "asha@okaxis"
 */
export function suggestUpiId(upiId) {
  const m = String(upiId ?? '').trim().toLowerCase().match(/^([^@\s]+)@([a-z0-9]+)$/);
  if (!m || m[2].length < 5) return null;
  if (NOT_A_SLIP.has(m[2]) || HANDLES.some((h) => h.handle === m[2])) return null;
  const close = HANDLES.filter((h) => h.handle.length >= 5 && isOneSlipAway(m[2], h.handle));
  return close.length === 1 ? `${m[1]}@${close[0].handle}` : null;
}

/** One letter missing, added, wrong, or two neighbours swapped. */
function isOneSlipAway(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const restA = a.slice(i);
  const restB = b.slice(i);
  return restA.slice(1) === restB // extra letter
    || restA === restB.slice(1) // missing letter
    || restA.slice(1) === restB.slice(1) // wrong letter
    || (restA.length > 1 && restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2)); // swapped
}
