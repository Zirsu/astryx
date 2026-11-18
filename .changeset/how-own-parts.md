---
'@astryxdesign/cli': patch
---

[experimental] `astryx experimental theme editor how` reads "its header" (or footer, title bar) as the header of the part just named ("a dialog with no padding around its header" is the dialog's header, never the app's top bar), a container's body ("the dialog body") as the container, a dialog's title bar as its header, a place said with an edge ("at the top edge of the dialog") as where the part sits rather than a border, and a part said to span the full width as filling what holds it (`width: 100%`) rather than a 720px cap.

@josephfarina
