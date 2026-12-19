import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { loadCatalog, validateManifest } from "../scripts/lib/catalog.mjs";
import { discover, nextManifest } from "../scripts/lib/upstream.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const catalog = await loadCatalog(root);
const manifest = (name) =>
  catalog.manifests.get(name + "@" + catalog.index.packages[name].latest);
const platform = (name) => manifest(name).platforms["windows-x64"];
const rule = async (name) =>
  JSON.parse(
    await readFile(
      new URL(
        "../" +
          catalog.index.packages[name].versions[
            catalog.index.packages[name].latest
          ],
        import.meta.url,
      ),
      "utf8",
    ),
  ).upstream;

const expected = {
  argus: {
    version: "0.9.1",
    repo: "Ray-lea/Argus",
    file: "Argus.exe",
    shortcut: "Argus",
    sha256: "5a31d747612d70aaa94b4ea3822defb1ca948f0c1aa236446dc56589cd53d541",
    maxBytes: 69206016,
    url: "https://github.com/Ray-lea/Argus/releases/download/v0.9.1/Argus_0.9.1_x64.exe",
    assetRegex: "^Argus_[0-9]+(?:\\.[0-9]+)+_x64\\.exe$",
  },
  arke: {
    version: "0.14.0",
    repo: "Koimsurai/Arke",
    file: "arke.exe",
    shortcut: "Arke",
    sha256: "e6e59683c9317b58821ac49db95beecd17528d2f611eec4ef2f40e6fca0b92c7",
    maxBytes: 68157440,
    url: "https://github.com/Koimsurai/Arke/releases/download/v0.14.0/arke-0.14.0.exe",
    assetRegex: "^arke-[0-9]+(?:\\.[0-9]+)+\\.exe$",
  },
};

for (const [name, want] of Object.entries(expected))
  test(`${name} publishes the official x64 portable EXE as a single native file`, async () => {
    const entry = catalog.index.packages[name],
      m = manifest(name),
      p = platform(name),
      r = await rule(name);
    assert.equal(entry.category, "desktop");
    assert.equal(entry.latest, want.version);
    validateManifest(m, name, want.version);
    assert.equal(p.format, "file");
    assert.equal(p.file, want.file);
    assert.equal(p.url, want.url);
    assert.equal(p.sha256, want.sha256);
    assert.equal(p.maxBytes, want.maxBytes);
    for (const key of [
      "stripPrefix",
      "nested",
      "downloads",
      "files",
      "persist",
      "bootstrap",
      "admin",
      "shell",
      "services",
      "env",
    ])
      assert.equal(p[key], undefined, key);
    assert.deepEqual(p.bin, { [name]: want.file });
    assert.deepEqual(p.desktop, {
      shortcuts: [{ name: want.shortcut, path: want.file }],
    });
    assert.equal(r.provider, "github-release");
    assert.equal(r.repo, want.repo);
    assert.equal(r.versionRegex, "^v(?<version>[0-9]+(?:\\.[0-9]+)+)$");
    assert.equal(r.assetRegex, want.assetRegex);
    assert.equal(r.verifyPEVersion, true);
    assert.equal(r.trust, "https");
  });

{
  const cases = [
    {
      name: "argus",
      version: "0.9.2",
      asset: "Argus_0.9.2_x64.exe",
      others: [
        "Argus_0.9.2_arm64.exe",
        "Argus_0.9.2_x64-setup.exe",
        "Argus_0.9.2_arm64-setup.exe",
        "SHA256SUMS.txt",
        "latest.json",
      ],
    },
    {
      name: "arke",
      version: "0.14.1",
      asset: "arke-0.14.1.exe",
      others: [
        "arke-0.14.1-arm64.exe",
        "arke-0.14.1-setup.exe",
        "arke-0.14.1-arm64-setup.exe",
        "arke-0.14.1.pdb",
        "arke.exe",
        "arke-setup.exe",
      ],
    },
  ];
  for (const { name, version, asset, others } of cases) {
    const r = await rule(name),
      checksum = "a".repeat(64),
      url = `https://github.com/${expected[name].repo}/releases/download/v${version}/${asset}`,
      portable = {
        name: asset,
        browser_download_url: url,
        digest: "sha256:" + checksum,
        size: 60000000,
      };
    const release = {
      tag_name: "v" + version,
      draft: false,
      prerelease: false,
      assets: [...others.map((name) => ({ name })), portable],
    };
    test(`${name} discovers only the versioned x64 portable EXE and carries the recipe forward`, async () => {
      const candidate = await discover(r, manifest(name), {
        json: async () => release,
      });
      assert.equal(candidate.version, version);
      assert.equal(candidate.url, url);
      assert.equal(candidate.sha256, checksum);
      const next = nextManifest(manifest(name), candidate, r);
      assert.deepEqual(next.platforms, {
        "windows-x64": {
          ...platform(name),
          url,
          sha256: checksum,
        },
      });
      validateManifest(next, name, version);
    });
    test(`${name} refuses missing, ambiguous or foreign portable EXEs`, async () => {
      for (const assets of [
        release.assets.filter((a) => a !== portable),
        [...release.assets, portable],
      ])
        await assert.rejects(
          () =>
            discover(r, manifest(name), {
              json: async () => ({ ...release, assets }),
            }),
          /Missing or ambiguous Windows release asset/,
        );
      await assert.rejects(
        () =>
          discover(r, manifest(name), {
            json: async () => ({
              ...release,
              assets: release.assets.map((a) =>
                a === portable
                  ? {
                      ...a,
                      browser_download_url: a.browser_download_url.replace(
                        expected[name].repo,
                        "someone/else",
                      ),
                    }
                  : a,
              ),
            }),
          }),
        /Release asset escaped its official repository/,
      );
    });
  }
}
