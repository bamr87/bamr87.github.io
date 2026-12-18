// Renders a document's HTML. The build made it from this repository's own
// Markdown and already removed scripts and frames; it is sanitised again here,
// in the browser, before it touches the page. Links to this site's own pages
// navigate without a reload.
import { useMemo, type MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import DOMPurify from 'dompurify';

// The same policy as the build's (scripts/site/lib/markdown.mjs, which explains the id rule); keep the two in step.
const POLICY = {
  FORBID_TAGS: ['script', 'style', 'iframe', 'frame', 'object', 'embed', 'form', 'link', 'meta', 'base'],
  FORBID_ATTR: ['style', 'name'],
  ADD_ATTR: ['loading', 'decoding', 'controls', 'target'],
  SANITIZE_DOM: false,
};
const SAFE_ID = /^[\p{Ll}\p{Lo}\p{Nd}][\p{Ll}\p{Lo}\p{Nd}-]*$/u;
const RESERVED_IDS = new Set(['process', 'global', 'module', 'exports', 'define', 'require', 'gtag', 'google', 'chrome', 'opera', 'safari']);
DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
  if (data.attrName === 'id' && (!SAFE_ID.test(data.attrValue) || RESERVED_IDS.has(data.attrValue))) data.keepAttr = false;
});

export function Prose({ html }: { html: string }) {
  const navigate = useNavigate();
  const clean = useMemo(() => DOMPurify.sanitize(html, POLICY), [html]);

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest('a');
    const href = a?.getAttribute('href');
    if (!a || !href || a.target === '_blank' || a.hasAttribute('download')) return;
    // In-page anchors and other origins are the browser's; files (feeds, images, the résumé JSON) too.
    if (!href.startsWith('/') || href.startsWith('//') || /\.[a-z0-9]{2,5}(?:[?#]|$)/i.test(href) || href.startsWith('/bamr87/') || href.startsWith('/beit-shawarma/')) return;
    e.preventDefault();
    navigate(href);
  };

  return <div className="prose" onClick={onClick} dangerouslySetInnerHTML={{ __html: clean }} />;
}
