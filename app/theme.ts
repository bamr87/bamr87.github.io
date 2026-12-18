// Mantine, drawn in the bashOS palette: the same mapping the Harness Console
// uses (bamr87/bamr87 tools/console/web/src/theme.ts).
//
// No hex value for a base role lives here. /theme.css (generated in the hub by
// tools/fleetcore/theme.py, vendored byte-identical) defines the roles; this
// file points Mantine's variables at them, so a colour changed in fleetcore
// changes the console, the terminal dash and this site together. The roles this
// site adds (chart series, the hero's glow) are declared here per colour
// scheme, through the same CSS-variables resolver.
import { createTheme, rem, type CSSVariablesResolver } from '@mantine/core';

/** Layout constants the shell and pages share (theme.other, typed below). */
export const LAYOUT = {
  contentMaxWidth: rem(1240),
  proseMaxWidth: rem(760),
  headerHeight: 60,
} as const;

export const theme = createTheme({
  primaryColor: 'cyan',
  defaultRadius: 'md',
  fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  fontFamilyMonospace: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  headings: { fontWeight: '680' },
  cursorType: 'pointer',
  respectReducedMotion: true,
  // Static twins of postcss.config.cjs: keep both in step.
  breakpoints: { xs: '36em', sm: '48em', md: '62em', lg: '75em', xl: '88em' },
  other: LAYOUT,
  components: {
    Tooltip: { defaultProps: { withArrow: true, multiline: true, maw: 320, openDelay: 150 } },
    Paper: { defaultProps: { withBorder: true, radius: 'md' } },
    Badge: { defaultProps: { radius: 'xl', tt: 'none', fw: 500 } },
    Progress: { defaultProps: { size: 'sm', radius: 'xl' } },
    Kbd: { defaultProps: { size: 'xs' } },
    Anchor: { defaultProps: { underline: 'hover' } },
    SegmentedControl: { styles: { root: { maxWidth: '100%', overflowX: 'auto' } } },
  },
});

// Mantine's variables, re-pointed at the fleetcore roles.
const shared = {
  '--mantine-color-body': 'var(--page)',
  '--mantine-color-text': 'var(--ink)',
  '--mantine-color-dimmed': 'var(--ink-2)',
  '--mantine-color-placeholder': 'var(--muted)',
  '--mantine-color-anchor': 'var(--accent)',
  '--mantine-color-error': 'var(--critical)',
  '--mantine-color-default': 'var(--surface)',
  '--mantine-color-default-hover': 'var(--panel)',
  '--mantine-color-default-color': 'var(--ink)',
  '--mantine-color-default-border': 'var(--grid)',
  '--mantine-primary-color-filled': 'var(--accent)',
  '--mantine-primary-color-filled-hover': 'color-mix(in srgb, var(--accent) 86%, var(--ink))',
  '--mantine-primary-color-light': 'color-mix(in srgb, var(--accent) 14%, transparent)',
  '--mantine-primary-color-light-hover': 'color-mix(in srgb, var(--accent) 22%, transparent)',
  '--mantine-primary-color-light-color': 'var(--accent)',
};

export const resolver: CSSVariablesResolver = () => ({
  variables: {},
  light: { ...shared, '--mantine-primary-color-contrast': '#ffffff' },
  dark: {
    ...shared,
    '--mantine-primary-color-contrast': 'var(--page)',
    // Mantine's dark scale, re-pointed at the bashOS dark roles.
    '--mantine-color-dark-0': 'var(--ink)',
    '--mantine-color-dark-1': 'var(--ink-2)',
    '--mantine-color-dark-2': 'var(--ink-2)',
    '--mantine-color-dark-3': 'var(--muted)',
    '--mantine-color-dark-4': 'var(--grid)',
    '--mantine-color-dark-5': 'var(--grid)',
    '--mantine-color-dark-6': 'var(--panel)',
    '--mantine-color-dark-7': 'var(--surface)',
    '--mantine-color-dark-8': 'var(--page)',
    '--mantine-color-dark-9': 'var(--page)',
  },
});

/** A health level as the hub reports it, and the role colour that draws it. */
export type Level = 'green' | 'amber' | 'red' | 'unknown';
export const levelColor: Record<Level, string> = {
  green: 'var(--good)',
  amber: 'var(--warning)',
  red: 'var(--critical)',
  unknown: 'var(--muted)',
};

declare module '@mantine/core' {
  export interface MantineThemeOther {
    contentMaxWidth: string;
    proseMaxWidth: string;
    headerHeight: number;
  }
}
