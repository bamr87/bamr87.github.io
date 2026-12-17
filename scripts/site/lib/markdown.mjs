// Markdown → HTML for content written for Jekyll.
//
// The site left Jekyll (ADR 0002) but its content still carries Jekyll's
// dialect: Liquid tags and variables, kramdown attribute lists, `.md` links
// that jekyll-relative-links used to resolve. This module reads that dialect
// so the files did not have to be rewritten:
//
//   1. liquid()    resolves what can be resolved without a template engine
//                  (raw blocks, highlight blocks, `site.*`/`page.*` variables,
//                  the url filters) and drops the rest, reporting each drop;
//   2. kramdown()  removes attribute lists and extension tags;
//   3. render()    runs marked with a renderer that numbers headings, builds
//                  the table of contents, highlights code, rewrites links and
//                  images, and neutralises live embeds (scripts, iframes).
//
// Output is HTML the app injects after sanitising it again in the browser.
import { Marked } from 'marked';
import hljs from 'highlight.js/lib/common';

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Jekyll's default slugify: runs of anything but letters and digits become one hyphen. */
export function slugify(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{Nd}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/** kramdown-style heading id: letters, digits, spaces and dashes survive; spaces become dashes. */
export function headingId(text, used) {
  let id = String(text)
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z#0-9]+;/g, '')
    .replace(/[^\p{L}\p{Nd}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/^[^\p{L}]+/u, '');
  if (!id) id = 'section';
  const base = id;
  let n = 1;
  while (used.has(id)) id = `${base}-${n++}`;
  used.add(id);
  return id;
}

const lookup = (obj, dotted) => dotted.split('.').reduce((v, k) => (v == null ? undefined : v[k]), obj);

/** One `{{ … }}` expression: a literal or a site/page variable, through the few filters content uses. */
function evaluate(expr, vars) {
  const [head, ...filters] = expr.split('|').map((s) => s.trim());
  let value;
  const literal = /^(['"])(.*)\1$/.exec(head);
  if (literal) value = literal[2];
  else if (/^[\w.-]+$/.test(head)) value = lookup(vars, head.replace(/-/g, '_')) ?? lookup(vars, head);
  for (const f of filters) {
    const [name, argRaw = ''] = f.split(/:(.*)/s).map((s) => s.trim());
    const arg = /^(['"])(.*)\1$/.exec(argRaw)?.[2] ?? argRaw;
    if (name === 'default') value = value == null || value === '' ? arg : value;
    else if (name === 'relative_url') value = value == null ? value : String(value);
    else if (name === 'absolute_url') value = value == null ? value : (vars.site?.url ?? '') + String(value);
    else if (name === 'append') value = String(value ?? '') + arg;
    else if (name === 'prepend') value = arg + String(value ?? '');
    else if (name === 'escape' || name === 'strip' || name === 'markdownify') value = value == null ? value : String(value).trim();
    else if (name === 'downcase') value = String(value ?? '').toLowerCase();
    else if (name === 'upcase') value = String(value ?? '').toUpperCase();
    else return undefined; // a filter this reader does not model
  }
  if (value == null || typeof value === 'object') return undefined;
  return String(value);
}

const BLOCK_TAGS = ['for', 'if', 'unless', 'case', 'capture', 'comment', 'tablerow'];

/**
 * Resolve Liquid the way a reader without a template engine can.
 * @returns {{ text: string, dropped: string[] }} `dropped` names every construct removed unresolved.
 */
export function liquid(src, vars = {}) {
  const dropped = [];
  const raws = [];
  // Raw blocks are literal text: park them so nothing below touches their content.
  let text = src.replace(/\{%-?\s*raw\s*-?%\}([\s\S]*?)\{%-?\s*endraw\s*-?%\}/g, (_, body) => {
    raws.push(body);
    return `\u0000RAW${raws.length - 1}\u0000`;
  });
  text = text.replace(
    /\{%-?\s*highlight\s+([\w+#-]+)[^%]*%\}\n?([\s\S]*?)\{%-?\s*endhighlight\s*-?%\}/g,
    (_, lang, body) => `\n\`\`\`${lang}\n${body.replace(/\n$/, '')}\n\`\`\`\n`,
  );
  // Control-flow blocks need site data a static reader does not have: remove them whole, innermost first.
  for (const tag of BLOCK_TAGS) {
    const re = new RegExp(`\\{%-?\\s*${tag}\\b(?:(?!\\{%-?\\s*${tag}\\b)[\\s\\S])*?\\{%-?\\s*end${tag}\\s*-?%\\}`, 'g');
    let before;
    do {
      before = text;
      text = text.replace(re, () => {
        if (tag !== 'comment') dropped.push(`{% ${tag} %} block`);
        return '';
      });
    } while (text !== before);
  }
  text = text.replace(/\{%-?\s*([\w_]+)[^%]*?-?%\}/g, (_, tag) => {
    dropped.push(`{% ${tag} %}`);
    return '';
  });
  text = text.replace(/\{\{-?\s*([\s\S]*?)\s*-?\}\}/g, (whole, expr) => {
    const value = evaluate(expr, vars);
    if (value === undefined) {
      dropped.push(whole.length > 60 ? `${whole.slice(0, 57)}…` : whole);
      return '';
    }
    return value;
  });
  // eslint-disable-next-line no-control-regex
  text = text.replace(/\u0000RAW(\d+)\u0000/g, (_, i) => raws[Number(i)]);
  return { text, dropped };
}

/** Remove kramdown attribute lists and extension tags; marked has no notion of them. */
export function kramdown(src) {
  return src
    .replace(/^\{::[^}]*\}\s*$/gm, '')
    .replace(/^\{:\/[^}]*\}\s*$/gm, '')
    .replace(/\{::\/?[a-z_]+[^}]*\/?\}/g, '')
    .replace(/^\s*[*-]\s+TOC\s*\n\s*\{:toc\}\s*$/gim, '')
    .replace(/^\s*\{:[^}\n]*\}\s*$/gm, '')
    .replace(/[ \t]*\{:\s*[.#\w][^}\n]*\}/g, '');
}

const LIVE_EMBED = /<(script|style|link|meta|object|embed|form)\b[\s\S]*?(?:<\/\1\s*>|\/?>)/gi;

/** Turn live embeds into inert content: scripts and styles go; an iframe becomes a link to what it framed. */
export function neutralise(html) {
  return html
    .replace(/<iframe\b[^>]*\bsrc=(["'])(.*?)\1[^>]*>(?:[\s\S]*?<\/iframe\s*>)?/gi, (_, _q, src) => {
      if (!/^https:\/\//.test(src)) return '';
      let host = src;
      try {
        host = new URL(src).hostname;
      } catch {
        /* keep the raw value */
      }
      return `<p class="callout">Embedded content: <a href="${escapeHtml(src)}" rel="noopener">open it on ${escapeHtml(host)}</a>.</p>`;
    })
    .replace(/<iframe\b[\s\S]*?(?:<\/iframe\s*>|\/>)/gi, '')
    .replace(LIVE_EMBED, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

/**
 * @param {string} source  Markdown body (front matter already removed)
 * @param {object} ctx
 * @param {object} [ctx.vars]                  Liquid variables: `{ site, page }`
 * @param {boolean} [ctx.plain]                skip the Liquid and kramdown passes
 * @param {(href: string) => string} [ctx.link]   rewrites a link target (a `.md` path → its address)
 * @param {(src: string) => string|null} [ctx.image]  rewrites an image address; null drops the image
 */
export function render(source, ctx = {}) {
  const warnings = [];
  let md = source;
  // `plain` content was never written for Jekyll (this repo's own docs): braces in it are just text.
  if (!ctx.plain) {
    const { text: afterLiquid, dropped } = liquid(source, ctx.vars);
    for (const d of dropped) warnings.push(`liquid dropped: ${d}`);
    md = kramdown(afterLiquid);
  }

  const toc = [];
  const used = new Set();
  const images = [];
  const link = ctx.link ?? ((h) => h);
  const image = ctx.image ?? ((s) => s);

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const plain = inner.replace(/<[^>]+>/g, '');
        const id = headingId(plain, used);
        if (depth === 2 || depth === 3) toc.push({ id, text: plain.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"'), depth });
        // Content headings start one level down: the page's own <h1> is its title.
        const level = Math.min(depth + (ctx.demote === false ? 0 : 1), 6);
        return `<h${level} id="${id}">${inner}<a class="heading-anchor" href="#${id}" aria-label="Link to this section">#</a></h${level}>\n`;
      },
      code({ text, lang }) {
        const language = (lang ?? '').trim().split(/\s+/)[0].toLowerCase();
        if (language === 'mermaid') {
          return `<figure class="diagram-source"><figcaption>Diagram source (Mermaid)</figcaption><pre><code>${escapeHtml(text)}</code></pre></figure>\n`;
        }
        const known = language && hljs.getLanguage(language);
        const body = known ? hljs.highlight(text, { language, ignoreIllegals: true }).value : escapeHtml(text);
        return `<pre><code class="hljs${known ? ` language-${language}` : ''}">${body}</code></pre>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const target = link(href ?? '');
        const external = /^https?:\/\//.test(target);
        return `<a href="${escapeHtml(target)}"${title ? ` title="${escapeHtml(title)}"` : ''}${external ? ' rel="noopener"' : ''}>${inner}</a>`;
      },
      image({ href, title, text }) {
        const src = image(href ?? '');
        if (src === null) {
          warnings.push(`missing image: ${href}`);
          return text ? `<em class="missing-image">[image: ${escapeHtml(text)}]</em>` : '';
        }
        images.push(src);
        return `<img src="${escapeHtml(src)}" alt="${escapeHtml(text ?? '')}"${title ? ` title="${escapeHtml(title)}"` : ''} loading="lazy" decoding="async">`;
      },
      table(token) {
        const cell = (c, tag) => `<${tag}${c.align ? ` style="text-align:${c.align}"` : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        const head = `<thead><tr>${token.header.map((c) => cell(c, 'th')).join('')}</tr></thead>`;
        const body = `<tbody>${token.rows.map((r) => `<tr>${r.map((c) => cell(c, 'td')).join('')}</tr>`).join('')}</tbody>`;
        return `<div class="table-wrap"><table>${head}${body}</table></div>\n`;
      },
    },
  });

  let html = neutralise(marked.parse(md));
  // Raw HTML images and videos written by hand get the same address rewrite.
  html = html.replace(/<(img|video|source)\b([^>]*?)\bsrc=(["'])(.*?)\3/gi, (whole, tag, pre, q, src) => {
    if (/loading="lazy"/.test(whole) && tag === 'img') return whole; // already rendered above
    const next = image(src);
    if (next === null) {
      warnings.push(`missing media: ${src}`);
      return `<${tag}${pre} data-missing-src=${q}${escapeHtml(src)}${q}`;
    }
    return `<${tag}${pre}src=${q}${escapeHtml(next)}${q}`;
  });
  html = html.replace(/<a\b([^>]*?)\bhref=(["'])(.*?)\2/gi, (whole, pre, q, href) => {
    if (/rel="noopener"/.test(whole)) return whole;
    return `<a${pre}href=${q}${escapeHtml(link(href))}${q}`;
  });

  const plain = html
    .replace(/<a class="heading-anchor"[\s\S]*?<\/a>/g, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = plain ? plain.split(' ').length : 0;
  return { html, toc, plain, words, images, warnings };
}

/** The first sentence-ish of some plain text, for a description nobody wrote. */
export function excerpt(plain, max = 180) {
  if (plain.length <= max) return plain;
  const cut = plain.slice(0, max);
  const stop = cut.lastIndexOf('. ');
  return stop > max * 0.5 ? cut.slice(0, stop + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

export { escapeHtml };
