---
"@gotipe/wasm": patch
"@gotipe/export-wasm": patch
---

Rebuild the editor and export WebAssembly modules with serde_json 1.0.157.
This updates the JSON dependency for RUSTSEC-2026-0649, RUSTSEC-2026-0650
and RUSTSEC-2026-0659. The JavaScript APIs and document format stay the same.
