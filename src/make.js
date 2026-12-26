import {
  bankAccountId, detectPlatform, formatAmount, parseBankAccountId, parsePayParams, payQuery,
  privatePayLink, shortLink, upiLink, validateBankAccount, validatePayment,
} from './lib/upi.js';
import { suggestUpiId } from './handles.js';
import { qrPng, qrSvg } from './qr.js';
import { copy, toast } from './ui.js';

const $ = (id) => document.getElementById(id);
const form = $('form');
const input = Object.fromEntries(['pa', 'account', 'ifsc', 'pn', 'am', 'tn', 'ao'].map((id) => [id, $(id)]));
const result = $('result');
const linkOut = $('link');
const qrBox = $('qr');
const preview = $('preview');
const buttons = { copy: $('copy-link'), qr: $('download-qr'), share: $('share'), open: $('open-link') };
const segButtons = [...document.querySelectorAll('.segmented button')];

const example = JSON.parse(form.dataset.example);
const qrPlaceholder = qrBox.innerHTML;
const btnStyle = 'display:inline-block;padding:12px 20px;border-radius:12px;background:#e9a51c;color:#241800;font:600 16px/1.2 system-ui,sans-serif;text-decoration:none';
const touched = new Set();

let payee = 'upi'; // or 'bank'
let previewPlatform = detectPlatform(navigator.userAgent, navigator.maxTouchPoints) === 'android' ? 'android' : 'ios';
let current = null;
let previewTimer;

/* ---------- What the form says ---------- */

function readForm() {
  const rest = { pn: input.pn.value, am: input.am.value, tn: input.tn.value, ao: input.ao.value };
  if (payee === 'upi') return validatePayment({ pa: input.pa.value, ...rest });
  const bank = validateBankAccount({ account: input.account.value, ifsc: input.ifsc.value });
  const pa = bank.ok ? bankAccountId(bank.value.account, bank.value.ifsc) : '';
  const { value, errors } = validatePayment({ pa, ...rest });
  delete errors.pa;
  Object.assign(errors, bank.errors);
  return { ok: Object.keys(errors).length === 0, value, errors };
}

/** A bank account number stays after the "#", where servers can't see it. */
const linkFor = (req) => (parseBankAccountId(req.pa) ? privatePayLink(req, `${location.origin}/pay`) : shortLink(req, location.origin));

/* ---------- Showing it ---------- */

function render() {
  const { ok, value, errors } = readForm();

  for (const [id, el] of Object.entries(input)) {
    const err = $(`${id}-error`);
    if (!err) continue;
    const show = errors[id] && (touched.has(id) || (['am', 'ao'].includes(id) && el.value));
    err.hidden = !show;
    err.textContent = show ? errors[id] : '';
    el.setAttribute('aria-invalid', show ? 'true' : 'false');
  }
  $('tn-count').textContent = input.tn.value ? `${input.tn.value.length} of 50 characters.` : 'Up to 50 characters.';
  const digits = input.account.value.replace(/\D/g, '');
  $('account-help').textContent = digits
    ? `Check every digit: ${digits.replace(/(\d{4})(?=\d)/g, '$1 ')}`
    : 'Check every digit. A wrong one can send money to somebody else.';
  $('ao-field').hidden = Boolean(input.am.value.trim());
  showHint(ok && payee === 'upi' ? value.pa : '');

  current = ok ? value : null;
  Object.values(buttons).forEach((b) => b.setAttribute('aria-disabled', String(!ok)));
  result.dataset.state = ok ? 'ready' : 'empty';
  linkOut.value = ok ? linkFor(value) : emptyText();
  linkOut.tabIndex = ok ? 0 : -1;
  buttons.open.href = ok ? linkOut.value : '/pay';
  document.querySelectorAll('[data-needs]').forEach((el) => {
    el.hidden = !ok || (el.dataset.needs.includes('upi') && payee !== 'upi');
  });

  if (ok) {
    const raw = upiLink(value);
    qrBox.innerHTML = qrSvg(raw, { label: qrLabel(value) });
    $('raw-link').textContent = raw;
    const label = value.am ? `Pay ₹${formatAmount(value.am)} with UPI` : 'Pay with UPI';
    $('embed-code').textContent = `<a href="${linkOut.value.replace(/&/g, '&amp;')}" target="_blank" rel="noopener" style="${btnStyle}">${label}</a>`;
  } else {
    qrBox.innerHTML = qrPlaceholder;
  }
  refreshPreview();
}

const emptyText = () => (payee === 'upi' ? 'Fill in your UPI ID' : 'Fill in the account number and IFSC');

function payeeName(req) {
  const bank = parseBankAccountId(req.pa);
  return req.pn || (bank ? `bank account ${bank.masked}` : req.pa);
}

const qrLabel = (req) => `UPI QR code to pay ${req.am ? `₹${formatAmount(req.am)} to ` : ''}${payeeName(req)}`;

/** A gentle "did you mean" that never blocks the link. */
function showHint(pa) {
  const hint = $('pa-hint');
  const better = pa && suggestUpiId(pa);
  if (hint.dataset.for === (better || '')) return;
  hint.dataset.for = better || '';
  hint.replaceChildren();
  if (!better) return;
  const fix = Object.assign(document.createElement('button'), { type: 'button', className: 'text-button', textContent: better });
  fix.addEventListener('click', () => { input.pa.value = better; render(); input.pa.focus(); });
  hint.append('Did you mean ', fix, '?');
}

function refreshPreview(now = false) {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    // After the "#", so nothing you type is sent to the server while you type it.
    const src = `/pay?platform=${previewPlatform}#${payQuery(current ?? example)}`;
    if (preview.dataset.src === src) return;
    preview.dataset.src = src;
    // Before its lazy first load, set the address. After that, replace() keeps
    // every keystroke out of the back button's history.
    if (preview.contentWindow.location.href === 'about:blank') preview.src = src;
    else preview.contentWindow.location.replace(src);
  }, now ? 0 : 350);
}

function setPayee(kind, focus = true) {
  payee = kind;
  document.querySelectorAll('[data-payee]').forEach((el) => { el.hidden = el.dataset.payee !== kind; });
  // For a bank account the QR code comes first: it can be shown without sending the number anywhere.
  result.dataset.lead = kind === 'bank' ? 'qr' : form.dataset.lead;
  leadWith(result.dataset.lead);
  render();
  if (focus) (kind === 'bank' ? input.account : input.pa).focus();
}

/** One main button: the thing this page is for. */
function leadWith(lead) {
  const main = lead === 'qr' ? buttons.qr : buttons.copy;
  const other = lead === 'qr' ? buttons.copy : buttons.qr;
  main.classList.add('button--primary');
  main.classList.remove('button--quiet');
  other.classList.add('button--quiet');
  other.classList.remove('button--primary');
  main.parentElement.prepend(main);
}

/* ---------- Actions ---------- */

Object.entries(input).forEach(([id, el]) => {
  el.addEventListener('input', render);
  el.addEventListener('blur', () => { if (el.value) touched.add(id); render(); });
});
form.addEventListener('submit', (e) => e.preventDefault());
$('use-bank').addEventListener('click', () => setPayee('bank'));
$('use-upi').addEventListener('click', () => setPayee('upi'));

const copyButton = (button, text, done, failed) => button.addEventListener('click', async () => {
  if (!current) return;
  toast(await copy(text()) ? done : failed);
});
copyButton(buttons.copy, () => linkOut.value, 'Link copied', 'Copy failed. Select the link and copy it.');
copyButton($('copy-embed'), () => $('embed-code').textContent, 'Button code copied', 'Copy failed. Select the code and copy it.');
copyButton($('copy-raw'), () => $('raw-link').textContent, 'UPI link copied', 'Copy failed. Select the link and copy it.');

const qrFileName = () => (parseBankAccountId(current.pa) ? 'upi-qr-bank-account.png' : `upi-qr-${current.pa.replace(/[^a-z0-9]+/gi, '-')}.png`);

buttons.qr.addEventListener('click', () => {
  if (!current) return;
  const a = document.createElement('a');
  a.href = qrPng(upiLink(current));
  a.download = qrFileName();
  a.click();
  toast('QR code saved');
});

if (navigator.share) {
  buttons.share.hidden = false;
  buttons.share.addEventListener('click', async () => {
    if (!current) return;
    const bank = parseBankAccountId(current.pa);
    const text = `Pay ${current.am ? `₹${formatAmount(current.am)} to ` : ''}${current.pn || (bank ? 'my bank account' : current.pa)} with UPI`;
    let data = { text, url: linkOut.value };
    if (result.dataset.lead === 'qr') {
      const file = pngFile(qrPng(upiLink(current)), qrFileName());
      if (navigator.canShare?.({ files: [file] })) data = { text, files: [file] };
    }
    try {
      await navigator.share(data);
    } catch (e) {
      // Closing the share sheet isn't an error.
      if (e.name !== 'AbortError') toast('Sharing failed. Copy the link instead.');
    }
  });
}

function pngFile(dataUrl, name) {
  const bytes = Uint8Array.from(atob(dataUrl.split(',')[1]), (c) => c.charCodeAt(0));
  return new File([bytes], name, { type: 'image/png' });
}

segButtons.forEach((btn, i) => {
  const select = () => {
    previewPlatform = btn.dataset.platform;
    segButtons.forEach((b) => { b.setAttribute('aria-checked', String(b === btn)); b.tabIndex = b === btn ? 0 : -1; });
    refreshPreview(true);
  };
  btn.setAttribute('aria-checked', String(btn.dataset.platform === previewPlatform));
  btn.tabIndex = btn.dataset.platform === previewPlatform ? 0 : -1;
  btn.addEventListener('click', select);
  btn.addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const next = segButtons[(i + 1) % segButtons.length];
    next.focus();
    next.click();
  });
});

/* ---------- Start ---------- */

// Details handed over by the QR reader arrive after the "#".
if (/[#&]pa=/.test(location.hash)) {
  const start = parsePayParams(location.hash);
  const bank = parseBankAccountId(start.pa);
  if (bank) {
    input.account.value = bank.account;
    input.ifsc.value = bank.ifsc;
  } else {
    input.pa.value = start.pa;
  }
  for (const id of ['pn', 'am', 'tn', 'ao']) if (start[id]) input[id].value = start[id];
  history.replaceState(null, '', location.pathname + location.search);
  setPayee(bank ? 'bank' : 'upi', false);
} else {
  setPayee('upi', false);
}
