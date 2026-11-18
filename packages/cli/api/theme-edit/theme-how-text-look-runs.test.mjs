// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file `editor how`: looks said together before the text they style
 * ("white bold 11px links") are each written, and links said with the top
 * bar are its nav items, never every link in the app.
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
