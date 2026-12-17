# Charts: forms, colours and the checks they passed

> The rules the site's charts follow and the record of the colour validation: which palette, against which surfaces, with what results.

Every chart is drawn by hand in SVG or HTML (`app/viz/`). There is no chart library.

## Rules

- **The data's job picks the form.** A single value is a stat tile, not a one-bar chart. Parts compared with each other are ranked bars on one baseline. One whole split at a glance is a segmented bar. A trend is a line. There are no pies and no dual axes: two measures of different scale get a chart each.
- **One hue for one series.** Bars in a chart share one colour; a second series, where one exists, takes the second slot. Ordered levels (activity, roadmap stage) take five steps of one hue.
- **Status colours are reserved.** Green, amber and red mean health, come from the hub's palette, and always ride with an icon and a word.
- **Text wears text colours.** Labels, values and legends use the ink roles, never a series colour.
- **Values are reachable three ways:** on hover, on keyboard focus, and in a table of the same rows ("Show table").
- **Thin marks.** Columns are at most 24 px wide with a 4 px rounded data end, lines are 2 px, grids are solid hairlines.

## Palette

The base roles (`--page`, `--surface`, `--ink`, `--accent`, `--good`, `--warning`, `--critical`) are the hub's bashOS palette in `public/theme.css`. The chart roles are declared in `app/styles.css`:

| Role | Light | Dark | Used for |
| --- | --- | --- | --- |
| `--viz-series-1` | `#0096a6` | `#00a9b5` | The one series of a chart |
| `--viz-series-2` | `#e0622e` | `#d95926` | A second series; the hub; the selected role |
| `--viz-ramp-1` to `-5` | `#5db3bc` `#2a9ba6` `#008089` `#00626a` `#00454b` | `#0e5a62` `#0a7882` `#0098a4` `#3cbac5` `#8fe0e7` | Ordered levels; more is darker in light, lighter in dark |

The two series colours are the Harness Console's.

## Validation record (2026-12-17)

Checked with the dataviz skill's `validate_palette.js` (OKLab ΔE ×100; colour-vision deficiency simulated with Machado 2009 at full severity).

| Palette | Mode and surface | Result |
| --- | --- | --- |
| Series 1 and 2, all pairs | light on `#ffffff` and `#f4f6f8` | all checks pass |
| Series 1 and 2, all pairs | dark on `#151a20` and `#101418` | all checks pass |
| Ramp, ordinal | light on `#ffffff` (light end 2.43:1) and `#f4f6f8` (2.24:1) | all checks pass |
| Ramp, ordinal | dark on `#151a20` (dark end 2.21:1) and `#101418` | all checks pass |

A third categorical hue from the palette's highlight role was rejected: against the series cyan in dark mode it measured ΔE 0.5 under deuteranopia. The site therefore never shows more than two series colours together.

Text contrast (WCAG 2): the status roles are at least 4.9:1 on their surfaces in both modes. The accent `#008a94` is 4.15:1 on white, so links use a darker step, `#00727d`.
