// Copyright (c) Meta Platforms, Inc. and affiliates.

/** @file FunctionDoc for `themeEditCompile()` / `astryx experimental theme compile <name> --traits`. */

/** @type {import('@astryxdesign/cli/authoring').FunctionDoc} */
export const doc = {
  type: 'function',
  kind: 'api',
  name: 'themeEditCompile',
  namespace: 'cli/api',
  stability: 'experimental',
  displayName: 'themeEditCompile()',
  summary: 'Write a complete theme from a few typed traits.',
  description:
    "Reads the traits (look, page, surface, text, accent, bar, font, corners, density, borders, shadows, surfaces, and exact tokens and components, which win over the rest) and writes src/themes/<name>/<name>Theme.ts: one defineTheme() file with the colors the traits give, Core's corner, spacing, size, type, border and shadow values, and the part styles the traits ask for. The top bar paints its own fill and gives what is drawn straight on it the bar's text; the theme's own text tokens stay as they are. A one-look theme exports `colorModes`, so the app shows it in that mode. Then it builds the file with the theme build, adds it to the app and makes it the default (as `theme add` and `theme use` do), and runs `theme check --fix` on it, which fills every other color in light and dark from the colors the file sets and gives the parts inside the bar with a fill of their own the theme's text again. The file is the person's: edit any line, then run `theme check <name>`. Running it again with the same name writes the file again from the new traits; a file compile did not write is never replaced (ERR_FILE_EXISTS). An unknown trait field is refused with the list of fields (ERR_INVALID_ARGUMENT), and nothing is written. Experimental: it may change or be removed in a patch release.",
  importPath: '@astryxdesign/cli/api/experimental',
  signature:
    'themeEditCompile(name: string, traits: string | object, options?: {cwd?: string}): Promise<object>',
  keywords: ['theme', 'experimental theme', 'compile', 'traits', 'new theme'],
  params: [
    {
      name: 'name',
      type: 'string',
      description:
        "The new theme's name: lowercase letters, digits and dashes, starting with a letter.",
      required: true,
    },
    {
      name: 'traits',
      type: 'string | object',
      description:
        'The traits, as JSON text, a path to a .json file, or the object itself.',
      required: true,
    },
    {
      name: 'options.cwd',
      type: 'string',
      description:
        'The folder to start from (default: the current directory): the command acts on the Astryx app at or above it.',
    },
  ],
  returns: [
    {
      type: 'themeEdit.compile',
      description:
        'The file written, the look, how many colors and other values it holds, the parts it styles, the stylesheet built, the app module, the check result and notes.',
    },
  ],
  throws: [
    {
      code: 'ERR_INVALID_ARGUMENT',
      when: 'the traits are not valid JSON, name a field the traits do not take, give a field a value it does not take, or name a token or part this Core does not have; or the name is not a theme name',
    },
    {
      code: 'ERR_FILE_EXISTS',
      when: 'a theme file compile did not write is at the path, or the theme editor has a theme with that name',
    },
    {
      code: 'ERR_PROJECT_REQUIRED',
      when: 'no app with @astryxdesign/core installed at the folder or above it',
    },
  ],
  examples: [
    {
      label: 'A warm light and dark theme',
      code: "await themeEditCompile('acme', {page: '#f7f5f0', accent: '#c2410c', corners: 4});",
    },
  ],
  command: 'experimental theme compile',
  related: ['themeEditCheck', 'themeBuild', 'themeAdd', 'themeUse'],
};
