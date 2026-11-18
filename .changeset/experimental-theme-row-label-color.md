---
'@astryxdesign/cli': patch
---

[experimental] `astryx experimental theme editor set … color <value> --on <part>`: a text color on a part that draws no text itself, whose label is its own component's part drawn inside it (a select's option row, whose label is an item drawn as the select's option), now reaches the text tokens that label reads, so `color #fff --on option-rows --state hover` beside a dark fill gives every option row readable text. Content an app puts inside a part (a card's heading) keeps its own color.

@josephfarina
