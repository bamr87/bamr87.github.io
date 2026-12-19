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
//                  the table of contents and highlights code; then, on a parsed
//                  DOM, rewrites links and media addresses, turns frames into
//                  links and sanitises the result with DOMPurify.
//
// The sanitiser is a real HTML parser, not a set of regular expressions: the
// HTML this module returns is written into static pages as it is (and
// sanitised once more in the browser before the app injects it).
import { Marked } from 'marked';
import hljs from 'highlight.js/lib/common';
import { JSDOM } from 'jsdom';
import createDOMPurify from 'dompurify';

const { window } = new JSDOM('');
const purify = createDOMPurify(window);
// The same policy as the browser's (app/components/Prose.tsx); keep the two in step.
//
// DOMPurify's own id check (SANITIZE_DOM) drops any id that is also a property of `document`, which
// would remove the anchors of ordinary headings: "Title", "Links", "Images", "Location". It is
// replaced here by a narrower rule that keeps those anchors and still stops an id from defining a
// global a script might probe: an id is a lower-case slug (so it can never spell a camelCase
// global), `name` is not allowed at all, and headingId() never produces a reserved word.
const SANITIZE = {
  FORBID_TAGS: ['script', 'style', 'iframe', 'frame', 'object', 'embed', 'form', 'link', 'meta', 'base'],
  FORBID_ATTR: ['style', 'name'],
  ADD_ATTR: ['loading', 'decoding', 'controls', 'target'],
  SANITIZE_DOM: false,
};
export const SAFE_ID = /^[\p{Ll}\p{Lo}\p{Nd}][\p{Ll}\p{Lo}\p{Nd}-]*$/u;
/** Lower-case names a script may test for with `typeof x` or `window.x`; an element id would define them. */
export const RESERVED_IDS = new Set(['process', 'global', 'module', 'exports', 'define', 'require', 'gtag', 'google', 'chrome', 'opera', 'safari']);
purify.addHook('uponSanitizeAttribute', (_node, data) => {
  if (data.attrName === 'id' && (!SAFE_ID.test(data.attrValue) || RESERVED_IDS.has(data.attrValue))) data.keepAttr = false;
});

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** Parse an HTML fragment into an inert DOM (a <template>: nothing in it loads or runs). */
function fragment(html) {
  const template = window.document.createElement('template');
  template.innerHTML = html;
  return template;
}

/** Jekyll's default slugify: runs of anything but letters and digits become one hyphen. */
export function slugify(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{Nd}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
}

/** kramdown-style heading id from a heading's plain text: letters, digits, spaces and dashes survive; spaces become dashes. */
export function headingId(text, used) {
  let id = String(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{Nd}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/^[^\p{L}]+/u, '');
  if (!id) id = 'section';
  if (RESERVED_IDS.has(id)) id = `${id}-section`;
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

/** In a parsed fragment, replace each frame with a link to what it framed (https only; anything else just goes). */
function framesToLinks(root) {
  for (const frame of [...root.querySelectorAll('iframe')]) {
    const src = frame.getAttribute('src') ?? '';
    let url = null;
    try {
      url = new URL(src);
    } catch {
      /* not an absolute address */
    }
    if (url?.protocol !== 'https:') {
      frame.remove();
      continue;
    }
    const p = window.document.createElement('p');
    p.className = 'callout';
    const a = window.document.createElement('a');
    a.href = url.href;
    a.rel = 'noopener';
    a.textContent = `open it on ${url.hostname}`;
    p.append('Embedded content: ', a, '.');
    frame.replaceWith(p);
  }
}

/**
 * Turn live embeds into inert content: a frame becomes a link to what it framed, and scripts, styles,
 * forms and inline handlers go. Done on a parsed DOM by DOMPurify, so nested or malformed markup
 * cannot leave a fragment behind.
 */
export function neutralise(html) {
  const tpl = fragment(html);
  framesToLinks(tpl.content);
  return purify.sanitize(tpl.innerHTML, SANITIZE);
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
  const link = ctx.link ?? ((h) => h);
  const image = ctx.image ?? ((s) => s);

  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        // The heading's words, read from the parsed inline HTML: no tags, entities decoded once.
        const plain = fragment(inner).content.textContent ?? '';
        const id = headingId(plain, used);
        if (depth === 2 || depth === 3) toc.push({ id, text: plain.trim(), depth });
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
      table(token) {
        const cell = (c, tag) => `<${tag}${c.align ? ` data-align="${c.align}"` : ''}>${this.parser.parseInline(c.tokens)}</${tag}>`;
        const head = `<thead><tr>${token.header.map((c) => cell(c, 'th')).join('')}</tr></thead>`;
        const body = `<tbody>${token.rows.map((r) => `<tr>${r.map((c) => cell(c, 'td')).join('')}</tr>`).join('')}</tbody>`;
        return `<div class="table-wrap"><table>${head}${body}</table></div>\n`;
      },
    },
  });

  // From here on the document is a DOM: addresses are rewritten on elements, and the sanitiser has the last word.
  const tpl = fragment(marked.parse(md));
  const root = tpl.content;
  framesToLinks(root);

  const images = [];
  for (const el of [...root.querySelectorAll('img[src], video[src], source[src]')]) {
    const src = el.getAttribute('src');
    const next = image(src);
    if (next === null) {
      warnings.push(`missing ${el.tagName === 'IMG' ? 'image' : 'media'}: ${src}`);
      const alt = el.getAttribute('alt');
      if (el.tagName === 'IMG' && alt) {
        const note = window.document.createElement('em');
        note.className = 'missing-image';
        note.textContent = `[image: ${alt}]`;
        el.replaceWith(note);
      } else el.remove();
      continue;
    }
    el.setAttribute('src', next);
    if (el.tagName === 'IMG') {
      el.setAttribute('loading', 'lazy');
      el.setAttribute('decoding', 'async');
      images.push(next);
    }
  }
  for (const a of [...root.querySelectorAll('a[href]')]) {
    if (a.classList.contains('heading-anchor')) continue;
    const target = link(a.getAttribute('href') ?? '');
    a.setAttribute('href', target);
    if (/^https?:\/\//.test(target)) a.setAttribute('rel', 'noopener');
  }

  const html = purify.sanitize(tpl.innerHTML, SANITIZE);

  // The words a reader reads: no code blocks, no anchor marks.
  const text = fragment(html).content;
  for (const el of [...text.querySelectorAll('pre, .heading-anchor')]) el.remove();
  const plain = (text.textContent ?? '').replace(/\s+/g, ' ').trim();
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
