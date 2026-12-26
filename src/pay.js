import {
  UPI_APPS, appLink, detectPlatform, formatAmount, initials, normalizeAmount, parseBankAccountId,
  parsePayParams, parseShortLink, upiLink, validatePayment,
} from './lib/upi.js';
import { qrSvg } from './qr.js';
import { copy, toast } from './ui.js';

if (window.self !== window.top) document.documentElement.classList.add('in-frame');

const sheet = document.getElementById('sheet');
const chevron = '<svg width="8" height="14" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// ?platform=ios|android|desktop lets you preview other layouts from a laptop.
const forced = new URLSearchParams(location.search).get('platform');
const platform = ['ios', 'android', 'desktop'].includes(forced)
  ? forced
  : detectPlatform(navigator.userAgent, navigator.maxTouchPoints);

function start() {
  const input = parseShortLink(location.pathname, location.search)
    ?? { ...parsePayParams(location.hash), ...parsePayParams(location.search) };
  const { ok, value, errors } = validatePayment(input);
  if (ok) renderPay(value);
  else renderInvalid(errors);
  // The report page gets this link after the "#", so it isn't sent to the server.
  document.getElementById('report').href = `/report#${encodeURIComponent(location.href)}`;
}

function renderInvalid(errors) {
  const node = document.getElementById('tpl-invalid').content.cloneNode(true);
  node.querySelector('[data-slot="reason"]').textContent = errors.pa || errors.am || 'Some payment details are missing.';
  sheet.replaceChildren(node);
  document.title = 'Pay link incomplete · Tap2Upi';
}

function renderPay(req) {
  const node = document.getElementById('tpl-pay').content.cloneNode(true);
  const $ = (slot) => node.querySelector(`[data-slot="${slot}"]`);

  // Never put a full bank account number on the screen.
  const bank = parseBankAccountId(req.pa);
  const id = bank ? `Account ${bank.masked}, ${bank.ifsc}` : req.pa;
  const named = req.pn && req.pn.toLowerCase() !== req.pa.toLowerCase();
  const who = named ? req.pn : bank ? `Bank account ${bank.masked}` : req.pa;
  const idWord = bank ? 'payment address' : 'UPI ID';

  $('initials').textContent = bank && !named ? '₹' : initials(who);
  $('name').textContent = who;
  $('vpa').textContent = named ? id : bank ? bank.ifsc : '';
  $('vpa').hidden = !$('vpa').textContent;
  document.title = `Pay ${who} · Tap2Upi`;
  node.querySelectorAll('[data-slot="id-word"]').forEach((el) => { el.textContent = idWord; });

  if (req.tn) {
    $('note').textContent = req.tn;
    $('note').hidden = false;
  }

  // Show only what fits this device and this link.
  const facts = [platform, req.am ? 'amount' : 'open', named ? 'named' : 'unnamed', bank ? 'bank' : 'upi'];
  node.querySelectorAll('[data-show]').forEach((el) => {
    el.hidden = !el.dataset.show.split(' ').some((group) => group.split('+').every((f) => facts.includes(f)));
  });

  const appsList = $('apps');
  for (const { id: appId, name } of [...UPI_APPS, { id: 'any', name: 'Other UPI app' }]) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.dataset.app = appId;
    a.innerHTML = `<span></span>${chevron}`;
    a.firstElementChild.textContent = name;
    li.append(a);
    appsList.append(li);
  }

  const payAny = $('pay-any');
  if (platform === 'desktop') {
    // There's no UPI app on this screen, so the QR code comes first.
    $('qr-details').open = true;
    $('qr-summary').textContent = 'Scan to pay';
    node.querySelector('.amount').after($('qr-details'));
    payAny.className = 'button button--quiet';
  }

  const qrBox = $('qr');
  const raw = $('raw');
  let current = { ...req };

  const update = () => {
    const link = upiLink(current);
    payAny.href = link;
    payAny.textContent = current.am ? `Pay ₹${formatAmount(current.am)} with a UPI app` : 'Pay with a UPI app';
    appsList.querySelectorAll('a[data-app]').forEach((a) => {
      a.href = a.dataset.app === 'any' ? link : appLink(a.dataset.app, current);
    });
    qrBox.innerHTML = qrSvg(link, { label: `UPI QR code to pay ${who}` });
    raw.textContent = bank ? link.replace(bank.account, bank.masked) : link;
  };

  const amountBox = node.querySelector('.amount');
  const setLong = (text) => {
    if (text.length > 5) amountBox.dataset.long = text.length > 9 ? 'very' : 'yes';
    else delete amountBox.dataset.long;
  };

  if (req.am) {
    $('amount').textContent = formatAmount(req.am);
    setLong(formatAmount(req.am));
    $('amount-fixed').hidden = false;
  } else {
    openAmount({ $, req, setLong, onChange: (am) => { current = am ? { ...req, am } : { ...req }; update(); } });
  }

  const copyButton = (action, text, done, failed) => {
    node.querySelector(`[data-action="${action}"]`).addEventListener('click', async (e) => {
      const button = e.currentTarget;
      const copied = await copy(text());
      toast(copied ? done : failed);
      if (copied && action === 'copy-vpa') button.textContent = 'Copied';
    });
  };
  copyButton('copy-vpa', () => req.pa, bank ? 'Payment address copied' : 'UPI ID copied', `Copy failed. The ${idWord} is ${id}`);
  copyButton('copy-raw', () => upiLink(current), 'UPI link copied', 'Copy failed. Select the link and copy it.');

  update();
  sheet.replaceChildren(node);
}

/** No amount in the link: let the payer type one, or tap a suggestion. */
function openAmount({ $, req, setLong, onChange }) {
  const field = $('amount-input');
  $('amount-open').hidden = false;
  $('amount-help').hidden = false;
  const fit = () => { field.style.width = `${Math.max(field.value.length, 1) + 0.4}ch`; };
  field.addEventListener('input', () => {
    field.value = field.value.replace(/[^\d.]/g, '').replace(/(\..*)\./g, '$1').replace(/(\.\d{2})\d+/, '$1');
    fit();
    setLong(field.value);
    onChange(normalizeAmount(field.value));
  });
  fit();

  if (!req.ao?.length) return;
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

window.addEventListener('hashchange', start); // the maker's live preview changes only the hash
start();
