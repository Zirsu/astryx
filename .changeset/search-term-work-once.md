---
'@astryxdesign/cli': patch
---

[perf] `astryx search` and `astryx build` score each word of a query faster: what depends only on the word (its forms, whether it has a space, and the word with its spaces removed) is worked out once, not again for every name and keyword it is compared with. Results are unchanged.

@josephfarina
