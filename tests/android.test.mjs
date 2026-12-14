import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { resolveManifestDocument } from "../scripts/lib/manifest-template.mjs";
import { discover } from "../scripts/lib/upstream.mjs";

async function latest(name, category = "dev") {
  const file = new URL(`../packages/${category}/${name}/package.json`, import.meta.url);
  const doc = JSON.parse(await readFile(file, "utf8"));
  const version = Object.keys(doc.versions).at(-1);
  return { rule: doc.upstream, manifest: resolveManifestDocument(doc, name, version) };
}

test("Android and Flutter feeds select Windows stable archives", async () => {
  for (const [name, feed, archive] of [
    ["android-cli", "<url>commandlinetools-win-99999999_latest.zip</url><display-name>Android SDK Command-line Tools (latest)</display-name>\n<url>commandlinetools-win-90000000_latest.zip</url>", "commandlinetools-win-90000000_latest.zip"],
    ["android-platform-tools", "<url>platform-tools_r99.0.0-darwin.zip</url><url>platform-tools_r90.1.2-win.zip</url>", "platform-tools_r90.1.2-win.zip"],
    ["android-studio", "/android/studio/ide-zips/2099.1.2.3/android-studio-example4-windows.zip", "2099.1.2.3/android-studio-example4-windows.zip"],
    ["flutter", "beta/windows/flutter_windows_99.0.0-beta.zip stable/windows/flutter_windows_90.1.2-stable.zip", "flutter_windows_90.1.2-stable.zip"],
  ]) {
    const { rule, manifest } = await latest(name, name === "android-studio" ? "editors" : "dev");
    const candidate = await discover(rule, manifest, { text: async () => feed });
    assert.ok(candidate.url.endsWith(`/${archive}`), name);
  }
});

test("Android tools keep adb ownership and Java command mappings consistent", async () => {
  const platform = async (name, category) => (await latest(name, category)).manifest.platforms["windows-x64"];
  assert.equal((await platform("android-platform-tools")).bin.adb, "adb.exe");
  assert.equal((await platform("scrcpy")).bin.adb, undefined);
  for (const major of [17, 21, 25]) {
    const jdk = await platform(`temurin${major}`, "runtime");
    assert.equal(jdk.env.JAVA_HOME, "{root}");
    assert.equal(jdk.bin.javac, "bin/javac.exe");
  }
  for (const name of ["android-cli", "bundletool", "flutter", "gradle", "kotlin"]) {
    const p = await platform(name);
    for (const bin of Object.values(p.bin)) {
      assert.equal(bin.kind, "powershell");
      assert.match(p.configFiles[bin.path], /@args\nexit \$LASTEXITCODE/);
    }
  }
});
