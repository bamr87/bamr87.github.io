// The site's sections, in the order the header shows them. The command palette,
// the mobile drawer and the footer read the same list.
export interface NavItem {
  label: string;
  to: string;
  /** Paths that light this item up besides its own. */
  also?: string[];
  blurb: string;
}

export const PRIMARY: NavItem[] = [
  { label: 'Projects', to: '/projects/', blurb: 'Every repository, with live health and activity' },
  { label: 'Pulse', to: '/pulse/', blurb: 'Live statistics and graphs for the fleet' },
  { label: 'Skills', to: '/skills/', blurb: 'Capabilities, with the code that proves them' },
  { label: 'Experience', to: '/experience/', blurb: 'Career history as a timeline', also: ['/profile/'] },
  { label: 'Roadmap', to: '/roadmap/', blurb: 'Planned, in progress and shipped' },
  { label: 'Demos', to: '/demos/', blurb: 'Animated diagrams and live apps' },
  { label: 'Writing', to: '/posts/', blurb: 'Posts and the Quest Log', also: ['/quest-log/', '/tags/'] },
  { label: 'Docs', to: '/docs/', blurb: 'Documentation for every project', also: ['/notes/', '/notebooks/'] },
];

export const SECONDARY: NavItem[] = [
  { label: 'Résumé', to: '/profile/', blurb: 'The full CV, also as JSON Resume' },
  { label: 'Quest Log', to: '/quest-log/', blurb: 'One deep dive per repository' },
  { label: 'Notes', to: '/notes/', blurb: 'Working notes and cheat sheets' },
  { label: 'Notebooks', to: '/notebooks/', blurb: 'Jupyter notebooks as Markdown' },
  { label: 'Tags', to: '/tags/', blurb: 'Everything by topic' },
  { label: 'Search', to: '/search/', blurb: 'Search the whole site' },
  { label: 'About', to: '/about/', blurb: 'How this site is built and governed' },
];

export function isActive(item: NavItem, pathname: string): boolean {
  return [item.to, ...(item.also ?? [])].some((p) => pathname === p || pathname === p.replace(/\/$/, '') || (p !== '/' && pathname.startsWith(p)));
}
