#!/usr/bin/env node
/**
 * Build CSS + resolved JSON from Figma Variables export (figma.variables.json).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const INPUT = join(ROOT, "tokens", "figma.variables.json");
const OUT_DIR = join(ROOT, "dist");

const SEMANTIC_COLLECTION = "Tokens";
const MODES = { light: "Light Mode", dark: "Dark Mode" };

function load() {
  return JSON.parse(readFileSync(INPUT, "utf8"));
}

function toCssName(figmaName) {
  return figmaName
    .trim()
    .replace(/\//g, "-")
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .toLowerCase();
}

function rgbaToHex({ r, g, b, a = 1 }) {
  const ri = Math.round(r * 255);
  const gi = Math.round(g * 255);
  const bi = Math.round(b * 255);
  if (a >= 1) {
    return `#${[ri, gi, bi].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
  }
  return `rgba(${ri}, ${gi}, ${bi}, ${Number(a.toFixed(4))})`;
}

function getRawForMode(variable, modeId) {
  if (variable.valuesByMode[modeId] !== undefined) {
    return variable.valuesByMode[modeId];
  }
  const modes = Object.keys(variable.valuesByMode);
  return modes.length ? variable.valuesByMode[modes[0]] : undefined;
}

function resolveValue(variables, varId, modeId, stack = new Set()) {
  if (stack.has(varId)) return { error: "circular alias", id: varId };
  stack.add(varId);

  const variable = variables[varId];
  if (!variable) return { error: "missing variable", id: varId };

  const raw = getRawForMode(variable, modeId);
  if (raw === undefined) return { error: "no mode value", name: variable.name };

  if (raw && typeof raw === "object" && raw.type === "VARIABLE_ALIAS") {
    return resolveValue(variables, raw.id, modeId, stack);
  }

  if (variable.resolvedType === "COLOR" && raw && typeof raw === "object" && "r" in raw) {
    return { type: "color", css: rgbaToHex(raw), rgba: raw };
  }
  if (variable.resolvedType === "FLOAT") {
    return { type: "dimension", css: `${raw}px`, value: raw };
  }
  if (variable.resolvedType === "STRING") {
    return { type: "string", css: String(raw), value: raw };
  }

  return { type: "unknown", value: raw };
}

function findCollection(collections, name) {
  return Object.values(collections).find((c) => c.name.trim() === name.trim());
}

function modeIdFor(collection, modeName) {
  const mode = collection.modes.find((m) => m.name === modeName);
  if (!mode) throw new Error(`Mode "${modeName}" not found in ${collection.name}`);
  return mode.modeId;
}

function buildSemanticTokens(data) {
  const { collections, variables } = data;
  const semantic = findCollection(collections, SEMANTIC_COLLECTION);
  if (!semantic) throw new Error(`Collection "${SEMANTIC_COLLECTION}" not found`);

  const lightModeId = modeIdFor(semantic, MODES.light);
  const darkModeId = modeIdFor(semantic, MODES.dark);

  const tokens = { light: {}, dark: {} };

  for (const varId of semantic.variableIds) {
    const variable = variables[varId];
    if (!variable) continue;

    const key = toCssName(variable.name);
    tokens.light[key] = {
      name: variable.name,
      figmaId: varId,
      ...resolveValue(variables, varId, lightModeId),
    };
    tokens.dark[key] = {
      name: variable.name,
      figmaId: varId,
      ...resolveValue(variables, varId, darkModeId),
    };
  }

  return tokens;
}

function buildPrimitives(data) {
  const { collections, variables } = data;
  const primitive = findCollection(collections, "Primitive");
  if (!primitive) return {};

  const modeId = primitive.defaultModeId;
  const out = {};

  for (const varId of primitive.variableIds) {
    const variable = variables[varId];
    if (!variable) continue;
    const key = toCssName(variable.name);
    out[key] = {
      name: variable.name,
      figmaId: varId,
      ...resolveValue(variables, varId, modeId),
    };
  }
  return out;
}

function toCssBlock(selector, tokenMap) {
  const lines = Object.entries(tokenMap)
    .filter(([, v]) => v.css && !v.error)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, v]) => `  --${key}: ${v.css};`);
  return `${selector} {\n${lines.join("\n")}\n}\n`;
}

function toTokensMarkdown(semantic, primitives) {
  const sections = [
    "# Chisel & Chime — Token reference",
    "",
    "Auto-generated from `tokens/figma.variables.json`. Re-run `npm run build:tokens` after Figma export.",
    "",
    "## Semantic tokens (use in UI)",
    "",
    "Prefer these over primitive palette names.",
    "",
    "| CSS variable | Figma name | Light | Dark |",
    "| --- | --- | --- | --- |",
  ];

  const keys = [...new Set([...Object.keys(semantic.light), ...Object.keys(semantic.dark)])].sort();
  for (const key of keys) {
    const l = semantic.light[key];
    const d = semantic.dark[key];
    if (!l?.css || !d?.css) continue;
    sections.push(`| \`--${key}\` | ${l.name} | ${l.css} | ${d.css} |`);
  }

  sections.push("", "## Primitive spacing (px)", "", "| CSS variable | Figma name | Value |", "| --- | --- | --- |");
  for (const [key, v] of Object.entries(primitives).sort(([a], [b]) => a.localeCompare(b))) {
    if (v.type === "dimension") {
      sections.push(`| \`--${key}\` | ${v.name} | ${v.css} |`);
    }
  }

  return sections.join("\n") + "\n";
}

function main() {
  const data = load();
  const semantic = buildSemanticTokens(data);
  const primitives = buildPrimitives(data);

  mkdirSync(OUT_DIR, { recursive: true });

  const lightCss = toCssBlock(":root, [data-theme='light']", semantic.light);
  const darkCss = toCssBlock("[data-theme='dark']", semantic.dark);
  const primitiveCss = toCssBlock(":root", primitives);

  writeFileSync(join(OUT_DIR, "tokens.light.css"), lightCss);
  writeFileSync(join(OUT_DIR, "tokens.dark.css"), darkCss);
  writeFileSync(join(OUT_DIR, "tokens.primitives.css"), primitiveCss);
  writeFileSync(
    join(OUT_DIR, "tokens.css"),
    `/* Chisel & Chime design tokens — generated */\n@import "./tokens.primitives.css";\n@import "./tokens.light.css";\n@import "./tokens.dark.css";\n`
  );

  writeFileSync(
    join(OUT_DIR, "tokens.resolved.json"),
    JSON.stringify({ semantic, primitives, generatedAt: new Date().toISOString() }, null, 2)
  );

  writeFileSync(join(OUT_DIR, "TOKENS.md"), toTokensMarkdown(semantic, primitives));

  const count = Object.keys(semantic.light).length;
  console.log(`Built ${count} semantic tokens → dist/`);
}

main();
