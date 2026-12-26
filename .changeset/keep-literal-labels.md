---
"@gotipe/markdown": patch
---

Keep literal labels such as `[03:12]` in a plain paragraph when editing a nearby
word with a source snapshot. Fall back to the usual escaping for new or changed
labels and when raw Markdown could supply a link definition.
