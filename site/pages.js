// Every page made from Markdown: guides from docs/guides, the rest from site/pages.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { HANDLES, HANDLE_SOURCES } from '../src/handles.js';
import { REPO_URL, REPORT_EMAIL, SITE_URL } from './config.js';
import { article, esc, landing, linkNotice } from './layout.js';
import { frontMatter, markdown } from './markdown.js';

const root = resolve(import.meta.dirname, '..');
const read = (dir) => readdirSync(resolve(root, dir))
  .filter((f) => f.endsWith('.md') && f !== 'README.md')
  .map((f) => ({ name: f.slice(0, -3), ...frontMatter(readFileSync(resolve(root, dir, f), 'utf8')) }));

export const longDate = (iso) => new Date(`${iso}T00:00:00Z`)
  .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const stamp = (word, iso) => `<p class="article__meta">${word} <time datetime="${iso}">${longDate(iso)}</time></p>`;

const need = (page, ...keys) => {
  for (const k of keys) if (!page.data[k]) throw new Error(`${page.name}.md needs "${k}" in its front matter`);
  return page;
};

/** Blocks a Markdown page can ask for with a line like {{handles}}. */
const BLOCKS = {
  handles: () => `<div class="handle-filter field" hidden>
  <label for="handle-filter">Find a handle, app or bank</label>
  <input id="handle-filter" type="search" autocomplete="off" spellcheck="false" placeholder="okaxis">
  <p class="field__help" id="handle-count" role="status"></p>
</div>
<div class="table-scroll" tabindex="0" role="region" aria-label="UPI handles">
<table class="handles"><thead><tr><th scope="col">Handle</th><th scope="col">App</th><th scope="col">Bank behind it</th></tr></thead>
<tbody>${HANDLES.map((h) => `<tr><td><code>@${h.handle}</code></td><td>${esc(h.app)}</td><td>${esc(h.bank)}</td></tr>`).join('')}</tbody></table></div>`,

  'handle-sources': () => `<ul>${Object.entries(HANDLE_SOURCES)
    .map(([id, s]) => `<li><a href="${esc(s.url)}">${esc(s.name)}</a>, checked ${longDate(s.checked)}. ${HANDLES.filter((h) => h.source === id).length} handles.${s.note ? ` ${esc(s.note)}` : ''}</li>`).join('')}</ul>`,

  'report-contact': () => (REPORT_EMAIL
    ? `<p><a class="button button--primary button--inline" id="report-email" data-email="${esc(REPORT_EMAIL)}" href="mailto:${esc(REPORT_EMAIL)}?subject=Misused%20pay%20link">Email a report</a></p>
<p>Or write to ${esc(REPORT_EMAIL)}. Include the pay link and say what happened. If you came here from a pay page, the link is filled in for you.</p>`
    : `<p>This site has no report address yet, so the steps above are the ones that count. The bank and the cybercrime helpline can act on a UPI ID. We can't.</p>`),

  reader: () => `<div class="reader">
  <label class="drop" id="drop">
    <input type="file" id="file" accept="image/*" class="visually-hidden">
    <strong>Choose a picture</strong>
    <span>or drop it here, or paste a screenshot</span>
  </label>
  <section class="reading" id="reading" aria-live="polite" aria-label="What the QR code says"></section>
</div>
<noscript><p>Reading a QR code happens in your browser, so this page needs JavaScript.</p></noscript>`,

  guides: (pages) => `<ul class="guide-list">${pages.filter((p) => p.guide).map((p) => `<li><a href="${p.path}">${esc(p.h1)}</a><p>${esc(p.description)}</p></li>`).join('')}</ul>`,
};

const VALUES = { site: SITE_URL, repo: REPO_URL };

function render(body, pages) {
  const html = markdown(body.replace(/\{\{(site|repo)\}\}/g, (_, k) => VALUES[k]));
  return html.replace(/<p>\{\{([\w-]+)\}\}<\/p>/g, (_, name) => {
    if (!BLOCKS[name]) throw new Error(`Unknown block {{${name}}}`);
    return BLOCKS[name](pages);
  });
}

export function loadPages() {
  const pages = [];

  for (const page of read('docs/guides').map((p) => need(p, 'title', 'description', 'checked', 'order'))) {
    const { data, body } = page;
    const h1 = body.match(/^# (.+)$/m)?.[1];
    if (!h1) throw new Error(`docs/guides/${page.name}.md needs a # heading`);
    pages.push({
      path: `/guides/${page.name}`,
      guide: true,
      order: Number(data.order),
      h1,
      description: data.description,
      render() {
        return article({
          path: this.path,
          title: `${data.title} · Tap2Upi`,
          description: data.description,
          h1,
          crumb: { href: '/guides', name: 'Guides' },
          meta: stamp('Last checked', data.checked),
          body: render(body.replace(/^# .+$/m, ''), pages),
        });
      },
    });
  }
  pages.sort((a, b) => a.order - b.order);

  for (const page of read('site/pages').map((p) => need(p, 'title', 'description', 'h1'))) {
    const { data, body } = page;
    const path = `/${page.name}`;
    pages.push({
      path,
      noindex: data.draft === 'yes',
      render: () => {
        const common = { path, noindex: data.draft === 'yes', title: `${data.title} · Tap2Upi`, description: data.description, h1: data.h1, body: render(body, pages) };
        if (data.example) {
          return landing({
            ...common,
            lede: data.lede,
            example: data.example,
            lead: data.lead,
            idHelp: data.idHelp,
            fixedAmount: data.fixedAmount === 'yes',
            notice: data.notice === 'link' ? linkNotice() : '',
          });
        }
        return article({
          ...common,
          meta: data.draft === 'yes' ? '<p class="article__meta">Draft. The final version replaces this one once it has been approved.</p>' : data.checked ? stamp('Last checked', data.checked) : data.changed ? stamp('Last changed', data.changed) : '',
          script: data.script,
          css: data.css,
        });
      },
    });
  }
  return pages;
}
