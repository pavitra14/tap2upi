import {
  UPI_APPS,
  appLink,
  detectPlatform,
  formatAmount,
  initials,
  normalizeAmount,
  parsePayParams,
  parseShortLink,
  upiLink,
  validatePayment,
} from './lib/upi.js';
import { qrSvg } from './qr.js';

if (window.self !== window.top) document.documentElement.classList.add('in-frame');

const sheet = document.getElementById('sheet');
const toastEl = document.getElementById('toast');

const url = new URL(location.href);
const input = parseShortLink(location.pathname, location.search)
  ?? { ...parsePayParams(location.hash), ...parsePayParams(location.search) };
const { ok, value, errors } = validatePayment(input);

// ?platform=ios|android|desktop lets you preview other layouts from a laptop.
const forced = url.searchParams.get('platform');
const platform = ['ios', 'android', 'desktop'].includes(forced)
  ? forced
  : detectPlatform(navigator.userAgent, navigator.maxTouchPoints);

if (!ok) renderInvalid(errors);
else renderPay(value);

function renderInvalid(errs) {
  const node = document.getElementById('tpl-invalid').content.cloneNode(true);
  const first = errs.pa || errs.pn || errs.am || 'Some payment details are missing.';
  node.querySelector('[data-slot="reason"]').textContent = first;
  sheet.replaceChildren(node);
  document.title = 'Pay link incomplete · Tap2Upi';
}

function renderPay(req) {
  const node = document.getElementById('tpl-pay').content.cloneNode(true);
  const $ = (slot) => node.querySelector(`[data-slot="${slot}"]`);

  $('initials').textContent = initials(req.pn);
  $('name').textContent = req.pn;
  $('vpa').textContent = req.pa;
  if (req.pn === req.pa) $('vpa').hidden = true;
  document.title = `Pay ${req.pn} · Tap2Upi`;

  if (req.tn) {
    $('note').textContent = req.tn;
    $('note').hidden = false;
  }

  // Show only the action block that works on this device.
  node.querySelectorAll('[data-platform-show]').forEach((el) => {
    el.hidden = !el.dataset.platformShow.split(' ').includes(platform);
  });

  const appsList = $('apps');
  for (const app of UPI_APPS) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.dataset.app = app.id;
    a.innerHTML = `<span></span><svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    a.firstElementChild.textContent = app.name;
    li.append(a);
    appsList.append(li);
  }
  const other = document.createElement('li');
  other.innerHTML = `<a data-app="any"><span>Other UPI app</span><svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`;
  appsList.append(other);

  const payAny = $('pay-any');
  const qrBox = $('qr');
  const qrDetails = $('qr-details');
  const rawUpi = $('upi-link');
  const copyUpiBtn = node.querySelector('[data-action="copy-upi"]');
  if (platform === 'desktop') {
    qrDetails.open = true;
    $('qr-summary').textContent = 'Scan to pay';
  }

  let current = { ...req };

  const update = () => {
    const link = upiLink(current);
    payAny.href = link;
    payAny.textContent = current.am ? `Pay ₹${formatAmount(current.am)} with a UPI app` : 'Pay with a UPI app';
    appsList.querySelectorAll('a[data-app]').forEach((a) => {
      a.href = a.dataset.app === 'any' ? link : appLink(a.dataset.app, current);
    });
    qrBox.innerHTML = qrSvg(link, { label: `UPI QR code to pay ${current.pn}` });
    rawUpi.textContent = link;
    copyUpiBtn.textContent = 'Copy UPI link';
  };

  const amountBox = node.querySelector('.amount');
  const setLong = (text) => { amountBox.toggleAttribute('data-long', text.length > 5); };

  if (req.am) {
    $('amount').textContent = formatAmount(req.am);
    setLong(formatAmount(req.am));
    $('amount-fixed').hidden = false;
  } else {
    const field = $('amount-input');
    $('amount-open').hidden = false;
    $('amount-help').hidden = false;
    const fit = () => { field.style.width = `${Math.max(field.value.length, 1) + 0.4}ch`; };
    field.addEventListener('input', () => {
      field.value = field.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').replace(/(\.\d{2})\d+/, '$1');
      fit();
      setLong(field.value);
      const am = normalizeAmount(field.value);
      current = { ...req };
      if (am) current.am = am;
      update();
    });
    fit();

    if (req.ao?.length) {
      const box = $('amount-options');
      box.hidden = false;
      $('amount-help').hidden = true;
      const chips = req.ao.map((am) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip';
        chip.setAttribute('aria-pressed', 'false');
        chip.textContent = `₹${formatAmount(am)}`;
        chip.addEventListener('click', () => {
          field.value = am;
          field.dispatchEvent(new Event('input'));
        });
        box.append(chip);
        return [am, chip];
      });
      field.addEventListener('input', () => {
        const am = normalizeAmount(field.value);
        chips.forEach(([v, chip]) => chip.setAttribute('aria-pressed', String(v === am)));
      });
    }
  }

  node.querySelector('[data-action="copy-vpa"]').addEventListener('click', async (e) => {
    const done = await copy(req.pa);
    toast(done ? 'UPI ID copied' : `Copy failed. The UPI ID is ${req.pa}`);
    if (done) e.currentTarget.textContent = 'Copied';
  });

  copyUpiBtn.addEventListener('click', async (e) => {
    const link = rawUpi.textContent;
    const done = await copy(link);
    toast(done ? 'UPI link copied' : `Copy failed. The link is ${link}`);
    if (done) e.currentTarget.textContent = 'Copied';
  });

  update();
  sheet.replaceChildren(node);
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.append(ta);
    ta.select();
    let done = false;
    try { done = document.execCommand('copy'); } catch { done = false; }
    ta.remove();
    return done;
  }
}

let toastTimer;
function toast(message) {
  toastEl.textContent = message;
  toastEl.dataset.show = '';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => delete toastEl.dataset.show, 2200);
}
