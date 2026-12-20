---
"@gotipe/markdown": patch
---

Keep bold and italic markers around an unchanged Markdown link when editing nearby
text with a source snapshot. For example, editing the date after `**[guide](guide.md)**`
can now leave the link intact on the same line or another line of the paragraph.
