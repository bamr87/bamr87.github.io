// The frame every page sits in: skip link, header with the primary sections,
// one <main>, the footer, and the things that float over a page (search,
// feedback, the analytics consent). UPS-FE-10..13.
import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import { ActionIcon, Burger, Button, Drawer, Kbd, Tooltip, useComputedColorScheme, useMantineColorScheme } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { spotlight } from '@mantine/spotlight';
import { IconMoon, IconSearch, IconSun } from '@tabler/icons-react';
import meta from 'virtual:site/meta';
import { PRIMARY, SECONDARY, isActive } from '../nav';
import { useFleet } from '../data/live';
import { ago } from '../lib/format';
import { SiteSearch } from './SiteSearch';
import { Feedback } from './Feedback';
import { Consent } from './Consent';
import { ErrorBoundary } from './ErrorBoundary';
import classes from './Shell.module.css';

const { site } = meta;

function ThemeToggle() {
  const { setColorScheme } = useMantineColorScheme();
  const scheme = useComputedColorScheme('light');
  // theme.css keys on data-theme; Mantine keeps its own attribute. One follows the other.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', scheme);
  }, [scheme]);
  const next = scheme === 'dark' ? 'light' : 'dark';
  return (
    <Tooltip label={`Switch to the ${next} theme`}>
      <ActionIcon variant="default" size={34} aria-label={`Switch to the ${next} theme`} aria-pressed={scheme === 'dark'} onClick={() => setColorScheme(next)}>
        {scheme === 'dark' ? <IconSun size={18} aria-hidden /> : <IconMoon size={18} aria-hidden />}
      </ActionIcon>
    </Tooltip>
  );
}

const LIVE_TEXT = {
  baked: 'Fleet data from the last build',
  checking: 'Checking the hub for fresher data',
  live: 'Fleet data refreshed from the hub',
  current: 'Fleet data is current with the hub',
  offline: 'Fleet data from the last build (the hub could not be reached)',
} as const;

function Footer() {
  const { fleet, state } = useFleet();
  return (
    <footer className={`${classes.footer} no-print`}>
      <div className={classes.footerInner}>
        <div>
          <p style={{ margin: 0, fontWeight: 680, fontSize: '1.05rem' }}>{site.title}</p>
          <p style={{ margin: '6px 0 14px', color: 'var(--ink-2)', maxWidth: '34ch' }}>{site.tagline}. People over profits.</p>
          <Button component={Link} to="/profile/" variant="light" size="xs">Read the résumé</Button>
        </div>
        <nav aria-label="Sections">
          <h2 className={classes.footerHeading}>Explore</h2>
          <ul className={classes.footerList}>{PRIMARY.map((i) => <li key={i.to}><Link to={i.to}>{i.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="More pages">
          <h2 className={classes.footerHeading}>More</h2>
          <ul className={classes.footerList}>{SECONDARY.map((i) => <li key={i.to}><Link to={i.to}>{i.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Elsewhere">
          <h2 className={classes.footerHeading}>Elsewhere</h2>
          <ul className={classes.footerList}>
            {site.links.map((l) => <li key={l.url}><a href={l.url} rel="noopener me">{l.label}</a></li>)}
            <li><a href={site.hub.site + '/'}>Harness Console</a></li>
            <li><a href="/feed.xml">Atom feed</a></li>
          </ul>
        </nav>
      </div>
      <div className={classes.footerMeta}>
        <span>
          <span className={classes.liveDot} data-state={state} aria-hidden />
          {LIVE_TEXT[state]}: <time dateTime={fleet.generated_at}>{ago(fleet.generated_at)}</time>
        </span>
        <span>
          © {new Date().getFullYear()} {site.title} · <a href={`https://github.com/${site.repository}`} rel="noopener">Source</a> · MIT
        </span>
      </div>
    </footer>
  );
}

export function Shell() {
  const { pathname, hash } = useLocation();
  const [menu, { close, toggle }] = useDisclosure(false);

  // A new page starts at its top; a link to a section goes to that section.
  useEffect(() => {
    close();
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, close]);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to the content</a>
      <header className={`${classes.header} no-print`}>
        <Link to="/" className={classes.brand} aria-label={`${site.title}, home`}>
          <img src={site.logo} alt="" width={30} height={30} />
          <span className={classes.brandName}>{site.title}</span>
        </Link>
        <nav className={classes.nav} aria-label="Primary">
          {PRIMARY.map((item) => (
            <NavLink key={item.to} to={item.to} className={classes.navLink} aria-current={isActive(item, pathname) ? 'page' : undefined}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className={classes.actions}>
          <button type="button" className={classes.searchButton} onClick={() => spotlight.open()} aria-label="Search the site">
            <IconSearch size={16} aria-hidden />
            <span className={classes.searchLabel}>Search</span>
            <Kbd className={classes.searchLabel}>/</Kbd>
          </button>
          <ThemeToggle />
          <Burger className={classes.burger} opened={menu} onClick={toggle} size="sm" aria-label={menu ? 'Close the menu' : 'Open the menu'} />
        </div>
      </header>

      <Drawer opened={menu} onClose={close} position="right" size="min(22rem, 100vw)" title="Menu" zIndex={1045}>
        <nav aria-label="All sections">
          {[...PRIMARY, ...SECONDARY].map((item) => (
            <Link key={item.to} to={item.to} className={classes.drawerLink} aria-current={isActive(item, pathname) ? 'page' : undefined}>
              <strong>{item.label}</strong>
              <span className={classes.drawerBlurb}>{item.blurb}</span>
            </Link>
          ))}
        </nav>
      </Drawer>

      <main id="main-content" className={classes.main} tabIndex={-1}>
        <ErrorBoundary resetKey={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
      <SiteSearch />
      <Feedback />
      <Consent />
    </>
  );
}
