---
name: chisel-chime-enterprise-ui
description: >-
  Builds enterprise UI using the Chisel & Chime design system. Use when
  implementing dashboards, forms, tables, navigation, or any UI that should
  match Chisel & Chime / Figma tokens, CSS variables, light and dark themes,
  or when the user mentions this design system.
---

# Chisel & Chime enterprise UI

Read `kit/manifest.json` for the full asset index (tokens, agents, design rules).

## Before writing UI code

1. Read [design/DESIGN.md](design/DESIGN.md) for rules and layout.
2. Read [dist/TOKENS.md](dist/TOKENS.md) for exact CSS variable names and values.
3. If `dist/tokens.css` is missing or stale, run `npm run build:tokens` from the project root.

## Non-negotiables

- Import `dist/tokens.css` (or equivalent path in the target app).
- Use semantic CSS variables only (`var(--text-primary)`, `var(--surface-primary)`, component tokens for buttons/fields/nav).
- Never hardcode colors or spacing; use tokens from `dist/`.
- Support light and dark via `data-theme` on the document root.
- One primary button per view unless the user specifies otherwise.
- **SaaS density:** follow `design/DESIGN.md` → **SaaS product UI** — limited whitespace, compact tables and forms, no marketing-style layouts in app screens.

## Token paths

| File | Role |
| --- | --- |
| `tokens/figma.variables.json` | Raw Figma export |
| `dist/tokens.css` | All CSS custom properties |
| `dist/tokens.resolved.json` | Programmatic light/dark values |
| `design/DESIGN.md` | Human + agent design rules |

## Component mapping

| UI element | Token family |
| --- | --- |
| Page background | `--surface-primary` |
| Card / panel | `--surface-minimal` or `--surface-contrast` |
| Body text | `--text-primary` |
| Labels / meta | `--text-secondary` or `--text-sublte` |
| Primary CTA | `--components-button-primary-resting` (+ hover/click/focus) |
| Secondary CTA | `--components-button-secondary-*` |
| Destructive | `--components-button-danger-*` |
| Form fields | `--components-fields-*` |
| Sidebar | `--components-left-nav-*` |
| Table row / dense panel | `--surface-minimal`, `--border-minimal`, `--spacing-3`–`--spacing-4` padding |
| Success / error banner | `--messaging-success`, `--messaging-error`, etc. |

## When tokens are insufficient

Ask the user to add the token in Figma, re-export to `tokens/figma.variables.json`, and run `npm run build:tokens`. Do not invent new palette colors.
