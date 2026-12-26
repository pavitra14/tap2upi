// Reads a QR code from a picture, in the browser. The picture and what's in it never leave this page.
import { formatAmount, parseBankAccountId, parseUpiLink, payQuery } from './lib/upi.js';
import { copy, toast } from './ui.js';

const drop = document.getElementById('drop');
const file = document.getElementById('file');
const out = document.getElementById('reading');

/* ---------- Decoding ---------- */

function draw(bitmap, longest) {
  const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; // see-through pictures would turn black
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

async function decode(bitmap) {
  if ('BarcodeDetector' in window) {
    try {
      const formats = await window.BarcodeDetector.getSupportedFormats();
      if (formats.includes('qr_code')) {
        const [code] = await new window.BarcodeDetector({ formats: ['qr_code'] }).detect(draw(bitmap, 2000));
        if (code?.rawValue) return code.rawValue;
      }
    } catch { /* fall through to the bundled reader */ }
  }
  const { default: jsQR } = await import('jsqr');
  for (const longest of [1600, 1000, 600]) {
    const { data, width, height } = draw(bitmap, longest);
    const code = jsQR(data, width, height);
    if (code?.data) return code.data;
  }
  return null;
}

/* ---------- Showing it. Everything in the code is somebody else's text. ---------- */

const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

function message(title, ...lines) {
  out.replaceChildren(el('h2', { textContent: title }), ...lines);
}

function showPayment(req) {
  const bank = parseBankAccountId(req.pa);
  const list = el('dl', { className: 'reading__list' });
  const row = (name, value) => list.append(el('div', {}, el('dt', { textContent: name }), el('dd', { textContent: value })));
  row(bank ? 'Bank account' : 'UPI ID', bank ? `${bank.account}, ${bank.ifsc}` : req.pa);
  if (req.pn) row('Name in the code', req.pn);
  if (req.am) row('Amount', `₹${formatAmount(req.am)}`);
  if (req.tn) row('Note', req.tn);

  const copyId = el('button', { type: 'button', className: 'button button--quiet', textContent: bank ? 'Copy payment address' : 'Copy UPI ID' });
  copyId.addEventListener('click', async () => toast(await copy(req.pa) ? 'Copied' : 'Copy failed. Select it and copy it.'));
  // After the "#", so the details aren't sent to the server.
  const make = el('a', { className: 'button button--primary', href: `/#${payQuery(req)}`, textContent: 'Make a pay link with these' });

  message(
    'This code pays',
    list,
    el('p', {
      className: 'reading__caution',
      textContent: `${req.pn ? 'Anyone can put any name in a QR code, so this name proves nothing.' : 'This code has no name in it.'} Your UPI app shows the name on the bank account. Check that one before you pay.`,
    }),
    el('div', { className: 'reading__actions' }, make, copyId),
  );
}

function showOther(text) {
  const card = /^0002\d\d/.test(text);
  message(
    "This isn't a UPI payment code",
    el('p', {
      textContent: card
        ? 'It looks like a Bharat QR code, the kind that also takes cards. This page can only read plain UPI codes. Your UPI app may still be able to pay it.'
        : 'Here is the text inside it. Be careful with links from a code you don\'t know.',
    }),
    el('pre', { className: 'raw', tabIndex: 0 }, el('code', { textContent: text })),
  );
}

let run = 0;
async function read(blob) {
  const mine = ++run;
  if (!blob) return;
  if (!blob.type.startsWith('image/')) {
    message("That isn't a picture", el('p', { textContent: 'Choose a photo or a screenshot of a QR code.' }));
    return;
  }
  message('Reading the picture…');
  let text = null;
  try {
    const bitmap = await createImageBitmap(blob);
    text = await decode(bitmap);
    bitmap.close();
  } catch {
    if (mine === run) message("This picture couldn't be opened", el('p', { textContent: 'Try a JPG or PNG, or take a screenshot of it.' }));
    return;
  }
  if (mine !== run) return; // a newer picture took over
  if (!text) {
    message('No QR code found', el('p', { textContent: 'Try a sharper or closer picture, with the whole code and some white space around it.' }));
    return;
  }
  const req = parseUpiLink(text);
  if (req) showPayment(req);
  else showOther(text);
}

/* ---------- Ways in ---------- */

file.addEventListener('change', () => { read(file.files[0]); file.value = ''; });
document.addEventListener('paste', (e) => {
  const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith('image/'));
  if (!item) return;
  e.preventDefault();
  read(item.getAsFile());
});
const over = (on) => (e) => { e.preventDefault(); drop.toggleAttribute('data-over', on); };
document.addEventListener('dragover', over(true));
document.addEventListener('dragleave', over(false));
document.addEventListener('drop', (e) => { over(false)(e); read(e.dataTransfer.files[0]); });
