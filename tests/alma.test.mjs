import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { loadCatalog, validateManifest } from "../scripts/lib/catalog.mjs";
import { discover, nextManifest } from "../scripts/lib/upstream.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const catalog = await loadCatalog(root);
const version = "0.4.3084";
const repo = "yetone/alma-releases";
const sha256 =
  "0db40cd5aa7023c5de9a54e291c8af8b1b1ddb0542ca72605f40b8cf81e54013";
const maxBytes = 338690048;
const url = `https://github.com/${repo}/releases/download/v${version}/alma-${version}-win-x64.zip`;
const required = [
  "Alma.exe",
  "alma-screen.exe",
  "alma-server/VERSION",
  "alma-server/go/alma-server.exe",
  "alma-server/runtime/alma-server.exe",
  "alma-server/lib/server.mjs",
  "app-update.yml",
];

const entry = catalog.index.packages.alma;
const manifest = catalog.manifests.get("alma@" + entry.latest);
const platform = manifest.platforms["windows-x64"];
const rule = JSON.parse(
  await readFile(
    new URL("../" + entry.versions[entry.latest], import.meta.url),
    "utf8",
  ),
).upstream;

test("alma publishes the official x64 portable ZIP with Alma/ stripPrefix", () => {
  assert.equal(entry.category, "ai");
  assert.equal(entry.latest, version);
  validateManifest(manifest, "alma", version);
  assert.equal(platform.format, "zip");
  assert.equal(platform.stripPrefix, "Alma");
  assert.equal(platform.url, url);
  assert.equal(platform.sha256, sha256);
  assert.equal(platform.maxBytes, maxBytes);
  for (const key of [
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
  assert.deepEqual(platform.bin, { alma: "Alma.exe" });
  assert.deepEqual(platform.desktop, {
    shortcuts: [{ name: "Alma", path: "Alma.exe" }],
  });
  assert.equal(rule.provider, "github-release");
  assert.equal(rule.repo, repo);
  assert.equal(rule.versionRegex, "^v(?<version>[0-9]+\\.[0-9]+\\.[0-9]+)$");
  assert.equal(
    rule.assetRegex,
    "^alma-[0-9]+(?:\\.[0-9]+)+-win-x64\\.zip$",
  );
  assert.equal(rule.verifyPEVersion, true);
  assert.deepEqual(rule.required, required);
  assert.equal(rule.trust, "https");
  assert.equal(rule.signature, undefined);
});

const nextVersion = "0.4.3085";
const nextAsset = `alma-${nextVersion}-win-x64.zip`;
const nextSha = "a".repeat(64);
const nextUrl = `https://github.com/${repo}/releases/download/v${nextVersion}/${nextAsset}`;
const zipAsset = {
  name: nextAsset,
  browser_download_url: nextUrl,
  digest: "sha256:" + nextSha,
  size: 330000000,
};
const others = [
  `alma-${nextVersion}-win-x64.exe`,
  `alma-${nextVersion}-win-x64.exe.blockmap`,
  `alma-${nextVersion}-win-x64.zip.blockmap`,
  `alma-${nextVersion}-mac-arm64.dmg`,
  `alma-${nextVersion}-mac-x64.zip`,
  `alma-${nextVersion}-linux-x86_64.AppImage`,
  `alma-${nextVersion}-linux-x64.zip`,
  `alma-server-${nextVersion}-linux-x64.tar.gz`,
  "latest.yml",
];
const desktopRelease = {
  tag_name: "v" + nextVersion,
  draft: false,
  prerelease: false,
  assets: [...others.map((name) => ({ name })), zipAsset],
};
const androidRelease = {
  tag_name: "android-v10.54",
  draft: false,
  prerelease: false,
  assets: [{ name: "Alma-10.54.apk" }],
};

test("alma discovers only the x64 portable ZIP and carries the recipe forward", async () => {
  const candidate = await discover(rule, manifest, {
    json: async () => desktopRelease,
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
  validateManifest(next, "alma", nextVersion);
});

test("alma falls back past android-v* latest tags to the newest desktop release", async () => {
  const candidate = await discover(rule, manifest, {
    json: async (requestUrl) =>
      requestUrl.endsWith("/releases/latest")
        ? androidRelease
        : [androidRelease, desktopRelease],
  });
  assert.equal(candidate.version, nextVersion);
  assert.equal(candidate.url, nextUrl);
  assert.equal(candidate.sha256, nextSha);
});

test("alma refuses missing, duplicate, foreign assets and android-only releases", async () => {
  for (const assets of [
    desktopRelease.assets.filter((a) => a !== zipAsset),
    [...desktopRelease.assets, zipAsset],
  ])
    await assert.rejects(
      () =>
        discover(rule, manifest, {
          json: async () => ({ ...desktopRelease, assets }),
        }),
      /Missing or ambiguous Windows release asset/,
    );
  await assert.rejects(
    () =>
      discover(rule, manifest, {
        json: async () => ({
          ...desktopRelease,
          assets: desktopRelease.assets.map((a) =>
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
            ? androidRelease
            : [androidRelease],
      }),
    /No upstream release satisfies the requested version\/channel/,
  );
});
