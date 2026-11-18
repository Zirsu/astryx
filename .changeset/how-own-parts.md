---
'@astryxdesign/cli': patch
---

[experimental] `astryx experimental theme editor how` reads "its header" (or footer, title bar) as the header of the nearest part named before it ("a dialog with no padding around its header" is the dialog's header, never the app's top bar), a part's body with no part of its own ("the dialog body") as the part, a dialog's title bar as its header, a header after a part with no header of its own ("a menu header") as that part, a place said with an edge ("at the top edge of the dialog") as where the part sits unless the sentence draws a line there, and a part said to span the full width as filling what holds it (`width: 100%`) rather than a 720px cap.

@josephfarina
