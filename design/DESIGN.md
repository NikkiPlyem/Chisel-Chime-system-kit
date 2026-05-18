# Chisel & Chime — Design system guide

Agent and developer reference for building enterprise **SaaS** UIs with this system.

## Source of truth

| Asset | Path | Purpose |
| --- | --- | --- |
| Figma export | `tokens/figma.variables.json` | Raw variables from Figma (re-export when design changes) |
| Resolved tokens | `dist/tokens.resolved.json` | Semantic + primitive values for light/dark |
| CSS variables | `dist/tokens.css` | Drop into apps (`@import` or link in HTML) |
| Token lookup table | `dist/TOKENS.md` | Auto-generated variable names and hex values |

After updating the Figma JSON, run:

```bash
npm run build:tokens
```

## Collections in Figma

- **Primitive** — palette (Color/…), spacing scale, type sizes/weights/families. Do not use palette names directly in product UI.
- **Tokens** — semantic roles with **Light Mode** and **Dark Mode**. Always use these in UI.
- **Shadow** — elevation parts (combined in semantic `Shadow/Shadow`).

## Rules for implementation

### Colors

1. Use **semantic** CSS variables only, e.g. `var(--text-primary)`, `var(--surface-primary)`, `var(--border-neutral)`.
2. Never hardcode hex/rgb in components except in token build output.
3. Use **component** tokens for controls, e.g. `var(--components-button-primary-resting)`, not generic purple from the primitive scale.
4. **Messaging** tokens (`--messaging-success`, `--messaging-error`, etc.) are for alerts, banners, and status — not body text.
5. Preserve Figma typos in token names when referencing CSS vars: `--text-sublte`, `--surface-seconday`.

### Theming

- Default theme: light. Set `data-theme="dark"` on `<html>` or a root layout wrapper for dark mode.
- Import once: `dist/tokens.css` (includes primitives + light + dark scopes).

```html
<html data-theme="light">
  <link rel="stylesheet" href="dist/tokens.css" />
</html>
```

```css
.card {
  background: var(--surface-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-minimal);
}
```

### Typography

- Families: `--typeface-family-header`, `--typeface-family-body`, `--typeface-family-label`, etc. (see `dist/tokens.primitives.css` for string values).
- Sizes: `--typeface-size-md` through `--typeface-size-4xl-2` (px).
- Weights: `--typeface-weight-regular`, `--typeface-weight-medium`, `--typeface-weight-semibold`, `--typeface-weight-bold`.

### Spacing

Use the primitive spacing scale only: `--spacing-1` (4px) through `--spacing-13` (80px). Prefer `--spacing-5` (16px) as the default gutter; `--spacing-6` (24px) for section gaps.

### Layout (enterprise)

- Max content width: 1280px for dashboards; 960px for forms.
- Page padding: `var(--spacing-6)` horizontal on desktop, `var(--spacing-5)` on mobile.
- Prefer clear hierarchy: one primary action per view (`--components-button-primary-resting`).
- Data-dense tables: `--surface-minimal` rows, `--border-minimal` dividers, `--text-secondary` for supporting columns.

### SaaS product UI

This system targets **data-dense SaaS tools** (dashboards, admin panels, CRMs, ops consoles). Optimize for information on screen, not marketing-style whitespace.

#### Density and whitespace

- **Keep whitespace limited.** Users need to scan tables, filters, and metrics without excessive scrolling.
- Default in-component padding: `var(--spacing-4)` (12px) or `var(--spacing-5)` (16px). Use `var(--spacing-6)` (24px) only between major sections, not between every row or field.
- Avoid `var(--spacing-8)` and larger inside panels, tables, or form stacks unless separating distinct page regions.
- Do not use hero sections, oversized illustrations, or full-viewport empty areas on standard app screens.
- Prefer horizontal toolbars (filters, actions, search) over stacking controls with large vertical gaps.

#### Typography in dense views

- Page title: `--typeface-size-xl` or `--typeface-size-2xl` with `--typeface-family-header` — not display sizes unless marketing.
- Section headings: `--typeface-size-lg` or `--typeface-size-md`, `--typeface-weight-semibold`.
- Body and table cells: `--typeface-size-md`, `--typeface-family-body`.
- Metadata, timestamps, column hints: `--text-secondary` or `--text-sublte`, `--typeface-size-md` or smaller from the scale.
- Truncate or ellipsis long text in tables; expand on hover or detail panel — do not widen columns with padding alone.

#### Tables and lists

- Compact row padding: `var(--spacing-3)` to `var(--spacing-4)` vertical; `var(--spacing-4)` horizontal minimum.
- Row background: `--surface-minimal` or `--surface-primary`; zebra optional with `--surface-contrast` at low contrast.
- Dividers: `--border-minimal`; avoid double borders and thick gutters between rows.
- Align numbers right; status and actions in fixed-width columns where possible.
- Sticky table headers and filter bars when content scrolls.

#### Forms and filters

- Stack related fields in 2–3 columns on desktop when labels are short; single column on mobile.
- Label-to-field gap: `var(--spacing-2)` or `var(--spacing-3)`; field-to-field: `var(--spacing-4)`.
- Group filters in a single compact bar above the data view; secondary filters in a collapsible panel, not always visible.
- Inline validation and helper text use `--text-secondary`; errors use `--messaging-error` sparingly (banner or field only).

#### Navigation and chrome

- Persistent left nav (`--components-left-nav-*`) for primary sections; avoid deep nesting beyond two levels.
- Page header: title + primary action + optional breadcrumbs — one row when possible.
- Modals and drawers: use for detail or edit flows; keep list/table context visible behind when reasonable.

#### What to avoid in SaaS screens

- Marketing landing patterns (large hero, feature grids with `--spacing-10+` gaps) inside the authenticated app.
- Centered narrow content on wide dashboards when data could use the full 1280px width.
- More than one primary button per view.
- Padding or margin values not from the spacing token scale.

### Components (semantic groups)

| Group | CSS prefix | Use for |
| --- | --- | --- |
| Surface | `--surface-*` | Page, card, panel backgrounds |
| Text | `--text-*` | Copy hierarchy |
| Icon | `--icon-*` | SVG/icon fill |
| Border | `--border-*` | Outlines and dividers |
| Components/Button | `--components-button-*` | All button states |
| Components/Fields | `--components-fields-*` | Inputs |
| Components/Left Nav | `--components-left-nav-*` | Sidebar navigation |
| Components/Checkbox, Radio | `--components-checkbox-*`, `--components-radio-button-*` | Selection controls |

### Accessibility

- Ensure `--text-primary` on `--surface-primary` meets WCAG AA (adjust in Figma, then re-export).
- Focus states: use component focus tokens (e.g. `--components-button-primary-focus`), never remove focus outlines without a replacement.

## Agent workflow

When building UI in this repo or any app that copies this package:

1. Read this file and `dist/TOKENS.md`.
2. Import `dist/tokens.css`.
3. Map every color, spacing, and type choice to a CSS variable from the tables.
4. Match component states to Figma component tokens (resting / hover / click / focus).
5. If a token is missing, add it in Figma first, re-export JSON, run `npm run build:tokens` — do not invent new hex values.

## Agentic kit

| Asset | Path |
| --- | --- |
| Kit manifest | `kit/manifest.json` |
| Canonical skills | `skills/` |
| Agent briefs | `agents/` |
| Cursor adapter | `.cursor/skills/` (generated) |
| Claude adapter | `CLAUDE.md`, `.claude/skills/` (generated) |

After changing skills or agents, run:

```bash
npm run sync:adapters
```

Or full rebuild: `npm run build`.

## Packaging for other agents

Copy this entire repo, or at minimum:

- `kit/manifest.json`
- `design/DESIGN.md`
- `dist/` (after `npm run build:tokens`)
- `skills/` and `agents/`

Then run `npm run sync:adapters` for Cursor/Claude, or read `kit/manifest.json` directly in any tool that supports JSON discovery.

For Cursor global use: copy a skill from `skills/` to `~/.cursor/skills/`.
