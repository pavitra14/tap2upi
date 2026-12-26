// Opens the real pages in frames and checks what unit tests can't: sideways
// scrolling, colour contrast, the Pay button on a small phone, blocked
// scripts, and the forms. It is served in development only: run "npm run dev"
// and open /tests/browser/.
// Add ?show=/path to look at one page at phone and desktop width.
import { qrPng } from '../../src/qr.js';
import { upiLink } from '../../src/lib/upi.js';

const log = document.getElementById('log');
const frames = document.getElementById('frames');
let failed = 0;
let passed = 0;
const say = (ok, text) => {
  if (ok) passed++;
  else { failed++; log.textContent += `FAIL  ${text}\n`; }
};
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });

async function open(src, width, height = 800) {
  const frame = document.createElement('iframe');
  frame.width = width;
  frame.height = height;
  frame.violations = [];
  frames.append(frame);
  frame.src = src;
  // Listen for blocked scripts and styles as early as the new page allows.
  const early = setInterval(() => {
    const doc = frame.contentDocument;
    if (!doc || doc.location.href === 'about:blank' || doc.watched) return;
    doc.watched = true;
    // Cloudflare adds its own visitor counter to the live pages. Blocking it is what we want.
    doc.addEventListener('securitypolicyviolation', (e) => {
      if (!/cloudflareinsights/.test(e.blockedURI)) frame.violations.push(`${e.violatedDirective} ${e.blockedURI}`);
    });
  }, 2);
  await new Promise((r) => { frame.addEventListener('load', r, { once: true }); });
  clearInterval(early);
  await frame.contentDocument.fonts.ready;
  await wait(60);
  return frame;
}

/* ---------- Colour contrast ---------- */

const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function rgba(colour) {
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = colour;
  pixel.fillRect(0, 0, 1, 1);
  return [...pixel.getImageData(0, 0, 1, 1).data];
}
const over = (top, under) => {
  const a = top[3] / 255;
  return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(255);
};
const light = ([r, g, b]) => [r, g, b]
  .map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; })
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

function lowContrast(doc) {
  const bad = new Set();
  const win = doc.defaultView;
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement;
    if (!walker.currentNode.data.trim() || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (el.closest('script, style, noscript, title, template, .visually-hidden, .skip, .toast, [aria-disabled="true"], [data-state="empty"], [aria-hidden="true"]')) continue;
    const style = win.getComputedStyle(el);
    const layers = [];
    let opacity = 1;
    for (let n = el; n; n = n.parentElement) {
      const s = win.getComputedStyle(n);
      const c = rgba(s.backgroundColor);
      if (c[3]) layers.push(c);
      if (c[3] < 255) opacity *= Number(s.opacity);
      if (c[3] === 255) break;
    }
    const ground = layers.reverse().reduce((under, c) => over(c, under), [255, 255, 255, 255]);
    const ink = rgba(style.color);
    ink[3] *= opacity;
    const [a, b] = [light(over(ink, ground)), light(ground)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    const size = parseFloat(style.fontSize);
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) bad.add(`${ratio.toFixed(1)}:1 "${walker.currentNode.data.trim().slice(0, 30)}"`);
  }
  return [...bad];
}

function tooWide(doc) {
  const w = doc.documentElement.clientWidth;
  if (doc.documentElement.scrollWidth <= w) return '';
  const el = [...doc.body.querySelectorAll('*')].find((n) => n.getBoundingClientRect().right > w + 1
    && !n.closest('.table-scroll, pre, .visually-hidden, .skip'));
  return `${doc.documentElement.scrollWidth} > ${w}, ${el ? `${el.tagName}.${el.className}` : '?'}`;
}

/* ---------- Every page, narrow to wide, light and dark ---------- */

const PAY = {
  'amount and name': 'pa=asha@okaxis&pn=Asha%20Rao&am=250&tn=Coffee',
  'only an ID': 'pa=asha@okaxis',
  'tip jar': 'pa=asha@okaxis&pn=Asha&ao=50,100,200,500',
  'long everything': `pa=${'averylongname'.repeat(4)}@okhdfcbank&pn=${'Venkatanarasimharajuvaripeta%20'.repeat(2)}&am=9999999.99&tn=${'A%20rather%20long%20note%20'.repeat(3)}`,
  'bank account': 'pa=123456789012@HDFC0001234.ifsc.npci&am=250',
};

async function checkPage(src, name, width, theme) {
  localStorage.setItem('theme', theme);
  const frame = await open(src, width, width === 320 ? 568 : 800);
  const doc = frame.contentDocument;
  doc.querySelectorAll('details').forEach((d) => { d.open = true; });
  await wait(30);
  const at = `${name} at ${width}px, ${theme}`;
  const wide = tooWide(doc);
  say(!wide, `${at}: scrolls sideways (${wide})`);
  const dim = lowContrast(doc);
  say(!dim.length, `${at}: low contrast ${dim.slice(0, 4).join(', ')}`);
  say(!frame.violations.length, `${at}: blocked ${[...new Set(frame.violations)].join(', ')}`);
  say(doc.documentElement.dataset.theme === theme, `${at}: theme not applied`);
  const missing = [...doc.images].filter((i) => i.complete && !i.naturalWidth).length;
  say(!missing, `${at}: ${missing} broken pictures`);
  frame.remove();
}

async function checkPages() {
  const map = await (await fetch('/sitemap.xml')).text().catch(() => '');
  const paths = [...map.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1] || '/').concat('/terms');
  say(paths.length > 15, `sitemap lists ${paths.length} pages`);
  // One theme at a time: it's kept in storage, which all frames share.
  for (const theme of ['light', 'dark']) {
    const jobs = [];
    for (const width of [320, 390, 1280]) {
      for (const p of paths) jobs.push([p, p, width, theme]);
      for (const platform of ['ios', 'android', 'desktop']) {
        for (const [what, q] of Object.entries(PAY)) jobs.push([`/pay?platform=${platform}#${q}`, `pay page (${what}, ${platform})`, width, theme]);
      }
    }
    const worker = async () => { while (jobs.length) await checkPage(...jobs.shift()); };
    await Promise.all(Array.from({ length: 6 }, worker));
  }
  localStorage.removeItem('theme');
}

/* ---------- The Pay button on a small phone ---------- */

async function checkFold() {
  for (const q of [PAY['amount and name'], PAY['only an ID'], PAY['bank account']]) {
    const frame = await open(`/pay?platform=android#${q}`, 320, 568);
    const bottom = frame.contentDocument.querySelector('[data-slot="pay-any"]').getBoundingClientRect().bottom;
    say(bottom <= 568, `Pay button ends at ${Math.round(bottom)}px of 568 (${q})`);
    frame.remove();
  }
}

/* ---------- The maker ---------- */

async function checkMaker() {
  const frame = await open('/', 390);
  const $ = (id) => frame.contentDocument.getElementById(id);
  const type = (id, value) => { $(id).value = value; $(id).dispatchEvent(new Event('input', { bubbles: true })); };
  const before = $('result').getBoundingClientRect().height;
  say($('copy-link').getAttribute('aria-disabled') === 'true', 'Copy link is off until there is a UPI ID');
  type('pa', 'asha@okaxis');
  say($('link').value === `${location.origin}/asha@okaxis`, `UPI ID alone makes a link (${$('link').value})`);
  say($('raw-link').textContent === 'upi://pay?pa=asha@okaxis&cu=INR', 'the UPI link has no name when none is typed');
  say(Boolean($('qr').querySelector('svg')), 'the QR code shows');
  const qr = $('qr').innerHTML;
  type('am', '99.5');
  say($('qr').innerHTML !== qr, 'the QR code follows the amount');
  type('pn', 'A "B" <i>&');
  say(!$('qr').querySelector('i') && !$('embed-code').querySelector('i'), 'a name with HTML in it stays text');
  say($('embed-code').textContent.includes(encodeURIComponent('<i>')), 'the name is encoded in the website button');
  say($('share').hidden === !frame.contentWindow.navigator.share, 'Share shows only where the browser has it');
  type('pa', 'asha@okaxs');
  say($('pa-hint').textContent === 'Did you mean asha@okaxis?', 'a typing slip gets a hint');
  say($('copy-link').getAttribute('aria-disabled') === 'false', 'the hint does not block the link');
  $('pa-hint').querySelector('button').click();
  say($('pa').value === 'asha@okaxis' && !$('pa-hint').textContent, 'taking the hint fixes the ID');
  type('pa', '');
  const after = $('result').getBoundingClientRect().height;
  say(Math.abs(after - before) < 1, `the empty result keeps its size (${before} and ${after})`);
  $('use-bank').click();
  type('account', '12345');
  $('account').dispatchEvent(new Event('blur'));
  say(/9 to 18 digits/.test($('account-error').textContent), 'a short account number gets an error');
  type('account', '1234 5678 9012');
  type('ifsc', 'hdfc0001234');
  type('pn', '');
  type('am', '');
  say($('link').value === `${location.origin}/pay#pa=123456789012@HDFC0001234.ifsc.npci`, `bank links stay after the # (${$('link').value})`);
  say($('embed-code').closest('details').hidden, 'no website button for a bank account');
  await wait(600);
  const asked = frame.contentWindow.performance.getEntries().concat($('preview').contentWindow.performance.getEntries());
  say(!asked.some((e) => /asha@|12345/.test(e.name.split('#')[0])), 'nothing typed was sent to the server');
  frame.remove();
}

/* ---------- The QR reader ---------- */

async function checkReader() {
  const frame = await open('/read', 390);
  const doc = frame.contentDocument;
  const { DataTransfer: DT, ClipboardEvent: CE, DragEvent: DE, File: F } = frame.contentWindow;
  const png = async (url, type = 'image/png') => new F([await (await fetchData(url)).arrayBuffer()], 'code.png', { type });
  const fetchData = async (url) => new Blob([Uint8Array.from(atob(url.split(',')[1]), (c) => c.charCodeAt(0))]);
  const carry = (file) => { const dt = new DT(); dt.items.add(file); return dt; };
  const text = () => doc.getElementById('reading').textContent;
  const settle = async (want) => { for (let i = 0; i < 200 && !want.test(text()); i++) await wait(50); };

  const ways = {
    choosing: (f) => { const i = doc.getElementById('file'); i.files = carry(f).files; i.dispatchEvent(new Event('change')); },
    pasting: (f) => doc.dispatchEvent(new CE('paste', { clipboardData: carry(f), bubbles: true })),
    dropping: (f) => doc.dispatchEvent(new DE('drop', { dataTransfer: carry(f), bubbles: true, cancelable: true })),
  };
  let n = 0;
  for (const [way, act] of Object.entries(ways)) {
    n += 1;
    const req = { pa: `asha${n}@okaxis`, pn: 'Asha <b>Rao', am: '250', tn: 'Chai & cake' };
    act(await png(qrPng(upiLink(req))));
    await settle(new RegExp(req.pa));
    say([req.pa, 'Asha <b>Rao', '₹250', 'Chai & cake'].every((t) => text().includes(t)), `${way} a picture reads our own QR code (${text().slice(0, 80)})`);
  }
  const href = doc.querySelector('.reading__actions a')?.getAttribute('href') ?? '';
  say(href.startsWith('/#pa=asha3@okaxis&pn='), `the maker link keeps the details after the # (${href})`);
  ways.choosing(await png(qrPng('javascript:alert(1)')));
  await settle(/isn't a UPI/);
  say(/isn't a UPI payment code/.test(text()) && !doc.querySelector('#reading a'), 'another QR code shows its text and no link');
  const blank = Object.assign(document.createElement('canvas'), { width: 200, height: 200 });
  ways.choosing(await png(blank.toDataURL()));
  await settle(/No QR code/);
  say(/No QR code found/.test(text()), 'an empty picture says no code was found');
  ways.choosing(new F(['hello'], 'a.txt', { type: 'text/plain' }));
  await settle(/isn't a picture/);
  say(/isn't a picture/.test(text()), 'a text file is turned away');
  const sent = frame.contentWindow.performance.getEntriesByType('resource').filter((e) => !/\/(assets|fonts|src|node_modules|@)|cloudflareinsights/.test(e.name));
  say(!sent.length, `the reader sends nothing (${sent.map((e) => e.name)})`);
  frame.remove();

  const filled = await open('/#pa=ravi@oksbi&pn=Ravi&am=20&tn=Chai', 390);
  const get = (id) => filled.contentDocument.getElementById(id).value;
  say(get('pa') === 'ravi@oksbi' && get('pn') === 'Ravi' && get('am') === '20' && get('tn') === 'Chai', 'the maker opens filled in');
  say(filled.contentWindow.location.hash === '', 'and clears the details from the address');
  filled.remove();
}

/* ---------- Handles, report, theme ---------- */

async function checkSmallPages() {
  let frame = await open('/handles', 390);
  let doc = frame.contentDocument;
  const input = doc.getElementById('handle-filter');
  const shown = () => [...doc.querySelectorAll('.handles tbody tr')].filter((r) => !r.hidden).length;
  const all = shown();
  input.value = '@okaxis';
  input.dispatchEvent(new Event('input'));
  say(all > 40 && shown() === 1, `the handle filter works (${shown()} of ${all})`);
  frame.remove();

  frame = await open('/', 390);
  doc = frame.contentDocument;
  const button = doc.getElementById('theme-switch');
  const first = button.getAttribute('aria-pressed');
  button.click();
  await wait(50);
  const now = button.getAttribute('aria-pressed');
  say(now !== first && doc.documentElement.dataset.theme === (now === 'true' ? 'dark' : 'light'), 'the theme switch turns and says so');
  await wait(500);
  say(doc.getElementById('preview').contentDocument.documentElement.dataset.theme === doc.documentElement.dataset.theme, 'the live preview follows the theme');
  say(doc.querySelectorAll('meta[name="theme-color"][media="all"]').length === 1, 'one browser bar colour applies');
  button.click();
  await wait(50);
  say(localStorage.getItem('theme') === null, "going back to the device's own setting forgets the choice");
  frame.remove();
}

/* ---------- Run ---------- */

const show = new URLSearchParams(location.search).get('show');
async function run() {
  if (show) {
    document.getElementById('state').textContent = show;
    for (const w of [320, 390, 480]) open(show + location.hash, w, 880);
  } else {
    const started = performance.now();
    localStorage.removeItem('theme');
    for (const part of [checkFold, checkMaker, checkReader, checkSmallPages, checkPages]) {
      try { await part(); } catch (e) { say(false, `${part.name} stopped: ${e.message}`); }
    }
    document.getElementById('state').textContent = `Done in ${Math.round((performance.now() - started) / 1000)}s. ${passed} passed, ${failed} failed.`;
  }
}
run();
