# Chisel & Chime — Agentic Design System Kit

Tool-agnostic design tokens, rules, skills, and agents for AI-assisted enterprise UI. **v1 adapters:** Cursor and Claude.

## Quick start

```bash
npm run build
```

This rebuilds `dist/` from Figma variables and syncs skills to `.cursor/skills/` and `.claude/skills/`.

Open the repo in **Cursor** or **Claude Code** — read `kit/manifest.json` or `CLAUDE.md` for entry points.

## What's in the kit

| Path | Purpose |
| --- | --- |
| `kit/manifest.json` | Machine index of all assets |
| `design/DESIGN.md` | Design rules for humans and agents |
| `tokens/figma.variables.json` | Figma Variables export (source) |
| `dist/` | CSS variables, resolved JSON, `TOKENS.md` |
| `skills/` | Canonical agent skills (source of truth) |
| `agents/` | Agent role briefs |
| `.cursor/skills/` | Generated for Cursor |
| `CLAUDE.md`, `.claude/skills/` | Generated for Claude |

## Figma workflow

1. Update variables in Figma.
2. Re-export to `tokens/figma.variables.json`.
3. Run `npm run build:tokens`.

## Adding a skill or agent

1. Add `skills/<name>/SKILL.md` or `agents/<name>.md`.
2. Register in `kit/manifest.json`.
3. Run `npm run sync:adapters`.

## Future

- `packages/ui` — React components
- `apps/storybook` — component documentation
- `figma/components.json` — Figma component metadata

See `kit/manifest.json` → `future` for paths.
