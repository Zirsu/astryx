---
'@astryxdesign/core': patch
---

[fix] Filled buttons now visibly change on hover and on press, and keep their label readable while they do. The primary, secondary and destructive Button paint each state with a tint chosen for their own fill and label in each mode: it shows, and the label stays at 4.5:1 or more. Before, one page overlay tinted every fill the same way and vanished on near-black, pale or saturated fills. A theme's own button rule for `--color-overlay-hover` or `--color-overlay-pressed` still wins; ghost buttons keep the page overlay.

@josephfarina
