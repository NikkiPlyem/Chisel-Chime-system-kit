---
name: chisel-chime-token-sync
description: >-
  Syncs design tokens from Figma export to dist outputs. Use when
  figma.variables.json changes, tokens are missing, or after design updates
  in Figma.
---

# Chisel & Chime token sync

Read `kit/manifest.json` for token paths and build commands.

## Workflow

1. Confirm `tokens/figma.variables.json` is the latest Figma Variables export.
2. Run `npm run build:tokens` from the project root.
3. Review changes in `dist/tokens.css`, `dist/tokens.resolved.json`, and `dist/TOKENS.md`.
4. If semantic tokens are missing for UI work, ask the user to add them in Figma and re-export — do not invent hex values in `dist/`.

## Outputs

| File | Purpose |
| --- | --- |
| `dist/tokens.css` | CSS custom properties for apps |
| `dist/tokens.resolved.json` | Light/dark values for programmatic use |
| `dist/TOKENS.md` | Agent-friendly variable lookup |

After token changes, run `npm run sync:adapters` if skills or agent entry points reference updated paths.
