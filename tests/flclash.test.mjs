import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { appendManifest, resolveManifestDocument } from "../scripts/lib/manifest-template.mjs";

test("FlClash carries the approved helper installer into subsequent releases", async () => {
  const file = new URL("../packages/desktop/flclash/package.json", import.meta.url);
  const doc = JSON.parse(await readFile(file, "utf8"));
  const script = (await readFile(new URL("../scripts/recipes/flclash-helper.ps1", import.meta.url), "utf8")).replaceAll("\r\n", "\n");
  const version = Object.keys(doc.versions).at(-1);
  const next = resolveManifestDocument(doc, "flclash", version);
  const platform = next.platforms["windows-x64"];
  assert.equal(platform.admin.install.path, "piko-flclash-helper.ps1");
  assert.equal(platform.admin.remove.path, platform.admin.install.path);
  assert.equal(platform.configFiles[platform.admin.install.path], script);
  assert.ok(!platform.admin.required);
  next.version = "999.99.99";
  platform.url = platform.url.replaceAll(version, next.version);
  const updated = appendManifest(doc, next);
  assert.deepEqual(resolveManifestDocument(updated, "flclash", next.version).platforms["windows-x64"].configFiles, platform.configFiles);
});
