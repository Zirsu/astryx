// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file `editor how`: every look said for a text is written, its color
 * before or after it, and links said with the top bar are its nav items,
 * never every link in the app.
 *
 * @position api/theme-edit — tests
 */

import {afterAll, beforeAll, expect, it, vi} from 'vitest';
import {themeEditHow, themeEditNew} from './theme-edit.mjs';
import {
  makeLinkedFixture,
  removeLinkedFixture,
} from '../../test-utils/linked-fixture.mjs';
import {FIXTURE_PACKAGES} from '../../test-utils/base-theme-fixture.mjs';
import {installRealBaseThemes} from '../../test-utils/real-base-themes.mjs';

vi.mock('./_preview.mjs', async importOriginal =>
  (await import('../../test-utils/theme-render-stub.mjs')).stubRenders(
    await importOriginal(),
  ),
);

/** @type {string} */
let cwd;
/** Why a bundled base could not be installed here, when one could not. */
let unbuilt = '';

beforeAll(async () => {
  cwd = makeLinkedFixture('astryx-theme-how-look-runs-', FIXTURE_PACKAGES);
  unbuilt = await installRealBaseThemes(cwd, ['neutral']);
  if (unbuilt) return;
  await themeEditNew('n', {cwd, like: 'neutral'});
}, 600_000);

afterAll(() => {
  removeLinkedFixture(cwd);
});

/** An answer's texts and set commands, after the theme name. @param {string} q */
const answer = async q => {
  const {data} = await themeEditHow(q, {cwd, theme: 'n'});
  const results = data.results ?? [];
  return {
    texts: results.map(r => r.text),
    sets: [
      ...new Set(
        results
          .flatMap(r => r.commands)
          .filter(c => / editor set /.test(c))
          .map(c => c.replace(/^.* editor set \S+ /, '')),
      ),
    ],
  };
};

/** @param {import('vitest').TestContext} test */
const needsBases = test => {
  if (unbuilt) {
    console.warn(`skipped: ${unbuilt}`);
    test.skip();
  }
};

const T = 300_000;

it(
  "writes the top bar's links white, bold and 11px, never every link",
  async test => {
    needsBases(test);
    const {sets} = await answer(
      'top bar background #3b5998 with white bold 11px links',
    );
    expect(sets).toEqual(
      expect.arrayContaining([
        "background-color '#3b5998' --on app-shell-header",
        "color '#ffffff' --on top-nav-item",
        'font-weight 700 --on top-nav-item',
        'font-size 11px --on top-nav-item',
      ]),
    );
    expect(
      sets.filter(c => / --on link\b|--color-text-accent/.test(c)),
    ).toEqual([]);
  },
  T,
);

it(
  "writes the tabs' bold 13px #3b5998 text, every look of it",
  async test => {
    needsBases(test);
    const {sets, texts} = await answer(
      'tabs: background #d8dfea, bold 13px #3b5998 text; selected tab white with #333 text',
    );
    expect(sets).toEqual(
      expect.arrayContaining([
        "background-color '#d8dfea' --on tab",
        "color '#3b5998' --on tab",
        'font-weight 700 --on tab',
        'font-size 13px --on tab',
        "background-color '#ffffff' --on tab --state selected",
        "color '#333' --on tab --state selected",
      ]),
    );
    expect(texts.filter(t => /\bbut not\b/.test(t))).toEqual([]);
  },
  T,
);

it(
  'keeps links said apart from the top bar as every link',
  async test => {
    needsBases(test);
    const {sets} = await answer('a navy header and blue links');
    expect(sets).toContain("--color-text-accent '#2563eb'");
    expect(sets.some(c => /top-nav-item/.test(c))).toBe(false);
  },
  T,
);

it(
  'keeps every look with the part said before it, and the color wherever it is said',
  async test => {
    needsBases(test);
    const cards = (await answer('cards with bold 14px text')).sets;
    expect(cards).toEqual(
      expect.arrayContaining([
        'font-weight 700 --on card',
        'font-size 14px --on card',
      ]),
    );
    expect(cards.some(c => /^text-size|--text-body-weight/.test(c))).toBe(
      false,
    );
    const led = await answer('#3b5998 bold 13px text');
    expect(led.sets).toEqual(
      expect.arrayContaining([
        '--text-body-weight 700',
        'text-size 13',
        "--color-text-primary '#3b5998' --mode light",
      ]),
    );
    expect(led.texts.filter(t => /\bbut not\b/.test(t))).toEqual([]);
  },
  T,
);

it(
  'reads a length before a text shadow or a link underline as neither a text size',
  async test => {
    needsBases(test);
    for (const q of [
      'headings with a 1px white text shadow',
      'a 2px blue link underline',
    ])
      expect((await answer(q)).sets.some(c => /^font-size/.test(c))).toBe(
        false,
      );
  },
  T,
);

it(
  "puts the top bar's links on its nav items, with a sidebar named or the bar said as the top nav",
  async test => {
    needsBases(test);
    const side = (
      await answer(
        'a light gray sidebar and a top bar #3b5998 with white links',
      )
    ).sets;
    expect(side).toContain("color '#ffffff' --on top-nav-item");
    expect(side.some(c => /'#ffffff' --on side-nav-item/.test(c))).toBe(false);
    const nav = (await answer('top nav #3b5998 with white bold 11px links'))
      .sets;
    expect(nav).toEqual(
      expect.arrayContaining([
        "color '#ffffff' --on top-nav-item",
        'font-weight 700 --on top-nav-item',
        'font-size 11px --on top-nav-item',
      ]),
    );
    expect(nav.some(c => / --on link\b|--color-text-accent/.test(c))).toBe(
      false,
    );
  },
  T,
);

it(
  'keeps links placed in the header, or listed apart, as the link color',
  async test => {
    needsBases(test);
    expect(
      (await answer('make the links in the header white')).sets.some(c =>
        /^--color-text-accent '#ffffff' --on app-shell-header/.test(c),
      ),
    ).toBe(true);
    const list = (await answer('navy header, blue links, rounder cards')).sets;
    expect(list).toContain("--color-text-accent '#2563eb'");
    expect(list.some(c => /top-nav-item/.test(c))).toBe(false);
  },
  T,
);
