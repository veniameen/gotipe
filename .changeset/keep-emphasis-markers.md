---
"@gotipe/markdown": patch
---

Keep the original underscores around unchanged bold and italic text before or after a
Markdown edit with a source snapshot. Fall back to asterisks when a new word boundary
would otherwise turn the formatting into literal text.
