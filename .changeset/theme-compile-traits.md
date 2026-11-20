---
'@astryxdesign/cli': patch
---

[experimental] `astryx experimental theme compile <name> --traits '<json>'` writes a new theme from a few typed traits (look, page, surface, text, accent, bar, font, corners, density, borders, shadows, surfaces, and exact tokens and components that win over the rest): one complete theme file with every color in light and dark, which it builds, adds to the app, makes the app's theme, and checks. The file is yours to edit; run `theme check <name>` after each edit. Without `--traits`, compile is unchanged.

@josephfarina
