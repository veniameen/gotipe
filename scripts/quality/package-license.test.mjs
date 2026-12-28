import assert from "node:assert/strict";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { checkPackageLicense } from "./package-license.mjs";

test("GoTipe ships its MIT notice without changing third-party notices", (t) => {
  const dir = mkdtempSync(path.join(tmpdir(), "gotipe-license-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const manifest = { license: "MIT", files: ["dist", "LICENSE", "licenses"] };
  const license = path.join(dir, "LICENSE");
  mkdirSync(path.join(dir, "licenses"));
  writeFileSync(path.join(dir, "licenses/OFL.txt"), "Third-party font notice");

  assert.throws(() => checkPackageLicense(dir, manifest), /LICENSE/);
  writeFileSync(license, "MIT License\n");
  assert.throws(() => checkPackageLicense(dir, manifest), /differs/);
  copyFileSync(new URL("../../LICENSE-MIT", import.meta.url), license);
  checkPackageLicense(dir, manifest);
  assert.throws(() => checkPackageLicense(dir, {}), /must declare MIT/);
  assert.throws(
    () => checkPackageLicense(dir, { license: "SEE LICENSE IN LICENSE-COMMERCIAL" }),
    /must declare MIT/,
  );
  assert.throws(
    () => checkPackageLicense(dir, { license: "MIT", files: ["LICENSE-COMMERCIAL"] }),
    /LICENSE-COMMERCIAL/,
  );
  writeFileSync(path.join(dir, "LICENSE-COMMERCIAL"), "Old terms");
  assert.throws(() => checkPackageLicense(dir, manifest), /LICENSE-COMMERCIAL/);
});
