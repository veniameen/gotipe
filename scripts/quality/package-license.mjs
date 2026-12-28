import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

// Check GoTipe's own terms in the workspace and again in a real consumer.
// Dependencies and bundled assets retain their separate notices under licenses/.
export function checkPackageLicense(dir, manifest) {
  const { license, files } =
    manifest ?? JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"));
  assert.equal(license, "MIT", `${dir}/package.json must declare MIT`);
  assert.ok(
    !files?.includes("LICENSE-COMMERCIAL") && !existsSync(path.join(dir, "LICENSE-COMMERCIAL")),
    `${dir} still includes LICENSE-COMMERCIAL`,
  );
  const expected = readFileSync(new URL("../../LICENSE-MIT", import.meta.url));
  assert.ok(
    readFileSync(path.join(dir, "LICENSE")).equals(expected),
    `${dir}/LICENSE differs from the repository's LICENSE-MIT`,
  );
}
