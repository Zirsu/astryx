---
'@astryxdesign/cli': patch
---

[experimental] `astryx experimental theme editor how`: a stripe ask that says on, in or for striped tables ("odd rows #f9f9f9 on striped tables") stripes only the tables the app marks `isStriped` (`--state striped`), instead of every data-driven table. "zebra rows on striped tables" writes nothing while the theme fills none of those rows at rest or on striped tables (Core already stripes those tables), and writes the stripe back when a theme fill covers it: a cleared or recolored stripe, or a plain row fill. When the theme stripes the other rows itself, it writes nothing. "striped tables" alone still stripes every data-driven table.

@josephfarina
