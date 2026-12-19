// Analytics consent (UPS-FE-24): nothing is loaded until the visitor says yes,
// the answer is kept for a year, and a browser that sends Do Not Track or
// Global Privacy Control is never asked and never tracked.

export type Choice = 'granted' | 'denied';
const KEY = 'site_consent';
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

interface Stored {
  choice: Choice;
  at: number;
}

export function optedOutByBrowser(nav: { doNotTrack?: string | null; globalPrivacyControl?: boolean } = navigator as never): boolean {
  return nav.doNotTrack === '1' || nav.globalPrivacyControl === true;
}

export function readChoice(storage: Pick<Storage, 'getItem'> | null, now = Date.now()): Choice | null {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as Stored;
    if ((stored.choice !== 'granted' && stored.choice !== 'denied') || now - stored.at > YEAR_MS) return null;
    return stored.choice;
  } catch {
    return null;
  }
}

export function writeChoice(storage: Pick<Storage, 'setItem'> | null, choice: Choice, now = Date.now()): void {
  try {
    storage?.setItem(KEY, JSON.stringify({ choice, at: now } satisfies Stored));
  } catch {
    /* storage refused: the answer lasts for this visit */
  }
}

let loaded = false;
/** Load Google Analytics 4. Called only after consent; safe to call twice. */
export function loadAnalytics(id: string): void {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const w = window as unknown as { dataLayer: unknown[] };
  w.dataLayer = w.dataLayer ?? [];
  // gtag's own contract: it pushes the `arguments` object itself.
  // eslint-disable-next-line prefer-rest-params
  function gtag(..._args: unknown[]) { w.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', id, { anonymize_ip: true });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
}
