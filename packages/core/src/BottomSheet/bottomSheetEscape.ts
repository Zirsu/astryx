// Copyright (c) Meta Platforms, Inc. and affiliates.

'use client';

/**
 * @file bottomSheetEscape.ts
 * @input React context
 * @output BottomSheetEscapeContext: whether Escape (and the platform's close
 *   request) may dismiss the standalone sheet below it, and when
 * @position Internal to Core, not exported from the package: Popover's sheet
 *   presentation passes `hasEscapeDismiss` through it, so its sheet can
 *   light-dismiss (scrim tap, swipe down) while Escape stays off. A
 *   standalone BottomSheet reads the default (true), so its `purpose` rule
 *   is unchanged.
 */

import {createSharedContext} from '../utils/sharedContext';

/**
 * Whether Escape may dismiss the sheet; `purpose="required"` still blocks it.
 * A function means it may, and says whether the sheet takes Escape now: a
 * non-modal Popover sheet takes it only while focus is in its scope.
 */
export const BottomSheetEscapeContext = createSharedContext<
  boolean | (() => boolean)
>('BottomSheetEscapeContext', 1, true);
BottomSheetEscapeContext.displayName = 'BottomSheetEscapeContext';
