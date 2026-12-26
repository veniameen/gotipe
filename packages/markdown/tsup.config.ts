import { readFile } from "node:fs/promises";
import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  treeshake: true,
  clean: true,
  // Group aliases for the same character in published files so they compress together.
  // Keep the source dictionary in the same order as the Rust reader's copy.
  esbuildPlugins: [
    {
      name: "group-character-references",
      setup(build) {
        build.onLoad({ filter: /[/\\]grammar[/\\]entities\.json$/ }, async ({ path }) => {
          const table: Record<string, string> = JSON.parse(await readFile(path, "utf8"));
          const entries = Object.entries(table).sort(([, a], [, b]) =>
            a < b ? -1 : a > b ? 1 : 0,
          );
          return { loader: "json", contents: JSON.stringify(Object.fromEntries(entries), null, 2) };
        });
      },
    },
  ],
});
