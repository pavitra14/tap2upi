import { Marked } from 'marked';
import { REPO_URL } from './config.js';

/** Split "---" front matter from the text. Values are strings, or JSON when they start with { or [. */
export function frontMatter(source) {
  const m = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { data: {}, body: source };
  const data = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    const value = line.slice(i + 1).trim();
    data[line.slice(0, i).trim()] = /^[[{]/.test(value) ? JSON.parse(value) : value;
  }
  return { data, body: source.slice(m[0].length) };
}

const slug = (s) => s.toLowerCase().replace(/<[^>]+>|&[^;]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** So the same Markdown works on GitHub and on the site. */
function siteLink(href) {
  if (/^(https?:|mailto:|#|\/)/.test(href)) return href;
  const [file, hash] = href.split('#');
  const guide = file.match(/^(?:\.\/|(?:\.\.\/)?(?:docs\/)?guides\/)?([\w-]+)\.md$/);
  if (guide && !file.startsWith('../')) return `/guides/${guide[1]}${hash ? `#${hash}` : ''}`;
  const doc = file.match(/^\.\.\/([\w-]+)\.md$/);
  if (doc) return `${REPO_URL}/blob/main/docs/${doc[1]}.md${hash ? `#${hash}` : ''}`;
  throw new Error(`Can't turn "${href}" into a site link`);
}

const marked = new Marked({
  gfm: true,
  renderer: {
    link({ href, title, tokens }) {
      return `<a href="${siteLink(href).replace(/&(?!amp;)/g, '&amp;').replace(/"/g, '&quot;')}"${title ? ` title="${title}"` : ''}>${this.parser.parseInline(tokens)}</a>`;
    },
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      return `<h${depth} id="${slug(text)}">${text}</h${depth}>\n`;
    },
  },
});

export const markdown = (body) => marked.parse(body)
  .replaceAll('<table>', '<div class="table-scroll" tabindex="0" role="region" aria-label="Table"><table>')
  .replaceAll('</table>', '</table></div>');
