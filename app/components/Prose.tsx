// Renders a document's HTML. The build made it from this repository's own
// Markdown and already removed scripts and frames; it is sanitised again here,
// in the browser, before it touches the page. Links to this site's own pages
// navigate without a reload.
import { useMemo, type MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import DOMPurify from 'dompurify';

const ALLOWED = { ADD_ATTR: ['loading', 'decoding', 'controls', 'data-missing-src'], FORBID_TAGS: ['style', 'form', 'iframe'], FORBID_ATTR: ['style'] };

export function Prose({ html }: { html: string }) {
  const navigate = useNavigate();
  // Table cells carry a text-align style the build wrote; everything else's style is dropped.
  const clean = useMemo(() => DOMPurify.sanitize(html.replace(/ style="text-align:(left|right|center)"/g, ' data-align="$1"'), ALLOWED).replace(/ data-align="(left|right|center)"/g, ' style="text-align:$1"'), [html]);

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
