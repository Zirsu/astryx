// Copyright (c) Meta Platforms, Inc. and affiliates.
// @pr-a11y scope core/PowerSearch ^apps/storybook/stories/PowerSearch

/**
 * @file PowerSearchTokenEditor.a11y.browser.spec.ts
 * @input The built Pre-set Filters PowerSearch story, real mouse and
 *   keyboard input on a desktop profile
 * @output Proof that the non-modal filter popover (a token's editor or the
 *   adding popup) closes when focus or a press moves into the search field,
 *   so it never stays open under the field's suggestion list, and that a
 *   press on a token closes it without opening another
 * @position Browser proof for PowerSearch's token editor; jsdom has no
 *   popover stacking
 */

import {expect, test} from '@astryxdesign/a11y-spec/playwright';
import {
  DEFAULT_STORYBOOK_DIR,
  serveStorybook,
  type StaticServer,
} from '@astryxdesign/a11y-spec/storybook';

let storybook: StaticServer;

test.beforeAll(async () => {
  storybook = await serveStorybook(
    process.env.ASTRYX_STORYBOOK_DIR ?? DEFAULT_STORYBOOK_DIR,
  );
});

test.afterAll(async () => {
  await storybook?.close();
});

const STORY = 'core-powersearch--with-preset-filters';

test('the token editor closes when the search input is clicked or focused', async ({
  page,
}) => {
  await page.goto(
    `${storybook.origin}/iframe.html?id=${STORY}&viewMode=story`,
    {
      waitUntil: 'load',
    },
  );
  const token = page.getByRole('button', {name: /^Status: is/});
  const apply = page.getByRole('button', {name: 'Apply'});
  const search = page.getByRole('combobox', {name: 'Search'});

  await token.click();
  await expect(apply).toBeVisible();
  await search.click();
  await expect(apply).toBeHidden();
  await expect(search).toBeFocused();

  await token.click();
  await expect(apply).toBeVisible();
  await search.focus();
  await expect(apply).toBeHidden();
});

test('a press on a token closes the open editor and opens no other', async ({
  page,
}) => {
  await page.goto(
    `${storybook.origin}/iframe.html?id=${STORY}&viewMode=story`,
    {
      waitUntil: 'load',
    },
  );
  const status = page.getByRole('button', {name: /^Status: is/});
  const priority = page.getByRole('button', {name: /^Priority: is/});
  const apply = page.getByRole('button', {name: 'Apply'});

  await status.click();
  await expect(apply).toBeVisible();
  await priority.click();
  await expect(apply).toBeHidden();
  // The editor stays closed once the press has finished.
  await page.waitForTimeout(300);
  await expect(apply).toBeHidden();

  // The next press on that token opens its editor.
  await priority.click();
  await expect(apply).toBeVisible();
  await expect(page.getByRole('dialog', {name: /^Priority: is/})).toBeVisible();

  // A press on the open editor's own token closes it.
  await priority.click();
  await page.waitForTimeout(300);
  await expect(apply).toBeHidden();
});

test('the adding popup closes on a press in the field', async ({page}) => {
  await page.goto(
    `${storybook.origin}/iframe.html?id=${STORY}&viewMode=story`,
    {
      waitUntil: 'load',
    },
  );
  const search = page.getByRole('combobox', {name: 'Search'});
  const apply = page.getByRole('button', {name: 'Apply'});

  await search.click();
  await page.getByRole('option', {name: 'Title'}).click();
  await expect(apply).toBeVisible();
  await search.click();
  await expect(apply).toBeHidden();

  await page.getByRole('option', {name: 'Title'}).click();
  await expect(apply).toBeVisible();
  await page.getByRole('button', {name: /^Status: is/}).click();
  await page.waitForTimeout(300);
  await expect(apply).toBeHidden();
});
