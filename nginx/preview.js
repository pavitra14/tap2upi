// Fills in the link preview of a pay page: "Pay ₹250 to Asha Rao". Chat apps
// read these tags without running the page's own script, so the server has to
// write them. Runs inside nginx (njs). Everything comes from the address of
// the page and nothing is stored.
//
// The name is text a stranger typed. It must never get out of the tag it's in.

const ID = /^\/([a-z0-9][a-z0-9._-]{1,255}@[a-z][a-z0-9.-]{1,63})(?:\/(\d{1,7}(?:\.\d{1,2})?))?\/?$/i;
const ID_ALONE = /^[a-z0-9][a-z0-9._-]{1,255}@[a-z][a-z0-9.-]{1,63}$/i;
const AMOUNT = /^\d{1,7}(\.\d{1,2})?$/;

function decode(value) {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '));
  } catch (e) {
    return '';
  }
}

function param(query, name) {
  const parts = (query || '').split('&');
  for (let i = 0; i < parts.length; i++) {
    const at = parts[i].indexOf('=');
    if (at > 0 && parts[i].slice(0, at) === name) return decode(parts[i].slice(at + 1));
  }
  return '';
}

/** One tidy line: no control or text-direction characters, no runs of spaces, at most 60 characters. */
function tidy(text) {
  const line = text
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(line).slice(0, 60).join('');
}

function escapeHtml(text) {
  return text.replace(/[&<>"'`]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
}

/** 125000 → 1,25,000, and 99.5 → 99.50 */
function rupees(amount) {
  const parts = String(Number(amount)).split('.');
  const whole = parts[0].length > 3
    ? parts[0].slice(0, -3).replace(/\B(?=(\d\d)+$)/g, ',') + ',' + parts[0].slice(-3)
    : parts[0];
  return '₹' + whole + (parts[1] ? '.' + (parts[1] + '0').slice(0, 2) : '');
}

/** The preview title for a page address, escaped and ready to go inside a tag. */
function titleFor(path, query) {
  let id = '';
  let amount = '';
  let name = '';
  const short = decode(path.replace(/\+/g, '%2B')).match(ID);
  if (short) {
    id = short[1];
    amount = short[2] || '';
    name = param(query, 'n');
  } else {
    id = param(query, 'pa').trim();
    amount = param(query, 'am').trim();
    name = param(query, 'pn');
    if (!ID_ALONE.test(id)) return 'Pay with UPI';
  }
  if (/\.ifsc\.npci$/i.test(id)) id = 'a bank account'; // never show an account number
  const who = tidy(name) || id.toLowerCase();
  const sum = AMOUNT.test(amount) && Number(amount) > 0 ? rupees(amount) : '';
  return escapeHtml(sum ? 'Pay ' + sum + ' to ' + who : 'Pay ' + who + ' with UPI');
}

/** For js_set in nginx.conf. */
function title(r) {
  const uri = r.variables.request_uri;
  const at = uri.indexOf('?');
  return titleFor(at < 0 ? uri : uri.slice(0, at), at < 0 ? '' : uri.slice(at + 1));
}

export default { title, titleFor };
