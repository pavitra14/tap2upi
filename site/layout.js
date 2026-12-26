// Shared pieces of every page. index.html and pay/index.html pull these in with
// <!-- @name --> comments; pages made from Markdown use them directly.
import { REPO_URL, SITE_URL } from './config.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Goes in every <head>, before the styles, so a saved theme is set before the first paint. */
export const themeHead = () => `<meta name="theme-color" content="#eef0ea" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#101613" media="(prefers-color-scheme: dark)">
  <script src="%THEME_JS%"></script>`;

export const head = ({ title, description, path, css = [], noindex }) => `
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE_URL}${path}">`}
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Tap2Upi">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${SITE_URL}${path}">
  <meta property="og:image" content="${SITE_URL}/og.png">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  ${themeHead()}
  <link rel="preload" href="/fonts/anek-latin.woff2" as="font" type="font/woff2" crossorigin>
  ${['styles', 'site', ...css].map((f) => `<link rel="stylesheet" href="/src/${f}.css">`).join('\n  ')}`;

export const header = () => `<a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <a class="wordmark" href="/" aria-label="Tap2Upi home">Tap2Upi</a>
    <nav aria-label="Site">
      <a href="/guides">Guides</a>
      <a href="/read">Read a QR code</a>
      <a class="nav-wide" href="${REPO_URL}">GitHub</a>
    </nav>
    <button type="button" class="theme-switch" id="theme-switch" aria-pressed="false" aria-label="Dark mode" hidden>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 2.8a7.2 7.2 0 0 1 0 14.4z" fill="currentColor"/></svg>
    </button>
  </header>`;

export const footer = () => `<footer class="site-footer">
    <nav class="site-footer__links" aria-label="More pages">
      <div>
        <h2>Make</h2>
        <a href="/upi-payment-link-generator">UPI payment link</a>
        <a href="/upi-qr-code-with-amount">QR code with an amount</a>
        <a href="/google-pay-qr-code">Google Pay QR code</a>
        <a href="/phonepe-qr-code">PhonePe QR code</a>
        <a href="/paytm-qr-code">Paytm QR code</a>
      </div>
      <div>
        <h2>Learn</h2>
        <a href="/guides">All guides</a>
        <a href="/guides/fake-upi-payments">Spot a fake payment</a>
        <a href="/guides/business-upi-id">Get a business UPI ID</a>
        <a href="/handles">UPI handles</a>
        <a href="/upi-qr-code-format">How UPI QR codes work</a>
      </div>
      <div>
        <h2>Tap2Upi</h2>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="/report">Report a pay link</a>
        <a href="${REPO_URL}">Code on GitHub</a>
      </div>
    </nav>
    <p>Free and open source. Made by <a href="https://pavitra.dev">Pavitra Behre</a>. Not affiliated with NPCI or any UPI app.</p>
  </footer>
  <script type="module" src="/src/theme-switch.js"></script>`;

/**
 * The maker: heading, form, result and live preview. One copy for every page.
 *
 * @param {object} o
 * @param {string} o.h1
 * @param {string} o.lede
 * @param {object} o.example  Details the preview and placeholders use.
 * @param {'link'|'qr'} [o.lead]  Which result comes first.
 * @param {string} [o.notice]  HTML for the note above the form.
 * @param {string} [o.idHelp]  HTML under the UPI ID field.
 * @param {boolean} [o.fixedAmount]  The page is about asking for a set amount.
 */
export const maker = ({ h1, lede, example, lead = 'link', notice = '', idHelp, fixedAmount = false }) => `<section class="hero" aria-labelledby="hero-title">
      <div class="hero__copy">
        <h1 id="hero-title">${h1}</h1>
        <p class="lede">${lede}</p>
        ${notice}
        <form class="form" id="form" novalidate autocomplete="off" data-lead="${lead}" data-example="${esc(JSON.stringify(example))}">
          <div class="field" data-payee="upi">
            <label for="pa">Your UPI ID</label>
            <input id="pa" name="pa" inputmode="email" spellcheck="false" autocapitalize="off" placeholder="${esc(example.pa)}" aria-describedby="pa-help pa-hint pa-error">
            <p class="field__help" id="pa-help">${idHelp ?? '<a href="/guides/find-your-upi-id">Where to find it</a> in your UPI app.'} <button type="button" class="text-button" id="use-bank">No UPI ID? Use a bank account</button></p>
            <p class="field__hint" id="pa-hint" role="status"></p>
            <p class="field__error" id="pa-error" hidden></p>
          </div>

          <div class="payee-bank" data-payee="bank" hidden>
            <div class="field">
              <label for="account">Bank account number</label>
              <input id="account" name="account" inputmode="numeric" spellcheck="false" placeholder="123456789012" maxlength="24" aria-describedby="account-help account-error">
              <p class="field__help" id="account-help">Check every digit. A wrong one can send money to somebody else.</p>
              <p class="field__error" id="account-error" hidden></p>
            </div>
            <div class="field">
              <label for="ifsc">IFSC</label>
              <input id="ifsc" name="ifsc" spellcheck="false" autocapitalize="characters" placeholder="HDFC0001234" maxlength="13" aria-describedby="ifsc-help ifsc-error">
              <p class="field__help" id="ifsc-help">11 characters, printed on your cheque book. <button type="button" class="text-button" id="use-upi">Use a UPI ID instead</button></p>
              <p class="field__error" id="ifsc-error" hidden></p>
            </div>
            <div class="caution" id="bank-caution">
              <p><strong>A UPI ID is the better choice if you have one.</strong> Some UPI apps may refuse to pay a bank account from a link or QR code.</p>
              <p>Anyone who has the link or the QR code can read your full account number, so share it only with people you know.</p>
            </div>
          </div>

          <div class="field">
            <label for="pn">Name <span class="optional">optional</span></label>
            <input id="pn" name="pn" autocapitalize="words" placeholder="${esc(example.pn ?? 'Asha Rao')}" maxlength="60" aria-describedby="pn-help">
            <p class="field__help" id="pn-help">Match your bank's record, or leave it empty. The payer's app shows the bank's name either way.</p>
          </div>
          <div class="field-row">
            <div class="field">
              <label for="am">Amount <span class="optional">optional</span></label>
              <div class="money">
                <span aria-hidden="true">₹</span>
                <input id="am" name="am" inputmode="decimal" placeholder="${fixedAmount ? esc(example.am) : 'Any'}" aria-describedby="am-help am-error">
              </div>
              <p class="field__help" id="am-help">${fixedAmount ? "The payer's app opens with this amount." : 'Leave empty to let people type it.'}</p>
              <p class="field__error" id="am-error" hidden></p>
            </div>
            <div class="field">
              <label for="tn">Note <span class="optional">optional</span></label>
              <input id="tn" name="tn" placeholder="${esc(example.tn ?? 'Thanks')}" maxlength="50" aria-describedby="tn-count">
              <p class="field__help" id="tn-count">Up to 50 characters.</p>
            </div>
          </div>

          <div class="field" id="ao-field">
            <label for="ao">Suggested amounts <span class="optional">optional</span></label>
            <input id="ao" name="ao" inputmode="decimal" placeholder="50, 100, 200" aria-describedby="ao-help ao-error">
            <p class="field__help" id="ao-help">For a tip jar: up to 4 amounts people can tap. Used when Amount is empty.</p>
            <p class="field__error" id="ao-error" hidden></p>
          </div>

          <section class="result" id="result" data-state="empty" aria-label="Your pay link and QR code">
            <div class="result__qr" id="qr"><p>Your QR code shows up here</p></div>
            <div class="result__link-box">
              <label for="link" class="result__label">Your pay link</label>
              <input id="link" class="result__link" readonly value="Fill in your UPI ID" tabindex="-1">
            </div>
            <div class="result__actions">
              <button type="button" class="button" id="copy-link" aria-disabled="true">Copy link</button>
              <button type="button" class="button" id="download-qr" aria-disabled="true">Download QR</button>
              <button type="button" class="button button--quiet" id="share" aria-disabled="true" hidden>Share</button>
              <a class="button button--quiet" id="open-link" href="/pay" target="_blank" rel="noopener" aria-disabled="true">Open pay page</a>
            </div>
            <div class="result__more">
            <details class="embed" data-needs="valid upi" hidden>
              <summary>Button for your website</summary>
              <p>Paste this where you want the button. It works on any site, with no script.</p>
              <pre class="embed__code" tabindex="0"><code id="embed-code"></code></pre>
              <button type="button" class="button button--quiet" id="copy-embed">Copy code</button>
            </details>
            <details class="embed" data-needs="valid" hidden>
              <summary>Direct UPI link</summary>
              <p>For an NFC tag, your own QR design or an app. It only opens where a UPI app is installed, and Linktree and most bio tools won't accept it.</p>
              <pre class="embed__code" tabindex="0"><code id="raw-link"></code></pre>
              <button type="button" class="button button--quiet" id="copy-raw">Copy UPI link</button>
            </details>
            </div>
          </section>
        </form>
      </div>

      <figure class="preview" aria-label="Live preview of your pay page">
        <div class="segmented" role="radiogroup" aria-label="Preview as">
          <button type="button" role="radio" aria-checked="true" data-platform="ios">iPhone</button>
          <button type="button" role="radio" aria-checked="false" data-platform="android">Android</button>
        </div>
        <div class="device">
          <iframe id="preview" title="Pay page preview" src="/pay?platform=ios#pa=${esc(example.pa)}" loading="lazy"></iframe>
        </div>
        <figcaption>What people see after they tap your link. Shown with example details until you type yours.</figcaption>
      </figure>
    </section>`;

/** The note about personal UPI IDs, for pages where people share a link. */
export const linkNotice = () => `<aside class="notice" role="note" aria-labelledby="notice-title">
          <svg class="notice__icon" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 10v6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="11" cy="6.6" r="1.1" fill="currentColor"/></svg>
          <div>
            <p class="notice__title" id="notice-title">Use a business UPI ID if you can</p>
            <p>NPCI, which runs UPI, tells apps not to allow payments that start from a link to a personal UPI ID. In our test Google Pay and Paytm blocked one and CRED paid. Scanning your QR code, or paying your UPI ID from inside the app, isn't covered by that rule. <a href="/guides/business-upi-id">How to get a business UPI ID</a>.</p>
          </div>
        </aside>`;

/** A page made of text. */
export const article = ({ path, title, h1, description, body, meta = '', script = '', css = [], crumb, noindex }) => `<!doctype html>
<html lang="en">
<head>${head({ title, description, path, css, noindex })}
</head>
<body class="site">
  ${header()}
  <main id="main">
    <article class="article">
      ${crumb ? `<p class="article__crumb"><a href="${crumb.href}">${esc(crumb.name)}</a></p>` : ''}
      <h1>${esc(h1)}</h1>
      ${meta}
      <div class="prose">${body}</div>
    </article>
  </main>
  ${footer()}
  <div class="toast" role="status" id="toast"></div>
  ${script ? `<script type="module" src="${script}"></script>` : ''}
</body>
</html>`;

/** A page that opens with the maker and goes on with its own text. */
export const landing = ({ path, title, h1, lede, description, body, example, lead, notice, idHelp, fixedAmount }) => `<!doctype html>
<html lang="en">
<head>${head({ title, description, path, css: ['make'] })}
</head>
<body class="site">
  ${header()}
  <main id="main">
    ${maker({ h1: esc(h1), lede: esc(lede), example, lead, notice, idHelp, fixedAmount })}
    <div class="article article--below"><div class="prose">${body}</div></div>
  </main>
  ${footer()}
  <div class="toast" role="status" id="toast"></div>
  <script type="module" src="/src/make.js"></script>
</body>
</html>`;
