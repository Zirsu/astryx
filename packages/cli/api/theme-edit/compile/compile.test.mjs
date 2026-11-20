// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file `themeEditCompile`: traits become one complete theme file that the
 * app uses and that `theme check` finds clean. Thirteen looks (the seven
 * bundled themes and six others, each written as traits) compile to files
 * with every color token in light and dark; exact tokens and part styles
 * win; a one-look theme is pinned; the top bar's text reaches the parts in
 * it, again after a later trait change; an unknown trait is refused.
 */

import {afterAll, beforeAll, describe, expect, it} from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {themeEditCompile} from '../theme-edit.mjs';
import {
  makeLinkedFixture,
  removeLinkedFixture,
} from '../../../test-utils/linked-fixture.mjs';
import {FIXTURE_PACKAGES} from '../../../test-utils/base-theme-fixture.mjs';
import {tokenDefaults} from '@astryxdesign/core/theme';

/** Each look, as a person would describe it in traits. */
const LOOKS = {
  neutral: {
    page: {light: '#f5f5f5', dark: '#1a1a1a'},
    accent: {light: '#1a1a1a', dark: '#f2f2f2'},
    font: {body: 'Figtree', size: 14},
    corners: 10,
  },
  stone: {
    page: {light: '#f3f1ee', dark: '#121110'},
    text: {light: '#2b2926', dark: '#efedea'},
    accent: {light: '#2b2926', dark: '#efedea'},
    font: {
      body: 'Figtree',
      heading: 'Montserrat',
      code: 'JetBrains Mono',
      size: 14,
    },
    corners: 8,
  },
  matcha: {
    page: {light: '#f3f5ee', dark: '#0f120d'},
    accent: {light: '#4a5d3a', dark: '#b5c99a'},
    font: {body: 'DM Sans', heading: 'Playwrite US Trad', size: 16},
    corners: 12,
    density: 'roomy',
  },
  y2k: {
    page: {light: '#cfe3ff', dark: '#0e0f14'},
    accent: {light: '#1f2433', dark: '#eef0f6'},
    font: {body: 'Poppins', size: 16},
    corners: 0,
    borders: {width: 2},
    shadows: 'strong',
  },
  gothic: {
    look: 'dark',
    page: '#1b1a1d',
    text: '#efedf2',
    accent: '#efedf2',
    font: {body: 'Fustat', code: 'JetBrains Mono', size: 16},
    corners: 8,
  },
  chocolate: {
    page: {light: '#fffcf7', dark: '#141010'},
    text: {light: '#4a3520', dark: '#ede4d4'},
    accent: {light: '#8c5927', dark: '#d4a06a'},
    font: {body: 'Albert Sans', heading: 'Fraunces', size: 14},
    corners: 10,
  },
  butter: {
    page: {light: '#f6f4ee', dark: '#1a1916'},
    accent: {light: '#d4a017', dark: '#fbe7a1'},
    font: {body: 'Outfit', size: 14},
    corners: 12,
    surfaces: 'raised',
  },
  'classic-blue-bar': {
    look: 'light',
    page: '#e9ebee',
    surface: '#ffffff',
    text: '#1d2129',
    accent: '#4267b2',
    bar: {background: '#3b5998', text: '#ffffff'},
    font: {body: 'Helvetica, Arial, sans-serif', size: 12},
    corners: 2,
    density: 'compact',
    borders: {color: '#dddfe2'},
    shadows: 'none',
    surfaces: 'outlined',
  },
  'plain-blue-buttons': {
    page: {light: '#ffffff', dark: '#212529'},
    text: {light: '#212529', dark: '#dee2e6'},
    accent: '#0d6efd',
    font: {body: 'system-ui', size: 16},
    corners: 6,
    borders: {color: {light: '#dee2e6', dark: '#495057'}},
  },
  'frosted-night': {
    look: 'dark',
    page: '#0b1020',
    surface: '#1a2238',
    accent: '#7dd3fc',
    font: {body: 'Inter'},
    corners: 16,
    shadows: 'soft',
    surfaces: 'raised',
  },
  'round-purple': {
    page: {light: '#faf7ff', dark: '#140f1f'},
    accent: '#8b5cf6',
    font: {body: 'Nunito', headingWeight: 800},
    corners: 'pill',
    density: 'roomy',
  },
  'green-terminal': {
    look: 'dark',
    page: '#000000',
    text: '#33ff66',
    accent: '#33ff66',
    font: {body: 'IBM Plex Mono', code: 'IBM Plex Mono', size: 14},
    corners: 0,
    borders: {color: '#1f7a3a'},
    shadows: 'none',
    surfaces: 'outlined',
  },
  'retro-desktop': {
    look: 'light',
    page: '#c0c0c0',
    surface: '#dfdfdf',
    text: '#000000',
    accent: '#000080',
    bar: {background: '#000080', text: '#ffffff'},
    font: {body: 'Tahoma, Verdana, sans-serif', size: 12},
    corners: 0,
    borders: {width: 2, color: '#808080'},
    shadows: 'none',
    surfaces: 'raised',
  },
};

const COLOR_TOKENS = Object.keys(tokenDefaults).filter(k =>
  k.startsWith('--color-'),
);

/** @type {string} */
let cwd;

beforeAll(() => {
  cwd = makeLinkedFixture('astryx-compile-traits-', FIXTURE_PACKAGES);
  fs.mkdirSync(path.join(cwd, 'src'));
  fs.writeFileSync(path.join(cwd, 'tsconfig.json'), '{}\n');
  // The app's entry, as a new app has it: it loads Core's stylesheet.
  fs.writeFileSync(
    path.join(cwd, 'src/main.tsx'),
    "import '@astryxdesign/core/astryx.css';\n",
  );
});

afterAll(() => removeLinkedFixture(cwd));

/** @param {string} file */
const read = file => fs.readFileSync(path.join(cwd, file), 'utf8');

/**
 * The value the theme file gives a token: `[light, dark]`, or null.
 * @param {string} source
 * @param {string} token
 * @returns {[string, string] | null}
 */
function written(source, token) {
  const escaped = token.replace(/[-]/g, '\\-');
  const pair = source.match(
    new RegExp(`'${escaped}': \\['([^']*)', '([^']*)'\\]`),
  );
  if (pair) return [pair[1], pair[2]];
  const one = source.match(new RegExp(`'${escaped}': '([^']*)'`));
  return one ? [one[1], one[1]] : null;
}

/**
 * A part's base style in the theme file, as text.
 * @param {string} part
 * @param {string} body
 */
const partBase = (part, body) =>
  new RegExp(`'?${part}'?: \\{\\n\\s+base: \\{(\\n\\s+.*)*?\\n\\s+${body}`);

describe('thirteen looks compile to complete files that check clean', () => {
  for (const [name, traits] of Object.entries(LOOKS))
    it(
      name,
      async () => {
        const r = await themeEditCompile(name, JSON.stringify(traits), {cwd});
        expect(r.type).toBe('themeEdit.compile');
        const source = read(r.data.file);
        // Every color token is written with a light and a dark value.
        for (const token of COLOR_TOKENS) {
          const v = written(source, token);
          expect(v, `${name}: ${token}`).not.toBeNull();
          expect(v?.[0], `${name}: ${token} light`).toBeTruthy();
          expect(v?.[1], `${name}: ${token} dark`).toBeTruthy();
        }
        // Shape, type and space are written as values too.
        for (const token of [
          '--radius-element',
          '--spacing-4',
          '--font-size-base',
          '--font-family-body',
        ])
          expect(written(source, token), `${name}: ${token}`).not.toBeNull();
        expect(source.split('\n')[0]).toMatch(/This theme file is yours/);
        expect(source).toMatch(/Edit any line, then run/);
        expect(r.data.check.problems, name).toEqual([]);
        expect(fs.existsSync(path.join(cwd, r.data.built ?? ''))).toBe(true);
        expect(read(r.data.module)).toContain(
          `defaultThemeSlug: keyof typeof themes = "${name}"`,
        );
      },
      120_000,
    );
});

describe('what the traits give lands in the file', () => {
  it('writes the page, text and accent the traits give, each in its mode', async () => {
    const r = await themeEditCompile(
      'given',
      {
        page: '#f7f5f0',
        accent: '#c2410c',
        text: {light: '#222222', dark: '#eeeeee'},
      },
      {cwd},
    );
    const source = read(r.data.file);
    expect(written(source, '--color-background-body')?.[0]).toBe('#f7f5f0');
    expect(written(source, '--color-text-primary')).toEqual([
      '#222222',
      '#eeeeee',
    ]);
    expect(written(source, '--color-accent')?.[0]).toBe('#c2410c');
  }, 120_000);

  it('puts Core radius steps from the corners, and a pill on buttons and fields', async () => {
    const sharp = read(
      (await themeEditCompile('sharp', {corners: 0}, {cwd})).data.file,
    );
    expect(written(sharp, '--radius-element')?.[0]).toBe('0px');
    expect(written(sharp, '--radius-container')?.[0]).toBe('0px');
    const six = read(
      (await themeEditCompile('six', {corners: 6}, {cwd})).data.file,
    );
    expect(written(six, '--radius-element')?.[0]).toBe('6px');
    expect(written(six, '--radius-container')?.[0]).toBe('9px');
    const pill = read(
      (await themeEditCompile('pill', {corners: 'pill'}, {cwd})).data.file,
    );
    expect(written(pill, '--radius-element')?.[0]).toBe('9999px');
  }, 120_000);

  it('accepts traits with only an accent', async () => {
    const r = await themeEditCompile('only-accent', {accent: '#7c3aed'}, {cwd});
    expect(written(read(r.data.file), '--color-accent')?.[0]).toBe('#7c3aed');
    expect(r.data.check.problems).toEqual([]);
  }, 120_000);
});

describe('exact tokens and components win', () => {
  it('keeps an exact token and part style over the traits', async () => {
    const r = await themeEditCompile(
      'exact',
      {
        accent: '#c2410c',
        corners: 4,
        tokens: {
          '--color-accent': ['#123456', '#abcdef'],
          '--radius-element': '3px',
        },
        components: {button: {base: {letterSpacing: '0.04em'}}},
      },
      {cwd},
    );
    const source = read(r.data.file);
    expect(written(source, '--color-accent')).toEqual(['#123456', '#abcdef']);
    expect(written(source, '--radius-element')?.[0]).toBe('3px');
    expect(source).toMatch(partBase('button', "letterSpacing: '0\\.04em',"));
    expect(r.data.parts).toContain('button');
  }, 120_000);
});

describe('the surfaces trait', () => {
  it('writes one style for the groups it reaches, which every member names', async () => {
    const r = await themeEditCompile(
      'outlined',
      {page: '#ffffff', surfaces: 'outlined'},
      {cwd},
    );
    const source = read(r.data.file);
    expect(source.match(/^const surfaces = \{$/gm)).toHaveLength(1);
    // The containers and menus groups of the editor's group map.
    for (const part of ['card', 'dialog', 'dropdown-menu'])
      expect(source).toMatch(
        new RegExp(`'?${part}'?: \\{\\n\\s+base: (surfaces|floatingSurfaces),`),
      );
    expect(r.data.check.problems).toEqual([]);
  }, 120_000);
});

describe('one look', () => {
  it('pins the app to the look and keeps both halves of every color', async () => {
    const r = await themeEditCompile(
      'night',
      {look: 'dark', page: '#101014', accent: '#38bdf8'},
      {cwd},
    );
    const source = read(r.data.file);
    expect(source).toContain("export const colorModes = ['dark'];");
    expect(written(source, '--color-background-body')?.[1]).toBe('#101014');
    expect(read(r.data.module)).toMatch(/"night": "dark"/);
  }, 120_000);
});

describe('the top bar', () => {
  /**
   * The top bar's style in the theme file, as text.
   * @param {string} source
   */
  const barStyle = source => {
    const at = source.indexOf("'app-shell-header': {");
    return source.slice(at, source.indexOf('\n    },', at));
  };

  it('paints the bar and gives everything on it the bar text', async () => {
    const r = await themeEditCompile(
      'barred',
      {page: '#ffffff', bar: {background: '#1e3a8a', text: '#ffffff'}},
      {cwd},
    );
    const bar = barStyle(read(r.data.file));
    expect(bar).toContain("backgroundColor: '#1e3a8a'");
    expect(bar).toContain("color: '#ffffff'");
    for (const token of [
      '--color-text-primary',
      '--color-text-secondary',
      '--color-icon-primary',
      '--color-icon-secondary',
    ])
      expect(bar).toContain(`'${token}': '#ffffff'`);
    // The theme's own text tokens stay the theme's: menus, fields and
    // buttons with a fill of their own keep reading them.
    expect(written(read(r.data.file), '--color-text-primary')?.[0]).not.toBe(
      '#ffffff',
    );
    expect(r.data.check.problems).toEqual([]);
  }, 120_000);

  it('reaches the bar again after a later trait change', async () => {
    await themeEditCompile(
      'rebar',
      {page: '#ffffff', bar: {background: '#1e3a8a', text: '#ffffff'}},
      {cwd},
    );
    const again = await themeEditCompile(
      'rebar',
      {
        page: '#ffffff',
        corners: 12,
        bar: {background: '#fef3c7', text: '#111111'},
      },
      {cwd},
    );
    const source = read(again.data.file);
    const bar = barStyle(source);
    expect(bar).toContain("backgroundColor: '#fef3c7'");
    expect(bar).toContain("'--color-text-primary': '#111111'");
    expect(bar).not.toContain('#1e3a8a');
    expect(written(source, '--radius-element')?.[0]).toBe('12px');
    expect(again.data.check.problems).toEqual([]);
  }, 120_000);
});

describe('refusals', () => {
  it('refuses an unknown trait with the list of fields, and writes nothing', async () => {
    await expect(
      themeEditCompile(
        'unknown-field',
        {accent: '#c2410c', glow: 'lots'},
        {cwd},
      ),
    ).rejects.toMatchObject({
      code: 'ERR_INVALID_ARGUMENT',
      message: expect.stringMatching(
        /Unknown trait field: "glow"\. Traits take: look, page, surface, text, accent, bar, font, corners, density, borders, shadows, surfaces, tokens, components/,
      ),
    });
    expect(fs.existsSync(path.join(cwd, 'src/themes/unknown-field'))).toBe(
      false,
    );
  });

  it('refuses a value a field does not take', async () => {
    await expect(
      themeEditCompile('bad', {accent: 'orange'}, {cwd}),
    ).rejects.toMatchObject({
      code: 'ERR_INVALID_ARGUMENT',
      message: expect.stringContaining('"accent" is "orange"'),
    });
    await expect(
      themeEditCompile('bad', {density: 'airy'}, {cwd}),
    ).rejects.toMatchObject({
      message: expect.stringContaining('"compact" | "normal" | "roomy"'),
    });
    await expect(
      themeEditCompile('bad', '{"accent": ', {cwd}),
    ).rejects.toMatchObject({
      message: expect.stringContaining('--traits is not valid JSON'),
    });
  });

  it('never replaces a theme file of its own', async () => {
    const dir = path.join(cwd, 'src/themes/mine');
    fs.mkdirSync(dir, {recursive: true});
    fs.writeFileSync(path.join(dir, 'mineTheme.ts'), '// my own theme\n');
    await expect(
      themeEditCompile('mine', {accent: '#c2410c'}, {cwd}),
    ).rejects.toMatchObject({code: 'ERR_FILE_EXISTS'});
    expect(fs.readFileSync(path.join(dir, 'mineTheme.ts'), 'utf8')).toBe(
      '// my own theme\n',
    );
  });
});
