// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file `editor how`: "its header" is the header of the part just named,
 * a container's body is the container, a dialog's title bar is its header,
 * and a part said to span the full width fills what holds it.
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
  cwd = makeLinkedFixture('astryx-theme-how-own-parts-', FIXTURE_PACKAGES);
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
  "binds 'its header' to the dialog just named, and the dialog body to the dialog",
  async test => {
    needsBases(test);
    const {sets, texts} = await answer(
      'dialog with no padding around its header, the header a full-width bar at the top; 10px padding in the dialog body',
    );
    expect(
      sets.filter(c => /app-shell-header|--on body\b|--on page\b/.test(c)),
    ).toEqual([]);
    expect(sets.filter(c => /720px/.test(c))).toEqual([]);
    // (Core draws one padding around a dialog, its header and body alike:
    // none and 10px there are said to contradict.)
    expect(texts.join(' ')).toMatch(/padding 0px and padding 10px on dialog/);
  },
  T,
);

it(
  "writes a dialog's title bar across the full width as its header's width, nothing else",
  async test => {
    needsBases(test);
    const {sets} = await answer(
      'dialog title bar spans the full width at the top edge of the dialog',
    );
    expect(sets).toEqual(["width '100%' --on dialog-header"]);
  },
  T,
);

it(
  'keeps a header said with no owner as the app top bar',
  async test => {
    needsBases(test);
    const {sets} = await answer('a navy header');
    expect(sets).toContain("background-color '#1e3a8a' --on app-shell-header");
  },
  T,
);

it(
  'keeps an edge the sentence draws, and binds "its" to the nearest part before it',
  async test => {
    needsBases(test);
    expect(
      (await answer('a red border along the top edge of the card')).sets,
    ).toContain("border-top '1px solid #dc2626' --on card");
    expect(
      (await answer('a blue rule along the bottom edge of the dialog header'))
        .sets,
    ).toContain("border-bottom '1px solid #2563eb' --on dialog-header");
    const page = (
      await answer(
        'cards with 8px corners, and the page with a navy background on its header',
      )
    ).sets;
    expect(page).toContain("background-color '#1e3a8a' --on app-shell-header");
    expect(page.some(c => /background-color '#1e3a8a' --on card/.test(c))).toBe(
      false,
    );
    expect(
      (await answer('a card inside a dialog with no padding around its header'))
        .sets,
    ).toContain('padding 0px --on dialog-header');
  },
  T,
);

it(
  'reads a header after an owner word with no header part as that part, said missing',
  async test => {
    needsBases(test);
    const {sets, texts} = await answer(
      'a menu with no padding around its header',
    );
    expect(sets).toEqual(['padding 0px --on dropdown-menu']);
    expect(texts.join(' ')).toMatch(/no menu header part of its own/);
  },
  T,
);
