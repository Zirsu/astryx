// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file Core's hover and pressed paint for each filled Button variant
 * @input filledStatePaint.ts, run on Core's default tokens
 * @output Private `--_button-<variant>-<state>` variables with Core's values;
 *   a theme that sets a colour they read emits its own (generateThemeRules).
 *   A value that names the shared overlay resolves where it is declared, so a
 *   Button that sets the overlay to it reads the page's overlay.
 * @position Read by Button's filled variants. filledStatePaint.test.ts holds
 *   these values to the derivation. It sits in the theme layer because its
 *   values are per-mode `light-dark()` pairs.
 */

import * as stylex from '@stylexjs/stylex';

export const filledStatePaintVars = stylex.defineVars({
  '--_button-primary-hover':
    'light-dark(var(--color-overlay-hover), #00000014)',
  '--_button-primary-pressed':
    'light-dark(var(--color-overlay-pressed), #00000026)',
  '--_button-secondary-hover':
    'light-dark(var(--color-overlay-hover), var(--color-overlay-hover))',
  '--_button-secondary-pressed':
    'light-dark(var(--color-overlay-pressed), var(--color-overlay-pressed))',
  '--_button-destructive-hover':
    'light-dark(var(--color-overlay-hover), var(--color-overlay-hover))',
  '--_button-destructive-pressed':
    'light-dark(var(--color-overlay-pressed), var(--color-overlay-pressed))',
});
