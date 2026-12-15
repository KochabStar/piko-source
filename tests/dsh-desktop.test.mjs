import assert from "node:assert/strict";
import test from "node:test";
import { resolveManifestDocument } from "../scripts/lib/manifest-template.mjs";
import { discover } from "../scripts/lib/upstream.mjs";
import desktop from "../packages/ai/dsh-desktop/package.json" with { type: "json" };
import cli from "../packages/ai/dsh/package.json" with { type: "json" };

const version = "0.3.0-rc.2";
const manifest = resolveManifestDocument(desktop, desktop.name, version);
const platform = manifest.platforms["windows-x64"];

test("DSH Desktop resolves the exact RC from the official Windows feed", async () => {
  const candidate = await discover(desktop.upstream, manifest, {
    text: async (url) => {
      assert.equal(url, "https://download.deepseek.com/dsh-desk/feeds/win-x64/stable.yml");
      return `version: ${version}\r\nfiles:\r\n  - url: ignored.exe\r\n`;
    },
  }, version);
  assert.equal(candidate.version, version);
  assert.equal(candidate.url, platform.url);
  assert.equal(desktop.upstream.signature, true);
  assert.equal(desktop.upstream.trust, "publisher");
});

test("DSH Desktop exposes the bundled app independently of the CLI", () => {
  const commands = resolveManifestDocument(cli, cli.name, version).platforms["windows-x64"].bin;
  assert.ok(commands.dsh);
  assert.equal(platform.format, "nsis");
  assert.deepEqual(platform.nested, [{ path: "$PLUGINSDIR/app-64.7z", format: "7z" }]);
  assert.deepEqual(platform.bin, { "dsh-desktop": "DeepSeek Harness.exe" });
  assert.equal(platform.desktop.shortcuts[0].path, platform.bin["dsh-desktop"]);
  assert.equal(platform.bootstrap, undefined);
});
