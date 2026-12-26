import { formatAmount, payPageLink, shortLink, upiLink, validatePayment, detectPlatform } from './lib/upi.js';
import { qrPng } from './qr.js';

const form = document.getElementById('form');
const fields = ['pa', 'pn', 'am', 'tn', 'ao'].map((id) => document.getElementById(id));
const aoField = document.getElementById('ao-field');
const embedCode = document.getElementById('embed-code');
const embed = document.getElementById('embed');
const directUpi = document.getElementById('direct-upi');
const upiCode = document.getElementById('upi-link');
const result = document.getElementById('result');
const linkOut = document.getElementById('link');
const copyBtn = document.getElementById('copy-link');
const openLink = document.getElementById('open-link');
const qrBtn = document.getElementById('download-qr');
const preview = document.getElementById('preview');
const toastEl = document.getElementById('toast');
const segButtons = [...document.querySelectorAll('.segmented button')];

const base = location.origin;
const example = { pa: 'asha@okaxis', pn: 'Asha Rao', am: '250', tn: 'Coffee for the stream' };
const btnStyle = 'display:inline-block;padding:12px 20px;border-radius:12px;background:#e9a51c;color:#241800;font:600 16px/1.2 system-ui,sans-serif;text-decoration:none';
const touched = new Set();

let previewPlatform = detectPlatform(navigator.userAgent, navigator.maxTouchPoints) === 'android' ? 'android' : 'ios';
let current = null;
let previewTimer;

segButtons.forEach((btn) => {
  btn.setAttribute('aria-checked', String(btn.dataset.platform === previewPlatform));
  btn.addEventListener('click', () => {
    previewPlatform = btn.dataset.platform;
    segButtons.forEach((b) => b.setAttribute('aria-checked', String(b === btn)));
    refreshPreview(true);
  });
});

fields.forEach((el) => {
  el.addEventListener('input', () => render());
  el.addEventListener('blur', () => { touched.add(el.id); render(); });
});
form.addEventListener('submit', (e) => e.preventDefault());

copyBtn.addEventListener('click', async () => {
  if (!current) return;
  const done = await copy(linkOut.value);
  toast(done ? 'Link copied. Paste it into Linktree.' : 'Copy failed. Select the link and copy it.');
  if (!done) { linkOut.focus(); linkOut.select(); }
});

document.getElementById('copy-embed').addEventListener('click', async () => {
  const done = await copy(embedCode.textContent);
  toast(done ? 'Button code copied. Paste it into your site.' : 'Copy failed. Select the code and copy it.');
});

document.getElementById('copy-upi').addEventListener('click', async () => {
  if (!current) return;
  const done = await copy(upiCode.textContent);
  toast(done ? 'UPI link copied. It only works where a UPI app is installed.' : 'Copy failed. Select the link and copy it.');
});

qrBtn.addEventListener('click', () => {
  if (!current) return;
  const a = document.createElement('a');
  a.href = qrPng(upiLink(current));
  a.download = `upi-qr-${current.pa.replace(/[^a-z0-9]+/gi, '-')}.png`;
  a.click();
  toast('QR code saved. Any UPI app can scan it.');
});

function render() {
  const raw = Object.fromEntries(fields.map((el) => [el.id, el.value]));
  const { ok, value, errors } = validatePayment(raw);

  for (const el of fields) {
    const err = document.getElementById(`${el.id}-error`);
    if (!err) continue;
    const show = errors[el.id] && (touched.has(el.id) || (['am', 'ao'].includes(el.id) && el.value));
    err.hidden = !show;
    err.textContent = show ? errors[el.id] : '';
    el.setAttribute('aria-invalid', show ? 'true' : 'false');
  }
  document.getElementById('tn-count').textContent = fields[3].value
    ? `${fields[3].value.length} of 50 characters.`
    : 'Up to 50 characters.';

  aoField.hidden = Boolean(fields[2].value.trim());
  current = ok ? value : null;
  const enabled = String(!ok);
  [copyBtn, openLink, qrBtn].forEach((b) => b.setAttribute('aria-disabled', enabled));
  result.dataset.state = ok ? 'ready' : 'empty';
  linkOut.value = ok ? shortLink(value, base) : 'Fill in your UPI ID and name';
  embed.hidden = !ok;
  directUpi.hidden = !ok;
  if (ok) {
    const label = value.am ? `Pay ₹${formatAmount(value.am)} with UPI` : 'Pay with UPI';
    embedCode.textContent = `<a href="${linkOut.value.replace(/&/g, '&amp;')}" target="_blank" rel="noopener" style="${btnStyle}">${label}</a>`;
    upiCode.textContent = upiLink(value);
  } else {
    upiCode.textContent = '';
  }
  linkOut.tabIndex = ok ? 0 : -1;
  openLink.href = ok ? linkOut.value : '/pay';
  refreshPreview();
}

function refreshPreview(now = false) {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    const req = current ?? example;
    const src = `${payPageLink(req, '/pay')}&platform=${previewPlatform}`;
    if (preview.getAttribute('src') !== src) preview.setAttribute('src', src);
  }, now ? 0 : 350);
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

let toastTimer;
function toast(message) {
  toastEl.textContent = message;
  toastEl.dataset.show = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => delete toastEl.dataset.show, 2400);
}

render();
