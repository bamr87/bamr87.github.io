// Mantine's standard PostCSS setup, the same as the Harness Console's
// (bamr87/bamr87 tools/console/web/postcss.config.cjs): the preset gives CSS
// modules `rem()`, `light-dark()` and the `@mixin hover` family, and
// postcss-simple-vars makes the theme breakpoints usable inside media queries.
// Keep these values equal to theme.breakpoints in app/theme.ts.
module.exports = {
  plugins: {
    'postcss-preset-mantine': {},
    'postcss-simple-vars': {
      variables: {
        'mantine-breakpoint-xs': '36em',
        'mantine-breakpoint-sm': '48em',
        'mantine-breakpoint-md': '62em',
        'mantine-breakpoint-lg': '75em',
        'mantine-breakpoint-xl': '88em',
      },
    },
  },
};
