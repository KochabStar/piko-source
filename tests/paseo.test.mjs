import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { loadCatalog, validateManifest } from "../scripts/lib/catalog.mjs";
import { discover, nextManifest } from "../scripts/lib/upstream.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const catalog = await loadCatalog(root);
const version = "0.23.2";
const repo = "getpaseo/paseo";
const sha256 =
  "0ebad951355ffeb196514650835bb324433d0403be72493d7939772281f18a35";
const maxBytes = 224395264;
const url = `https://github.com/${repo}/releases/download/v${version}/Paseo-Setup-${version}-x64.zip`;
const required = [
  "Paseo.exe",
  "resources/app.asar",
  "resources/app.asar.unpacked/dist/daemon/node-entrypoint-runner.js",
  "resources/bin/paseo.cmd",
  "resources/app-update.yml",
];

const entry = catalog.index.packages.paseo;
const manifest = catalog.manifests.get("paseo@" + entry.latest);
const platform = manifest.platforms["windows-x64"];
const rule = JSON.parse(
  await readFile(
    new URL("../" + entry.versions[entry.latest], import.meta.url),
    "utf8",
  ),
).upstream;

test("paseo publishes the official x64 portable ZIP with CLI wrapper and GUI", () => {
  assert.equal(entry.category, "ai");
  assert.equal(entry.latest, version);
  validateManifest(manifest, "paseo", version);
  assert.equal(platform.format, "zip");
  assert.equal(platform.url, url);
  assert.equal(platform.sha256, sha256);
  assert.equal(platform.maxBytes, maxBytes);
  for (const key of [
    "stripPrefix",
    "file",
    "nested",
    "downloads",
    "files",
    "persist",
    "bootstrap",
    "admin",
    "shell",
    "services",
    "env",
    "maxExpandedBytes",
  ])
    assert.equal(platform[key], undefined, key);
  assert.deepEqual(platform.bin, {
    paseo: {
      path: "piko-paseo.ps1",
      kind: "powershell",
    },
    "paseo-gui": "Paseo.exe",
  });
  assert.deepEqual(platform.configFiles, {
    "piko-paseo.ps1":
      "& (Join-Path $PSScriptRoot 'resources\\bin\\paseo.cmd') @args\nexit $LASTEXITCODE\n",
  });
  assert.deepEqual(platform.desktop, {
    shortcuts: [{ name: "Paseo", path: "Paseo.exe" }],
  });
  assert.equal(rule.provider, "github-release");
  assert.equal(rule.repo, repo);
  assert.equal(rule.versionRegex, "^v(?<version>[0-9]+\\.[0-9]+\\.[0-9]+)$");
  assert.equal(
    rule.assetRegex,
    "^Paseo-Setup-[0-9]+(?:\\.[0-9]+)+-x64\\.zip$",
  );
  assert.equal(rule.verifyPEVersion, true);
  assert.deepEqual(rule.required, required);
  assert.equal(rule.trust, "https");
  assert.equal(rule.signature, undefined);
});

const nextVersion = "0.23.3";
const nextAsset = `Paseo-Setup-${nextVersion}-x64.zip`;
const nextSha = "a".repeat(64);
const nextUrl = `https://github.com/${repo}/releases/download/v${nextVersion}/${nextAsset}`;
const zipAsset = {
  name: nextAsset,
  browser_download_url: nextUrl,
  digest: "sha256:" + nextSha,
  size: 215000000,
};
const others = [
  `Paseo-${nextVersion}-x64.zip`,
  `Paseo-${nextVersion}-x64.zip.blockmap`,
  `Paseo-${nextVersion}-arm64.zip`,
  `Paseo-${nextVersion}-arm64.zip.blockmap`,
  `Paseo-Setup-${nextVersion}-arm64.zip`,
  `Paseo-Setup-${nextVersion}-x64.exe`,
  `Paseo-Setup-${nextVersion}-x64.exe.blockmap`,
  `Paseo-Setup-${nextVersion}-arm64.exe`,
  `Paseo-Setup-${nextVersion}-arm64.exe.blockmap`,
  `Paseo-Setup-${nextVersion}.exe`,
  `Paseo-Setup-${nextVersion}.exe.blockmap`,
  `Paseo-${nextVersion}-x64.dmg`,
  `Paseo-${nextVersion}-x64.dmg.blockmap`,
  `Paseo-${nextVersion}-arm64.dmg`,
  `Paseo-${nextVersion}-arm64.dmg.blockmap`,
  `Paseo-${nextVersion}-amd64.deb`,
  `Paseo-${nextVersion}-x86_64.rpm`,
  `Paseo-${nextVersion}-x64.tar.gz`,
  "Paseo-x86_64.AppImage",
  `paseo-v${nextVersion}-android.apk`,
  "latest.yml",
  "latest-mac.yml",
  "latest-linux.yml",
  "SHA256SUMS-android.txt",
  "SHA256SUMS-desktop-linux.txt",
  "SHA256SUMS-desktop-macos-arm64.txt",
  "SHA256SUMS-desktop-macos-x64.txt",
  "SHA256SUMS-desktop-windows.txt",
];
const stableRelease = {
  tag_name: "v" + nextVersion,
  draft: false,
  prerelease: false,
  assets: [...others.map((name) => ({ name })), zipAsset],
};
const nightlyRelease = {
  tag_name: `v${nextVersion}-nightly.20261231.1`,
  draft: false,
  prerelease: true,
  assets: [{ name: `Paseo-Setup-${nextVersion}-x64.zip` }],
};

test("paseo discovers only the x64 portable ZIP and carries the recipe forward", async () => {
  const candidate = await discover(rule, manifest, {
    json: async () => stableRelease,
  });
  assert.equal(candidate.version, nextVersion);
  assert.equal(candidate.url, nextUrl);
  assert.equal(candidate.sha256, nextSha);
  const next = nextManifest(manifest, candidate, rule);
  assert.deepEqual(next.platforms, {
    "windows-x64": {
      ...platform,
      url: nextUrl,
      sha256: nextSha,
    },
  });
  validateManifest(next, "paseo", nextVersion);
});

test("paseo falls back past nightly prerelease tags to the newest stable release", async () => {
  const candidate = await discover(rule, manifest, {
    json: async (requestUrl) =>
      requestUrl.endsWith("/releases/latest")
        ? nightlyRelease
        : [nightlyRelease, stableRelease],
  });
  assert.equal(candidate.version, nextVersion);
  assert.equal(candidate.url, nextUrl);
  assert.equal(candidate.sha256, nextSha);
});

test("paseo refuses missing, duplicate, foreign assets and nightly-only releases", async () => {
  for (const assets of [
    stableRelease.assets.filter((a) => a !== zipAsset),
    [...stableRelease.assets, zipAsset],
  ])
    await assert.rejects(
      () =>
        discover(rule, manifest, {
          json: async () => ({ ...stableRelease, assets }),
        }),
      /Missing or ambiguous Windows release asset/,
    );
  await assert.rejects(
    () =>
      discover(rule, manifest, {
        json: async () => ({
          ...stableRelease,
          assets: stableRelease.assets.map((a) =>
            a === zipAsset
              ? {
                  ...a,
                  browser_download_url: a.browser_download_url.replace(
                    repo,
                    "someone/else",
                  ),
                }
              : a,
          ),
        }),
      }),
    /Release asset escaped its official repository/,
  );
  await assert.rejects(
    () =>
      discover(rule, manifest, {
        json: async (requestUrl) =>
          requestUrl.endsWith("/releases/latest")
            ? nightlyRelease
            : [nightlyRelease],
      }),
    /No upstream release satisfies the requested version\/channel/,
  );
});
