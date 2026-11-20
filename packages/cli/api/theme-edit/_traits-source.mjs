// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file Writes the theme file `astryx experimental theme compile <name>
 * --traits` makes: one complete, explicit defineTheme() source that the
 * person owns. Every token is written out (colors with a light and a dark
 * value), grouped so a person finds a line to edit. It reads nothing from
 * the disk.
 *
 * @input the theme's name, its traits, its explicit tokens and part styles
 * @output TypeScript source text
 * @position api/theme-edit — used by the compile helper (_compile-traits.mjs)
 */

import {traitsJson} from './_traits.mjs';

/**
 * The groups of the token list, in file order: the first group whose test
 * a token name passes holds it.
 * @type {ReadonlyArray<[string, RegExp]>}
 */
const GROUPS = [
  ['Page and surfaces', /^--color-background-|^--color-(?:overlay|scrim)/],
  ['Text and icons', /^--color-(?:text|icon|on)-/],
  ['Accent', /^--color-accent/],
  ['Status', /^--color-(?:info|success|warning|error)/],
  ['Edges and tracks', /^--color-(?:border|track|divider|skeleton|focus)/],
  ['Other colors', /^--color-/],
  ['Shadows', /^--shadow-/],
  ['Corners', /^--radius-/],
  ['Fonts and text', /^--(?:font|text|line-height|letter-spacing)-/],
  ['Spacing and sizes', /^--(?:spacing|size)-/],
  ['Everything else', /./],
];

/** @param {string} v */
const quoted = v => `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

/**
 * A token value as the file writes it: one value, or `[light, dark]`.
 * @param {string | readonly [string, string]} v
 */
const tokenValue = v =>
  Array.isArray(v) ? `[${quoted(v[0])}, ${quoted(v[1])}]` : quoted(String(v));

/** @param {string} k */
const key = k => (/^[a-zA-Z_$][\w$]*$/.test(k) ? k : quoted(k));

/**
 * A part style map as TypeScript object text, indented under `components`.
 * @param {Record<string, Record<string, Record<string, string>>>} components
 */
function componentsText(components) {
  const parts = Object.keys(components).sort();
  if (!parts.length) return '{}';
  const lines = ['{'];
  for (const part of parts) {
    lines.push(`    ${key(part)}: {`);
    for (const [block, css] of Object.entries(components[part])) {
      lines.push(`      ${key(block)}: {`);
      for (const [prop, v] of Object.entries(css))
        lines.push(`        ${key(prop)}: ${quoted(String(v))},`);
      lines.push('      },');
    }
    lines.push('    },');
  }
  lines.push('  }');
  return lines.join('\n');
}

/**
 * The theme file.
 * @param {object} input
 * @param {string} input.slug - The theme's name.
 * @param {string} input.exportName - The theme's export, `<camelName>Theme`.
 * @param {import('./_traits.mjs').Traits} input.traits
 * @param {Record<string, string | readonly [string, string]>} input.tokens - Every token, explicit.
 * @param {Record<string, Record<string, Record<string, string>>>} input.components
 * @param {string} input.checkCommand - The check a person runs after an edit.
 * @returns {string}
 */
export function traitsThemeSource({
  slug,
  exportName,
  traits,
  tokens,
  components,
  checkCommand,
}) {
  /** @type {string[]} */
  const lines = [];
  const used = new Set();
  for (const [title, test] of GROUPS) {
    const names = Object.keys(tokens)
      .filter(k => !used.has(k) && test.test(k))
      .sort();
    if (!names.length) continue;
    lines.push(`    // ${title}`);
    for (const name of names) {
      used.add(name);
      lines.push(`    ${quoted(name)}: ${tokenValue(tokens[name])},`);
    }
  }
  const oneLook = traits.look === 'both' ? null : traits.look;
  return `// This theme file is yours. \`astryx experimental theme compile ${slug}\` wrote it from these traits:
// ${traitsJson(traits)}
// Every color has a light and a dark value. Edit any line, then run
// \`${checkCommand}\` after every edit: it says what reads badly and fills what is missing.
import {defineTheme} from '@astryxdesign/core/theme';
${
  oneLook
    ? `
// One ${oneLook} look: the app shows this theme in ${oneLook} mode.
export const colorModes = [${quoted(oneLook)}];
`
    : ''
}
export const ${exportName} = defineTheme({
  name: ${quoted(slug)},
  tokens: {
${lines.join('\n')}
  },
  components: ${componentsText(components)},
});
`;
}

/**
 * The theme's descriptor (the same-stem `.doc.mjs` every local theme has).
 * @param {string} slug
 * @param {import('./_traits.mjs').Traits} traits
 */
export function traitsThemeDoc(slug, traits) {
  const displayName = slug
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  const look =
    traits.look === 'both'
      ? 'a light and a dark look'
      : `one ${traits.look} look`;
  return `/** @type {import('@astryxdesign/cli/authoring').ThemeDoc} */
export default {
  type: 'theme',
  name: ${quoted(slug)},
  displayName: ${quoted(displayName)},
  description: ${quoted(`A theme with ${look}, compiled from traits.`)},
  maintained: false,
};
`;
}
