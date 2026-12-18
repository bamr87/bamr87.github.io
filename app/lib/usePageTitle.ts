import { useEffect } from 'react';
import meta from 'virtual:site/meta';

/** The tab's title, as the built page for the same address carries it. */
export function usePageTitle(title: string | null): void {
  useEffect(() => {
    document.title = title ? `${title} | ${meta.site.title}` : (meta.routes.find((r) => r.path === '/')?.title ?? meta.site.title);
  }, [title]);
}
