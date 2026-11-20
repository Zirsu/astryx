---
'@astryxdesign/cli': patch
---

[experimental] `astryx experimental theme editor`: buttons, inputs, selectors and input groups share one height at each size (a control whose content is taller, such as a typeahead or tokenizer, keeps its content's height, and a complex selector keeps its own). `--only` keeps a height on one control, a button included; a height that is not a size (`auto`) on a control is refused, and so is a top or bottom padding alone on a selector, typeahead or tokenizer, which take those from their height. A height set on a control is written as that size's control token on the new `controls` group, so every control at that size takes it. `show` lists a saved height that keeps some controls apart, with the line that joins it to the others.

@josephfarina
