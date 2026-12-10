import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { realpathSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadCatalog, validateManifest } from "../scripts/lib/catalog.mjs";
import { discover } from "../scripts/lib/upstream.mjs";
import { nextManifest } from "../scripts/lib/upstream.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const catalog = await loadCatalog(root);
const rules = ({ packages: Object.fromEntries(await Promise.all(Object.entries(JSON.parse(await readFile(new URL("../index.json", import.meta.url), "utf8")).packages).map(async ([name, entry]) => [name, JSON.parse(await readFile(new URL("../" + entry.versions[entry.latest], import.meta.url), "utf8")).upstream]))) }).packages;
const manifest = (name) =>
  catalog.manifests.get(name + "@" + catalog.index.packages[name].latest);
const platform = (name) => manifest(name).platforms["windows-x64"];

for (const name of [
  "claude-code",
  "opencode",
  "nushell",
  "qqnt",
  "codex",
])
  test(`${name} has a registered, checksummed Windows distribution without implicit installation hooks`, () => {
    const m = manifest(name),
      p = platform(name);
    validateManifest(m, name, m.version);
    assert.match(p.sha256, /^[a-f0-9]{64}$/);
    assert.equal(new URL(p.url).search, "");
    for (const key of ["bootstrap", "admin", "shell"])
      assert.equal(p[key], undefined, key);
  });

test("Claude Code uses the native executable and disables all upstream update paths", () => {
  const p = platform("claude-code");
  assert.equal(p.format, "file");
  assert.equal(p.file, "claude.exe");
  assert.deepEqual(p.bin, { claude: "claude.exe" });
  assert.deepEqual(p.env, { DISABLE_UPDATES: "1" });
  assert.equal(p.persist, undefined);
  assert.equal(p.depends, undefined);
});

const base = "https://downloads.claude.ai/claude-code-releases";
const version = "9.8.7",
  checksum = "a".repeat(64);
const nativeRelease = () => ({
  version,
  platforms: { "win32-x64": { binary: "claude.exe", checksum, size: 123 } },
});
const nativeNet = (release = nativeRelease(), latest = version) => ({
  text: async (url) => {
    assert.equal(url, base + "/latest");
    return latest + "\n";
  },
  json: async (url) => {
    assert.equal(url, `${base}/${version}/manifest.json`);
    return JSON.parse(JSON.stringify(release));
  },
});

test("Claude Code discovers a version-bound native binary with the official checksum and size", async () => {
  const candidate = await discover(
    rules["claude-code"],
    manifest("claude-code"),
    nativeNet(),
  );
  assert.equal(candidate.version, version);
  assert.equal(candidate.url, `${base}/${version}/win32-x64/claude.exe`);
  assert.equal(candidate.sha256, checksum);
  assert.equal(candidate.assetBytes, 123);
  assert.equal(candidate.provenance, `${base}/${version}/manifest.json`);
  assert.deepEqual(
    nextManifest(manifest("claude-code"), candidate, rules["claude-code"])
      .platforms,
    { "windows-x64": { ...manifest("claude-code").platforms["windows-x64"], url: candidate.url, sha256: candidate.sha256 } },
  );
});

test("Claude Code rejects invalid version hints before requesting a manifest", async () => {
  for (const latest of [
    "<html>error</html>",
    "../1.2.3",
    "1.2.3-beta.1",
    "1.2.3/path",
    "1.2.3\n9.8.7",
  ])
    await assert.rejects(
      () =>
        discover(
          rules["claude-code"],
          manifest("claude-code"),
          nativeNet(undefined, latest),
        ),
      /Invalid Claude Code stable version/,
    );
});

test("Claude Code rejects mismatched manifests, missing x64, bad checksums and invalid sizes", async () => {
  const cases = [
    { ...nativeRelease(), version: "0.0.0" },
    {
      version,
      platforms: { "win32-arm64": nativeRelease().platforms["win32-x64"] },
    },
    ...[
      { binary: "install.ps1" },
      { checksum: undefined },
      { checksum: "not-a-sha256" },
      { size: 0 },
      { size: -1 },
      { size: "123" },
      { size: 2 ** 31 + 1 },
    ].map((patch) => ({
      version,
      platforms: {
        "win32-x64": { ...nativeRelease().platforms["win32-x64"], ...patch },
      },
    })),
  ];
  for (const release of cases)
    await assert.rejects(
      () =>
        discover(
          rules["claude-code"],
          manifest("claude-code"),
          nativeNet(release),
        ),
      (error) => {
        const platform = release.platforms?.["win32-x64"];
        const validMetadata = release.version === version && platform?.binary === "claude.exe" &&
          Number.isSafeInteger(platform.size) && platform.size > 0 && platform.size <= 2 ** 31;
        assert.match(error.message, validMetadata
          ? /Invalid(?: or zero)? upstream digest/
          : /Invalid Claude Code Windows x64 manifest/);
        return true;
      },
    );
});

for (const [name, asset, tag] of [
  ["opencode", "opencode-windows-x64-baseline.zip", "v" + version],
  ["nushell", `nu-${version}-x86_64-pc-windows-msvc.zip`, version],
  ["lertaro", "Lertaro-Portable.zip", "v" + version],
]) {
  const rule = rules[name];
  const url = `https://github.com/${rule.repo}/releases/download/${tag}/${asset}`;
  const release = {
    tag_name: tag,
    draft: false,
    prerelease: false,
    assets: [
      { name: "arm64.zip" },
      { name: "setup.exe" },
      {
        name: asset,
        browser_download_url: url,
        digest: "sha256:" + checksum,
        size: 123,
      },
    ],
  };
  test(`${name} discovers only its reviewed Windows x64 archive and preserves recipe semantics`, async () => {
    const candidate = await discover(rule, manifest(name), {
      json: async () => release,
    });
    assert.equal(candidate.version, version);
    assert.equal(candidate.url, url);
    assert.equal(candidate.sha256, checksum);
    const next = nextManifest(manifest(name), candidate, rule);
    assert.deepEqual(next.platforms, { "windows-x64": { ...manifest(name).platforms["windows-x64"], url: candidate.url, sha256: candidate.sha256 } });
    validateManifest(next, name, version);
  });
  test(`${name} refuses missing or ambiguous Windows x64 assets`, async () => {
    for (const assets of [
      release.assets.slice(0, -1),
      [...release.assets, release.assets.at(-1)],
    ])
      await assert.rejects(
        () =>
          discover(rule, manifest(name), {
            json: async () => ({ ...release, assets }),
          }),
        /Missing or ambiguous Windows release asset/,
      );
  });
}

test("OpenCode uses the baseline build without AVX2 and disables upstream automatic updates", () => {
  const p = platform("opencode");
  assert.match(p.url, /windows-x64-baseline\.zip$/);
  assert.deepEqual(p.env, { OPENCODE_DISABLE_AUTOUPDATE: "1" });
  assert.deepEqual(p.bin, { opencode: "opencode.exe" });
});

test("Nushell retains the full archive but does not claim less, activate plugins or change the login shell", () => {
  const p = platform("nushell");
  assert.deepEqual(p.bin, { nu: "nu.exe" });
  assert.equal(p.files, undefined);
  assert.equal(p.desktop, undefined);
  assert.equal(p.persist, undefined);
  assert.ok(rules.nushell.required.includes("nu_plugin_polars.exe"));
});

test("Lertaro requires approved real-directory service integration without Data junctions", () => {
  const m = manifest("lertaro"), p = platform("lertaro");
  validateManifest(m, "lertaro", m.version);
  assert.equal(p.stripPrefix, "Lertaro");
  assert.equal(p.persist, undefined);
  assert.equal(p.admin.required, true);
  for (const action of ["install", "remove"]) {
    assert.deepEqual(p.admin[action], {
      kind: "powershell",
      path: "piko-service.ps1",
      args: [action, "{root}", "{persist}/.piko-system"],
    });
  }
  assert.deepEqual(Object.keys(p.configFiles), ["piko-service.ps1"]);
  assert.deepEqual(p.bin, { lertaro: "Lertaro.App.exe", lff: "lff.exe" });
  assert.equal(p.depends, undefined);
  assert.ok(rules.lertaro.required.includes("Lertaro.Service.exe"));
});

test("future Lertaro releases retain the required service recipe without persistence links", () => {
  const current = manifest("lertaro"),
    next = nextManifest(
      current,
      { version: "5.14.0", url: "https://example.invalid/Lertaro-Portable.zip", sha256: checksum },
      rules.lertaro,
    );
  validateManifest(next, "lertaro", "5.14.0");
  const p = next.platforms["windows-x64"];
  assert.deepEqual(p.admin, current.platforms["windows-x64"].admin);
  assert.equal(p.persist, undefined);
  assert.deepEqual(p.configFiles, current.platforms["windows-x64"].configFiles);
});

test("Lertaro script lifecycle with isolated services and temporary data", { skip: process.platform !== "win32" }, async (t) => {
  // tmpdir() may return an 8.3 short path (CI runners: RUNNER~1) while the
  // service script resolves long paths; normalize once so both sides agree.
  const temp = realpathSync.native(
    await mkdtemp(join(tmpdir(), "piko-lertaro-behavior-")),
  );
  t.after(() => rm(temp, { recursive: true, force: true, maxRetries: 10 }));
  const ps = join(process.env.SystemRoot, "System32/WindowsPowerShell/v1.0/powershell.exe");
  const recipe = platform("lertaro").configFiles["piko-service.ps1"];
  const harness = String.raw`
$ErrorActionPreference='Stop'
$global:fake=Get-Content -LiteralPath $env:FAKE -Raw|ConvertFrom-Json
function global:Get-CimInstance {
 param($ClassName,$Filter)
 if($ClassName -eq 'Win32_Process'){return @()}
 if($ClassName -ne 'Win32_Service'){throw 'Unexpected CIM boundary'}
 @($global:fake.services)
}
function global:Set-Acl {param($LiteralPath,$AclObject) $global:fake.acls+=@($LiteralPath)}
function global:Start-Sleep {param($Seconds,$Milliseconds) throw 'Unexpected service wait: fake controls must complete synchronously'}
function global:Stop-Process {throw 'A real process must never be killed'}
function global:Start-Process {throw 'A real executable must never be started'}
function global:New-Service {
 param($Name,$DisplayName,$BinaryPathName,$StartupType)
 $global:fake.calls+=@('create:'+ $Name)
 $global:fake.services=@([pscustomobject]@{Name=$Name;PathName=$BinaryPathName;State='Stopped'})
}
function global:robocopy.exe {
 param([string]$Source,[string]$Destination)
 $global:fake.copies+=@(@{source=$Source;destination=$Destination})
 $null=[IO.Directory]::CreateDirectory($Destination)
 if($global:fake.failCopy -or ($global:fake.failRestore -and (Split-Path -Leaf $Destination) -like '.piko-restore-*')){
  [IO.File]::WriteAllText((Join-Path $Destination 'partial-copy'),'incomplete')
  $global:LASTEXITCODE=8
  return
 }
 foreach($item in Get-ChildItem -LiteralPath $Source -Force){Copy-Item -LiteralPath $item.FullName -Destination (Join-Path $Destination $item.Name) -Recurse -Force}
 $global:LASTEXITCODE=1
}
function global:sc.exe {
 param([string]$Operation,[string]$Name)
 $global:fake.calls+=@($Operation+':'+$Name)
 $global:LASTEXITCODE=0
 if($Operation -eq 'stop'){@($global:fake.services)|ForEach-Object{$_.State='Stopped'}}
 elseif($Operation -eq 'delete'){
  if($global:fake.failDelete){$global:LASTEXITCODE=5;return}
  $global:fake.services=@()
 }elseif($Operation -eq 'start'){
  if($global:fake.failStart){$global:LASTEXITCODE=5;return}
  @($global:fake.services)|ForEach-Object{$_.State='Running'}
 }elseif($Operation -notin @('config','failure')){throw 'Unexpected service-control operation'}
}
$errorText=$null
try{& $env:RECIPE -Action $env:ACTION -Root $env:ROOT -Data $env:DATA|Out-Null}catch{$errorText=$_.Exception.Message}
@{error=$errorText;services=@($global:fake.services);calls=@($global:fake.calls);copies=@($global:fake.copies);acls=@($global:fake.acls)}|ConvertTo-Json -Depth 12|Set-Content -LiteralPath $env:RESULT -Encoding UTF8
`;
  let sequence = 0;
  const fixture = async (legacy = false) => {
    const home = join(temp, "case " + sequence++), key = "lertaro--0123456789abcdef";
    const folder = legacy ? key : "lertaro", data = join(home, "persist", folder, ".piko-system");
    const versions = ["5.13.1", "5.14.0"], roots = versions.map(v => join(home, "apps", folder, v)), receipts = [];
    await mkdir(data, { recursive: true });
    for (const [i, root] of roots.entries()) {
      await mkdir(root, { recursive: true });
      await writeFile(join(root, "Lertaro.Service.exe"), "not executable");
      await writeFile(join(root, "piko-service.ps1"), recipe);
      const receipt = { id: "install-" + i, key, name: "lertaro", version: versions[i], ...(legacy ? {} : { layout: "named-v1" }), kind: "portable", verified: true, checksum: "a".repeat(64), manifestHash: "b".repeat(64), source: { identity: "same-source", type: "git" }, dir: "apps/" + folder + "/" + versions[i] };
      receipts.push(receipt);
      await writeFile(join(root, ".piko-install.json"), JSON.stringify(receipt));
    }
    const journal = join(data, "piko-lertaro-service.json");
    const invoke = async (action, root, services = [], flags = {}) => {
      const fake = join(home, "fake.json"), result = join(home, "result.json");
      await writeFile(fake, JSON.stringify({ services, calls: [], copies: [], acls: [], failCopy: false, failRestore: false, failStart: false, failDelete: false, ...flags }));
      execFileSync(ps, ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", Buffer.from(harness, "utf16le").toString("base64")], {
        env: { ...process.env, FAKE: fake, RESULT: result, RECIPE: join(root, "piko-service.ps1"), ROOT: root, DATA: data, ACTION: action }, timeout: 30000, stdio: ["ignore", "pipe", "pipe"],
      });
      return JSON.parse((await readFile(result, "utf8")).replace(/^\uFEFF/, ""));
    };
    const record = async () => JSON.parse((await readFile(journal, "utf8")).replace(/^\uFEFF/, ""));
    const svc = (image) => ({ Name: "LertaroService", PathName: '"' + image + '" --service', State: "Running" });
    return { home, data, roots, receipts, journal, invoke, record, svc };
  };
  await t.test("clean install, cross-version upgrade, uninstall and reinstall preserve actual Data", async () => {
    const f = await fixture(), [old, next] = f.roots;
    let r = await f.invoke("install", old);
    assert.equal(r.error, null);
    assert.equal((await f.record()).phase, "installed");
    assert.deepEqual(r.services, [f.svc(join(old, "Lertaro.Service.exe"))]);
    await writeFile(join(old, "Data/state.txt"), "identity-and-settings");
    await writeFile(join(old, "Data/.hidden"), "hidden-data");
    r = await f.invoke("remove", old, r.services);
    assert.equal(r.error, null);
    assert.deepEqual(r.services, []);
    assert.equal((await f.record()).phase, "removed");
    r = await f.invoke("install", next);
    assert.equal(r.error, null);
    assert.equal(await readFile(join(next, "Data/state.txt"), "utf8"), "identity-and-settings");
    assert.equal(await readFile(join(next, "Data/.hidden"), "utf8"), "hidden-data");
    assert.deepEqual(r.services, [f.svc(join(next, "Lertaro.Service.exe"))]);
    r = await f.invoke("remove", next, r.services);
    assert.equal(r.error, null);
    await rm(join(next, "Data"), { recursive: true });
    await writeFile(join(next, ".piko-install.json"), JSON.stringify({ ...f.receipts[1], id: "reinstalled-version" }));
    r = await f.invoke("install", next);
    assert.equal(r.error, null);
    assert.equal(await readFile(join(next, "Data/state.txt"), "utf8"), "identity-and-settings");
  });
  await t.test("failed backup does not publish a partial generation or delete the service", async () => {
    const f = await fixture(), root = f.roots[0];
    let r = await f.invoke("install", root);
    assert.equal(r.error, null);
    await writeFile(join(root, "Data/state.txt"), "keep-me");
    r = await f.invoke("remove", root, r.services, { failCopy: true });
    assert.match(r.error, /Data copy failed/);
    assert.equal((await f.record()).backups.length, 0);
    assert.ok(!(r.calls.includes("delete:LertaroService")));
    assert.equal(await readFile(join(root, "Data/state.txt"), "utf8"), "keep-me");
    r = await f.invoke("remove", root, r.services);
    assert.equal(r.error, null);
    assert.equal((await f.record()).backups.length, 1);
  });
  await t.test("partial restore and failed service start remain retryable without losing Data", async () => {
    const f = await fixture(), [old, next] = f.roots;
    let r = await f.invoke("install", old);
    assert.equal(r.error, null);
    await writeFile(join(old, "Data/state.txt"), "retry-data");
    r = await f.invoke("remove", old, r.services);
    assert.equal(r.error, null);
    r = await f.invoke("install", next, [], { failRestore: true });
    assert.match(r.error, /Data copy failed/);
    assert.equal((await f.record()).pending.kind, "restore-copying");
    r = await f.invoke("install", next, [], { failStart: true });
    assert.match(r.error, /sc.exe failed/);
    assert.equal((await f.record()).phase, "registering");
    assert.equal(await readFile(join(next, "Data/state.txt"), "utf8"), "retry-data");
    r = await f.invoke("install", next, r.services);
    assert.equal(r.error, null);
    assert.equal((await f.record()).phase, "installed");
  });
  await t.test("target Data conflicts preserve both target and complete backups", async () => {
    const f = await fixture(), [old, next] = f.roots;
    let r = await f.invoke("install", old);
    await writeFile(join(old, "Data/state.txt"), "source");
    r = await f.invoke("remove", old, r.services);
    assert.equal(r.error, null);
    await mkdir(join(next, "Data"));
    await writeFile(join(next, "Data/state.txt"), "conflict");
    r = await f.invoke("install", next);
    assert.match(r.error, /Data conflict/);
    assert.equal(await readFile(join(next, "Data/state.txt"), "utf8"), "conflict");
    const b = (await f.record()).backups[0];
    assert.equal(await readFile(join(f.data, b.generation, "state.txt"), "utf8"), "source");
  });
  await t.test("receipt-proven dangling old executable is migrated without a service journal", async () => {
    const f = await fixture(), [old, next] = f.roots;
    await mkdir(join(old, "Data"));
    await writeFile(join(old, "Data/state.txt"), "legacy-data");
    await rm(join(old, "Lertaro.Service.exe"));
    const r = await f.invoke("install", next, [f.svc(join(old, "Lertaro.Service.exe"))]);
    assert.equal(r.error, null);
    assert.equal(await readFile(join(next, "Data/state.txt"), "utf8"), "legacy-data");
    assert.deepEqual(r.services, [f.svc(join(next, "Lertaro.Service.exe"))]);
  });
  await t.test("external, ambiguous, sibling, unreceipted and foreign-source registrations are untouched", async () => {
    for (const kind of ["external", "ambiguous", "sibling", "unreceipted", "foreign-source"]) {
      const f = await fixture(), [root, other] = f.roots;
      let image = join(f.home, "external/Lertaro.Service.exe");
      if (kind === "sibling") image = join(f.home, "apps/lertaro-extra/5.13.1/Lertaro.Service.exe");
      if (kind === "unreceipted") image = join(f.home, "apps/lertaro/untracked/Lertaro.Service.exe");
      if (kind === "foreign-source") {
        image = join(other, "Lertaro.Service.exe");
        await writeFile(join(other, ".piko-install.json"), JSON.stringify({ ...f.receipts[1], source: { identity: "another-source" } }));
      }
      if (kind === "ambiguous") image = join(root, "Lertaro.Service.exe");
      const entry = f.svc(image);
      if (kind === "ambiguous") entry.PathName = image + " --service --unexpected";
      for (const action of ["install", "remove"]) {
        const r = await f.invoke(action, root, [entry]);
        assert.ok(r.error, kind);
        assert.deepEqual(r.services, [entry], kind);
        assert.deepEqual(r.calls, [], kind);
      }
    }
  });
  await t.test("missing historical Data is an explicit recovery error, not a fresh empty install", async () => {
    const f = await fixture(), [old, next] = f.roots;
    const r = await f.invoke("install", next, [f.svc(join(old, "Lertaro.Service.exe"))]);
    assert.match(r.error, /Previous Data is missing/);
    assert.equal((await f.record()).backups.length, 0);
    assert.ok(!r.calls.includes("create:LertaroService"));
  });
  await t.test("candidate remove and legacy package-key layout are supported", async () => {
    const f = await fixture(true), [old, next] = f.roots;
    let r = await f.invoke("install", old);
    assert.equal(r.error, null);
    const active = r.services;
    r = await f.invoke("remove", next, active);
    assert.equal(r.error, null);
    assert.deepEqual(r.services, active);
    assert.deepEqual(r.calls, []);
    assert.equal((await f.record()).active.root.toLowerCase(), old.toLowerCase());
  });
});

test("QQNT preserves old versions while using official on-demand authorization for its current channel", async () => {
  const old =
    catalog.manifests.get("qqnt@9.9.33.52230").platforms["windows-x64"];
  assert.match(old.url, /^https:\/\/qqdl\.gtimg\.cn\/qqfile\/QQNT\//);
  const p = platform("qqnt"),
    rule = rules.qqnt;
  assert.equal(p.format, "pe");
  assert.deepEqual(p.nested, [
    { path: ".rsrc/2052/MSI/101", format: "7z", stripPrefix: "Files" },
  ]);
  assert.deepEqual(p.bin, { qq: "QQ.exe", qqnt: "QQ.exe" });
  assert.equal(new URL(p.url).search, "");
  assert.equal(rule.provider, "qqnt");
  assert.equal(rule.versionFromPE, true);
  assert.equal(rule.signature, true);
  assert.equal(p.persist, undefined);
  const url =
    "https://qqdl.gtimg.cn/qqfile/QQNTV2/9.9.36/release/e8e54bbb/QQ_9.9.36_260924_x64_01.exe";
  const candidate = await discover(rule, manifest("qqnt"), {
    json: async (endpoint) => {
      assert.equal(
        endpoint,
        "https://qq-web.cdn-go.cn/im.qq.com_new/latest/rainbow/pcConfig.json",
      );
      return { Windows: { version: "9.9.36", ntDownloadX64Url: url } };
    },
  });
  assert.equal(candidate.url, url);
  assert.equal(candidate.version, "9.9.36");
  assert.equal(candidate.versionFromPE, true);
});

test("Codex appends the complete native package without changing the previously published version", () => {
  const old = catalog.manifests.get("codex@0.164.0");
  assert.equal(
    old.platforms["windows-x64"].sha256,
    "700116be3143576d006467af8576f7f4c9dada1feddfdb7f69743bfde0997018",
  );
  assert.ok(catalog.manifests.has("codex@0.166.0"));
  assert.equal(platform("codex").format, "tar.gz");
  assert.deepEqual(platform("codex").bin, { codex: "bin/codex.exe" });
});

test("WPS overlays the CONTROL runtime layer and rejects first-download overlay", async () => {
  const m = manifest("wps-office");
  validateManifest(m, "wps-office", m.version);
  const platform = m.platforms["windows-x64"];
  // Two downloads over the same signed setup: the second scans 2.7z and
  // overlays the CONTROL\office6 runtime layer (the qt.conf with real plugin
  // paths, api-ms forwarders, kpacketui) onto the app tree; without this
  // merge wps.exe exits instantly instead of booting.
  assert.equal(platform.downloads.length, 2);
  assert.equal(platform.downloads[0].overlay, undefined);
  assert.equal(platform.downloads[1].overlay, true);
  assert.deepEqual(platform.downloads[1].nested, [
    { path: "$_11_/$EXEFILE", format: "7z#" },
    { path: "2.7z", format: "7z", stripPrefix: "CONTROL" },
  ]);
  // Overlay is only meaningful after a first download owns the base tree.
  const first = structuredClone(m);
  first.platforms["windows-x64"].downloads[0].overlay = true;
  assert.throws(() => validateManifest(first, "wps-office", m.version), {
    message: "overlay requires combined downloads, cannot be first, and must be true",
  });
  const fake = structuredClone(m);
  fake.platforms["windows-x64"].downloads[1].overlay = false;
  assert.throws(() => validateManifest(fake, "wps-office", m.version));
});

test("unity-hub unpacks the signed MSIX converter shell as files only", () => {
  const m = manifest("unity-hub"),
    p = platform("unity-hub");
  validateManifest(m, "unity-hub", m.version);
  // Hub 4 ships as an MSIX wrapped in a signed NSIS shell whose only job is
  // Add-AppxPackage. The package takes the MSIX container from under $9 and
  // expands it as a plain ZIP: no installer action, no package registration.
  assert.equal(p.format, "nsis");
  assert.deepEqual(p.nested, [{ path: "$9/UnityHub.msix", format: "zip" }]);
  assert.equal(p.files, undefined);
  assert.equal(p.stripPrefix, undefined);
  assert.equal(p.downloads, undefined);
  // MSIX entry names are URI-encoded, so the main program keeps %20 on disk.
  assert.deepEqual(p.bin, {
    unityhub: "app/Unity%20Hub.exe",
    unity: "app/unity.exe",
  });
  assert.deepEqual(p.desktop, {
    shortcuts: [{ name: "Unity Hub", path: "app/Unity%20Hub.exe" }],
  });
  for (const key of [
    "bootstrap",
    "admin",
    "shell",
    "persist",
    "services",
    "env",
    "configFiles",
    "configTemplates",
  ])
    assert.equal(p[key], undefined, key);
  const r = rules["unity-hub"];
  assert.equal(r.provider, "regex");
  assert.equal(r.url, "https://public-cdn.cloud.unity3d.com/hub/prod/latest.yml");
  // The outer shell must carry a valid Unity signature on every download and
  // the extracted Hub must report the discovered version in its PE resource.
  assert.equal(r.signature, true);
  assert.equal(r.verifyPEVersion, true);
  assert.equal(r.trust, "https");
  assert.ok(r.required.includes("app/UnityLicensingClient_V1/Unity.Licensing.Client.exe"));
});

const hubFeed = (arch = "x64") =>
  [
    "version: 4.0.3",
    "files:",
    `  - url: 4.0.3/UnityHubSetup-4.0.3-${arch}-msix-converter.exe`,
    "    sha512: 30tDKwRCjSmVNN5oS3ugjC9DEU6+dYkRFiX0U0KuQOS4Dv9VFC/LHTZ3LHK0volQUeBy+EvOrY/vi2nFa1gqYg==",
    "    size: 62437800",
    `path: 4.0.3/UnityHubSetup-4.0.3-${arch}-msix-converter.exe`,
    "sha512: 30tDKwRCjSmVNN5oS3ugjC9DEU6+dYkRFiX0U0KuQOS4Dv9VFC/LHTZ3LHK0volQUeBy+EvOrY/vi2nFa1gqYg==",
    "releaseDate: 2026-11-24T18:45:48.079Z",
    "",
  ].join("\n");

test("unity-hub binds the version to the x64 converter named by the official update feed", async () => {
  const net = (feed) => ({
    text: async (url) => {
      assert.equal(
        url,
        "https://public-cdn.cloud.unity3d.com/hub/prod/latest.yml",
      );
      return feed;
    },
  });
  const candidate = await discover(
    rules["unity-hub"],
    manifest("unity-hub"),
    net(hubFeed()),
  );
  assert.equal(candidate.version, "4.0.3");
  assert.equal(
    candidate.url,
    "https://public-cdn.cloud.unity3d.com/hub/prod/4.0.3/UnityHubSetup-4.0.3-x64-msix-converter.exe",
  );
  // A feed that only names another architecture is not a Windows x64 release.
  await assert.rejects(
    () => discover(rules["unity-hub"], manifest("unity-hub"), net(hubFeed("arm64"))),
    /No upstream release/,
  );
  // An update swaps the version-bound download and leaves the recipe alone.
  const next = nextManifest(
    manifest("unity-hub"),
    candidate,
    rules["unity-hub"],
  );
  const p = next.platforms["windows-x64"];
  assert.equal(p.url, candidate.url);
  assert.deepEqual(
    p.nested,
    manifest("unity-hub").platforms["windows-x64"].nested,
  );
  assert.deepEqual(p.bin, platform("unity-hub").bin);
});

test("lody unpacks the electron-builder NSIS installer as the nested 7z payload only", () => {
  const m = manifest("lody"),
    p = platform("lody");
  validateManifest(m, "lody", m.version);
  // Lody ships as an electron-builder NSIS installer whose only payload is
  // app-64.7z. The package expands that archive and nothing else: the vendor
  // installer, its uninstaller, the NSIS plug-ins and elevate.exe never run.
  assert.equal(p.format, "nsis");
  assert.deepEqual(p.nested, [
    { path: "$PLUGINSDIR/app-64.7z", format: "7z" },
  ]);
  assert.equal(p.files, undefined);
  assert.equal(p.stripPrefix, undefined);
  assert.equal(p.downloads, undefined);
  assert.deepEqual(p.bin, { lody: "lody.exe" });
  assert.deepEqual(p.desktop, {
    shortcuts: [{ name: "Lody", path: "lody.exe" }],
  });
  for (const key of [
    "bootstrap",
    "admin",
    "shell",
    "persist",
    "services",
    "env",
    "configFiles",
    "configTemplates",
  ])
    assert.equal(p[key], undefined, key);
  const r = rules["lody"];
  assert.equal(r.provider, "regex");
  assert.equal(r.url, "https://updates.lody.ai/production/latest.yml");
  // The distribution is unsigned, so there is no signature gate: the rule
  // delegates to the HTTPS feed and the extracted lody.exe must report the
  // discovered version in its PE resource.
  assert.equal(r.signature, undefined);
  assert.equal(r.verifyPEVersion, true);
  assert.equal(r.trust, "https");
  assert.ok(r.required.includes("lody.exe"));
  assert.ok(r.required.includes("resources/app.asar"));
  assert.ok(r.required.includes("resources/app-update.yml"));
});

const lodyFeed = (name = "Lody-0.119.0-x64-setup.exe") =>
  [
    "version: 0.119.0",
    "files:",
    `  - url: ${name}`,
    "    sha512: okazrA4PkxSZgJfTcirym60P8jKulOLnLbDVQlvAVtxu1xmvDDu1IRbVn1h2UHeHoy1Hl7/BT8mqrrBXA7V4Tw==",
    "    size: 178477098",
    `path: ${name}`,
    "sha512: okazrA4PkxSZgJfTcirym60P8jKulOLnLbDVQlvAVtxu1xmvDDu1IRbVn1h2UHeHoy1Hl7/BT8mqrrBXA7V4Tw==",
    "releaseDate: 2026-12-02T00:00:00.000Z",
    "",
  ].join("\n");

test("lody binds the version to the x64 setup named by the official electron-updater feed", async () => {
  const net = (feed) => ({
    text: async (url) => {
      assert.equal(url, "https://updates.lody.ai/production/latest.yml");
      return feed;
    },
  });
  const candidate = await discover(
    rules["lody"],
    manifest("lody"),
    net(lodyFeed()),
  );
  assert.equal(candidate.version, "0.119.0");
  assert.equal(
    candidate.url,
    "https://updates.lody.ai/production/Lody-0.119.0-x64-setup.exe",
  );
  // A pre-release build (Lody-0.119.0-beta.1-x64-setup.exe) does not carry a
  // three-part version bound to the x64 setup name and is not a release.
  await assert.rejects(
    () =>
      discover(
        rules["lody"],
        manifest("lody"),
        net(lodyFeed("Lody-0.119.0-beta.1-x64-setup.exe")),
      ),
    /No upstream release/,
  );
  // An update swaps the version-bound download and leaves the recipe alone.
  const next = nextManifest(manifest("lody"), candidate, rules["lody"]);
  const p = next.platforms["windows-x64"];
  assert.equal(p.url, candidate.url);
  assert.deepEqual(p.nested, manifest("lody").platforms["windows-x64"].nested);
  assert.deepEqual(p.bin, platform("lody").bin);
});

test("lobehub unpacks the electron-builder NSIS installer as the nested 7z payload only", () => {
  const m = manifest("lobehub"),
    p = platform("lobehub");
  validateManifest(m, "lobehub", m.version);
  // LobeHub Desktop ships as an electron-builder NSIS installer whose only
  // payload is app-64.7z. The package expands that archive and nothing else:
  // the vendor installer, its uninstaller, the UAC plug-in and elevate.exe
  // never run; auv.exe (the computer-use helper) and the sandbox runtime stay
  // as inert files.
  assert.equal(p.format, "nsis");
  assert.deepEqual(p.nested, [
    { path: "$PLUGINSDIR/app-64.7z", format: "7z" },
  ]);
  assert.equal(p.files, undefined);
  assert.equal(p.stripPrefix, undefined);
  assert.equal(p.downloads, undefined);
  assert.deepEqual(p.bin, { lobehub: "LobeHub.exe" });
  assert.deepEqual(p.desktop, {
    shortcuts: [{ name: "LobeHub", path: "LobeHub.exe" }],
  });
  for (const key of [
    "bootstrap",
    "admin",
    "shell",
    "persist",
    "services",
    "env",
    "configFiles",
    "configTemplates",
  ])
    assert.equal(p[key], undefined, key);
  const r = rules["lobehub"];
  assert.equal(r.provider, "github-release");
  assert.equal(r.repo, "lobehub/lobehub");
  assert.equal(r.versionRegex, "^v(?<version>[0-9]+\\.[0-9]+\\.[0-9]+)$");
  assert.equal(
    r.assetRegex,
    "^LobeHub-[0-9]+(?:\\.[0-9]+)+-setup\\.exe$",
  );
  // The distribution is unsigned, so there is no signature gate: the rule
  // delegates to the GitHub release (asset digest compared) and the extracted
  // LobeHub.exe must report the discovered version in its PE resource.
  assert.equal(r.signature, undefined);
  assert.equal(r.verifyPEVersion, true);
  assert.equal(r.trust, "https");
  assert.ok(r.required.includes("resources/app.asar"));
  assert.ok(r.required.includes("resources/core.asar"));
});

{
  const rule = rules["lobehub"];
  const asset = `LobeHub-${version}-setup.exe`;
  const url = `https://github.com/lobehub/lobehub/releases/download/v${version}/${asset}`;
  const release = {
    tag_name: "v" + version,
    draft: false,
    prerelease: false,
    assets: [
      { name: `LobeHub-${version}-x64.dmg` },
      { name: `LobeHub-${version}-arm64-mac.zip` },
      { name: `lobehub-desktop-${version}.x86_64.rpm` },
      {
        name: asset,
        browser_download_url: url,
        digest: "sha256:" + checksum,
        size: 123,
      },
    ],
  };
  test("lobehub discovers only the Windows setup asset and preserves recipe semantics", async () => {
    const candidate = await discover(rule, manifest("lobehub"), {
      json: async () => release,
    });
    assert.equal(candidate.version, version);
    assert.equal(candidate.url, url);
    assert.equal(candidate.sha256, checksum);
    const next = nextManifest(manifest("lobehub"), candidate, rule);
    assert.deepEqual(next.platforms, {
      "windows-x64": {
        ...manifest("lobehub").platforms["windows-x64"],
        url: candidate.url,
        sha256: candidate.sha256,
      },
    });
    validateManifest(next, "lobehub", version);
  });
  test("lobehub refuses missing or ambiguous Windows setup assets", async () => {
    for (const assets of [
      release.assets.slice(0, -1),
      [...release.assets, release.assets.at(-1)],
    ])
      await assert.rejects(
        () =>
          discover(rule, manifest("lobehub"), {
            json: async () => ({ ...release, assets }),
          }),
        /Missing or ambiguous Windows release asset/,
      );
  });
}

test("aionui unpacks the electron-builder NSIS installer as the nested 7z payload only", () => {
  const m = manifest("aionui"),
    p = platform("aionui");
  validateManifest(m, "aionui", m.version);
  // AionUi ships as an electron-builder NSIS installer whose only payload is
  // app-64.7z. The vendor installer carries its own PowerShell helpers
  // (verify-bundled-aioncore-install.ps1, aionui-report-installer-failure.ps1)
  // and a fixed uninstaller; none of them is executed. The bundled AionCore
  // engine (resources/bundled-aioncore/win32-x64/aioncore.exe plus its managed
  // Node runtime) is an internal worker started by the main process, not a
  // user-facing CLI, so it is not exposed as a command.
  assert.equal(p.format, "nsis");
  assert.deepEqual(p.nested, [
    { path: "$PLUGINSDIR/app-64.7z", format: "7z" },
  ]);
  assert.equal(p.files, undefined);
  assert.equal(p.stripPrefix, undefined);
  assert.equal(p.downloads, undefined);
  assert.deepEqual(p.bin, { aionui: "AionUi.exe" });
  assert.deepEqual(p.desktop, {
    shortcuts: [{ name: "AionUi", path: "AionUi.exe" }],
  });
  for (const key of [
    "bootstrap",
    "admin",
    "shell",
    "persist",
    "services",
    "env",
    "configFiles",
    "configTemplates",
  ])
    assert.equal(p[key], undefined, key);
  const r = rules["aionui"];
  assert.equal(r.provider, "regex");
  assert.equal(r.url, "https://static.aionui.com/releases/latest.yml");
  // GitHub releases no longer carry installers; the official CDN feed is the
  // discovery source. The distribution is unsigned, so there is no signature
  // gate: trust https + verifyPEVersion + required entries.
  assert.equal(r.signature, undefined);
  assert.equal(r.verifyPEVersion, true);
  assert.equal(r.trust, "https");
  assert.ok(r.required.includes("resources/bundled-aioncore/win32-x64/aioncore.exe"));
});

const aionuiFeed = (name = "AionUi-2.3.0-win-x64.exe") =>
  [
    "version: 2.3.0",
    "files:",
    `  - url: ${name}`,
    "    sha512: PcTk98kNHQL9h9gL4JCL5DqDXTM22dK8tqVG4V6qnMBVD7AeO9Ry0HpjcUBchkk4kDJ7xaTRBJKauEkEeVP2lw==",
    `path: ${name}`,
    "sha512: PcTk98kNHQL9h9gL4JCL5DqDXTM22dK8tqVG4V6qnMBVD7AeO9Ry0HpjcUBchkk4kDJ7xaTRBJKauEkEeVP2lw==",
    "releaseDate: '2026-09-09T08:53:32.621Z'",
    "",
  ].join("\n");

test("aionui binds the version to the x64 setup named by the official CDN feed and places it under the version directory", async () => {
  const net = (feed) => ({
    text: async (url) => {
      assert.equal(url, "https://static.aionui.com/releases/latest.yml");
      return feed;
    },
  });
  const candidate = await discover(
    rules["aionui"],
    manifest("aionui"),
    net(aionuiFeed()),
  );
  assert.equal(candidate.version, "2.3.0");
  // The custom CDN provider resolves files relative to the version directory.
  assert.equal(
    candidate.url,
    "https://static.aionui.com/releases/2.3.0/AionUi-2.3.0-win-x64.exe",
  );
  // An arm64 build (AionUi-2.3.0-win-arm64.exe) is not a Windows x64 release.
  await assert.rejects(
    () =>
      discover(
        rules["aionui"],
        manifest("aionui"),
        net(aionuiFeed("AionUi-2.3.0-win-arm64.exe")),
      ),
    /No upstream release/,
  );
  // An update swaps the version-bound download and leaves the recipe alone.
  const next = nextManifest(manifest("aionui"), candidate, rules["aionui"]);
  const p = next.platforms["windows-x64"];
  assert.equal(p.url, candidate.url);
  assert.deepEqual(p.nested, manifest("aionui").platforms["windows-x64"].nested);
  assert.deepEqual(p.bin, platform("aionui").bin);
});

test("cockpit-tools unpacks only the flat application entries of the Tauri NSIS installer", () => {
  const m = manifest("cockpit-tools"),
    p = platform("cockpit-tools");
  validateManifest(m, "cockpit-tools", m.version);
  // Cockpit Tools ships as a Tauri v2 NSIS installer (currentUser install
  // mode) whose application files are flat NSIS entries next to the
  // $PLUGINSDIR plug-ins and uninstall.exe; there is no nested archive. The
  // explicit map selects exactly the executable plus the tauri.conf.json
  // bundle.resources it resolves at run time (scripts/claude-desktop-
  // auth-helper.cjs, native-menu-icons/*, licenses/*). The vendor installer,
  // its uninstaller, the NSIS plug-ins and the wizard bitmap never run; the
  // installer's own Start Menu / registry entries are never written.
  assert.equal(p.format, "nsis");
  assert.equal(p.nested, undefined);
  assert.equal(p.stripPrefix, undefined);
  assert.equal(p.downloads, undefined);
  assert.equal(Object.keys(p.files).length, 24);
  for (const [from, to] of Object.entries(p.files)) {
    assert.equal(from, to);
    assert.ok(!from.startsWith("$") && !/^uninstall\\.exe$/i.test(from), from);
  }
  for (const file of [
    "cockpit-tools.exe",
    "scripts/claude-desktop-auth-helper.cjs",
    "licenses/CLIProxyAPI.txt",
    "native-menu-icons/codex.svg",
  ])
    assert.ok(Object.hasOwn(p.files, file), file);
  // The map carries no version literal, so an update only swaps URL and digest.
  assert.ok(!JSON.stringify(p.files).includes(m.version));
  assert.deepEqual(p.bin, { "cockpit-tools": "cockpit-tools.exe" });
  assert.deepEqual(p.desktop, {
    shortcuts: [{ name: "Cockpit Tools", path: "cockpit-tools.exe" }],
  });
  for (const key of [
    "bootstrap",
    "admin",
    "shell",
    "persist",
    "services",
    "env",
    "configFiles",
    "configTemplates",
  ])
    assert.equal(p[key], undefined, key);
  const r = rules["cockpit-tools"];
  assert.equal(r.provider, "github-release");
  assert.equal(r.repo, "jlcodes99/cockpit-tools");
  assert.equal(r.versionRegex, "^v(?<version>[0-9]+\\.[0-9]+\\.[0-9]+)$");
  assert.equal(
    r.assetRegex,
    "^Cockpit\\.Tools_[0-9]+(?:\\.[0-9]+)+_x64-setup\\.exe$",
  );
  // The upstream binaries are NotSigned: the .sig assets are Tauri updater
  // minisign signatures, not Authenticode, so there is no signature gate. The
  // rule delegates to the GitHub release (asset digest compared) and the
  // extracted cockpit-tools.exe must report the discovered version in its PE
  // resource; the two bundle.resources the application resolves at run time
  // stay required.
  assert.equal(r.signature, undefined);
  assert.equal(r.verifyPEVersion, true);
  assert.equal(r.trust, "https");
  assert.ok(r.required.includes("scripts/claude-desktop-auth-helper.cjs"));
  assert.ok(r.required.includes("native-menu-icons/codex.svg"));
});

{
  const rule = rules["cockpit-tools"];
  const version = "1.5.6",
    checksum = "3c5b20a2045a3e926a8552af92afbc19e2f18039f8c13c043af2ec7473c5307b";
  const asset = `Cockpit.Tools_${version}_x64-setup.exe`;
  const url = `https://github.com/jlcodes99/cockpit-tools/releases/download/v${version}/${asset}`;
  const setup = {
    name: asset,
    browser_download_url: url,
    digest: "sha256:" + checksum,
    size: 41636533,
  };
  // The real release also carries an arm64 setup, a WiX MSI, a portable ZIP
  // (which lacks the bundle.resources), Linux/macOS builds and updater feeds;
  // only the x64 NSIS setup matches.
  const release = {
    tag_name: "v" + version,
    draft: false,
    prerelease: false,
    assets: [
      { name: `Cockpit.Tools_${version}_arm64-setup.exe` },
      { name: `Cockpit.Tools_${version}_x64_en-US.msi` },
      { name: `Cockpit.Tools_${version}_x64-portable.zip` },
      { name: `cockpit-cli_${version}_linux_x86_64.tar.gz` },
      { name: `latest-windows-x86_64-nsis.json` },
      { name: asset + ".sig" },
      setup,
    ],
  };
  test("cockpit-tools discovers only the x64 NSIS setup and preserves recipe semantics", async () => {
    const candidate = await discover(rule, manifest("cockpit-tools"), {
      json: async () => release,
    });
    assert.equal(candidate.version, version);
    assert.equal(candidate.url, url);
    assert.equal(candidate.sha256, checksum);
    assert.equal(candidate.assetBytes, 41636533);
    const next = nextManifest(manifest("cockpit-tools"), candidate, rule);
    assert.deepEqual(next.platforms, {
      "windows-x64": {
        ...manifest("cockpit-tools").platforms["windows-x64"],
        url: candidate.url,
        sha256: candidate.sha256,
      },
    });
    validateManifest(next, "cockpit-tools", version);
  });
  test("cockpit-tools refuses missing or ambiguous x64 setups, foreign URLs and pre-release tags", async () => {
    for (const assets of [
      release.assets.filter((a) => a !== setup),
      [...release.assets, setup],
    ])
      await assert.rejects(
        () =>
          discover(rule, manifest("cockpit-tools"), {
            json: async () => ({ ...release, assets }),
          }),
        /Missing or ambiguous Windows release asset/,
      );
    await assert.rejects(
      () =>
        discover(rule, manifest("cockpit-tools"), {
          json: async () => ({
            ...release,
            assets: release.assets.map((a) =>
              a === setup
                ? { ...a, browser_download_url: a.browser_download_url.replace("jlcodes99/cockpit-tools", "someone/else") }
                : a,
            ),
          }),
        }),
      /Release asset escaped its official repository/,
    );
    await assert.rejects(
      () =>
        discover(rule, manifest("cockpit-tools"), {
          json: async () => [{ ...release, tag_name: "v" + version + "-beta.1" }],
        }),
      /No upstream release satisfies the requested version\/channel/,
    );
  });
}

test("openscreen unpacks the electron-builder NSIS installer as the nested 7z payload only", () => {
  const m = manifest("openscreen"),
    p = platform("openscreen");
  validateManifest(m, "openscreen", m.version);
  // OpenScreen ships as an electron-builder NSIS installer whose only payload
  // is app-64.7z. The package expands that archive and nothing else: the
  // vendor installer, its uninstaller, the NSIS plug-ins and elevate.exe never
  // run.
  assert.equal(p.format, "nsis");
  assert.deepEqual(p.nested, [
    { path: "$PLUGINSDIR/app-64.7z", format: "7z" },
  ]);
  assert.equal(p.files, undefined);
  assert.equal(p.stripPrefix, undefined);
  assert.equal(p.downloads, undefined);
  assert.deepEqual(p.bin, { openscreen: "Openscreen.exe" });
  assert.deepEqual(p.desktop, {
    shortcuts: [{ name: "OpenScreen", path: "Openscreen.exe" }],
  });
  for (const key of [
    "bootstrap",
    "admin",
    "shell",
    "persist",
    "services",
    "env",
    "configFiles",
    "configTemplates",
  ])
    assert.equal(p[key], undefined, key);
  const r = rules["openscreen"];
  assert.equal(r.provider, "github-release");
  assert.equal(r.repo, "getopenscreen/openscreen");
  assert.equal(r.versionRegex, "^v(?<version>[0-9]+\\.[0-9]+\\.[0-9]+)$");
  // Openscreen.Setup.<v>-x64.exe only: the arm64 setup, the Linux AppImage /
  // deb / pacman / rpm, the macOS dmg / zip, the electron-builder latest*.yml
  // feeds and the blockmaps do not match.
  assert.equal(
    r.assetRegex,
    "^Openscreen\\.Setup\\.[0-9]+(?:\\.[0-9]+)+-x64\\.exe$",
  );
  // The binaries are NotSigned, so there is no signature gate: the rule
  // delegates to the GitHub release (asset digest compared) and the extracted
  // Openscreen.exe must report the discovered version in its PE resource.
  assert.equal(r.signature, undefined);
  assert.equal(r.verifyPEVersion, true);
  assert.equal(r.trust, "https");
  for (const file of [
    "Openscreen.exe",
    "resources/app.asar",
    "resources/app-update.yml",
    "resources/electron/native/bin/win32-x64/wgc-capture.exe",
    "resources/electron/native/bin/win32-x64/ffmpeg-shared.exe",
  ])
    assert.ok(r.required.includes(file), file);
});

{
  const rule = rules["openscreen"];
  const version = "2.4.1",
    checksum = "0dd637c78b9d29bfe124ef9bad9adb9f87bf44bc2a65ddac2fc3df3b33c73562";
  const asset = `Openscreen.Setup.${version}-x64.exe`;
  const url = `https://github.com/getopenscreen/openscreen/releases/download/v${version}/${asset}`;
  const setup = {
    name: asset,
    browser_download_url: url,
    digest: "sha256:" + checksum,
    size: 179442222,
  };
  // The real release also carries the arm64 setup, Linux AppImage / deb /
  // pacman / rpm, macOS dmg / zip, electron-builder feeds and blockmaps; only
  // the x64 setup matches.
  const release = {
    tag_name: "v" + version,
    draft: false,
    prerelease: false,
    assets: [
      { name: `Openscreen.Setup.${version}-arm64.exe` },
      { name: `Openscreen-Linux-${version}.AppImage` },
      { name: `Openscreen-Linux-${version}.deb` },
      { name: `Openscreen-Linux-${version}.pacman` },
      { name: `Openscreen-Linux-${version}.rpm` },
      { name: `Openscreen-macOS-Apple-Silicon-${version}.dmg` },
      { name: `Openscreen-Mac-x64-${version}.zip` },
      { name: "latest.yml" },
      { name: asset + ".blockmap" },
      setup,
    ],
  };
  test("openscreen discovers only the x64 setup and preserves recipe semantics", async () => {
    const candidate = await discover(rule, manifest("openscreen"), {
      json: async () => release,
    });
    assert.equal(candidate.version, version);
    assert.equal(candidate.url, url);
    assert.equal(candidate.sha256, checksum);
    assert.equal(candidate.assetBytes, 179442222);
    const next = nextManifest(manifest("openscreen"), candidate, rule);
    assert.deepEqual(next.platforms, {
      "windows-x64": {
        ...manifest("openscreen").platforms["windows-x64"],
        url: candidate.url,
        sha256: candidate.sha256,
      },
    });
    validateManifest(next, "openscreen", version);
  });
  test("openscreen refuses missing or ambiguous x64 setups, foreign URLs and pre-release tags", async () => {
    for (const assets of [
      release.assets.filter((a) => a !== setup),
      [...release.assets, setup],
    ])
      await assert.rejects(
        () =>
          discover(rule, manifest("openscreen"), {
            json: async () => ({ ...release, assets }),
          }),
        /Missing or ambiguous Windows release asset/,
      );
    await assert.rejects(
      () =>
        discover(rule, manifest("openscreen"), {
          json: async () => ({
            ...release,
            assets: release.assets.map((a) =>
              a === setup
                ? { ...a, browser_download_url: a.browser_download_url.replace("getopenscreen/openscreen", "someone/else") }
                : a,
            ),
          }),
        }),
      /Release asset escaped its official repository/,
    );
    await assert.rejects(
      () =>
        discover(rule, manifest("openscreen"), {
          json: async () => [{ ...release, tag_name: "v" + version + "-rc.1" }],
        }),
      /No upstream release satisfies the requested version\/channel/,
    );
  });
}

test("recordly expands app-64.7z and selects the wallpaper mp4 electron-builder kept outside it", () => {
  const m = manifest("recordly");
  validateManifest(m, "recordly", m.version);
  const p = m.platforms["windows-x64"];
  // Recordly's electron-builder NSIS installer has two payload layers: the
  // inner $PLUGINSDIR/app-64.7z (the application) and one top-level NSIS entry,
  // resources/assets/wallpapers/wispysky.mp4, that app.asar references in its
  // wallpaper list. A nested-only recipe installs an incomplete program, so
  // the recipe is two downloads over the same installer: download 1 expands
  // the 7z, download 2 selects only the mp4 through an explicit map. The two
  // trees do not overlap, so no overlay permission is requested. The vendor
  // installer, its uninstaller and the NSIS plug-ins never run.
  assert.equal(p.url, undefined);
  assert.equal(p.nested, undefined);
  assert.equal(p.downloads.length, 2);
  const [first, second] = p.downloads;
  assert.equal(first.format, "nsis");
  assert.deepEqual(first.nested, [
    { path: "$PLUGINSDIR/app-64.7z", format: "7z" },
  ]);
  assert.equal(first.files, undefined);
  assert.equal(first.overlay, undefined);
  assert.equal(second.format, "nsis");
  assert.equal(second.nested, undefined);
  assert.deepEqual(second.files, {
    "resources/assets/wallpapers/wispysky.mp4":
      "resources/assets/wallpapers/wispysky.mp4",
  });
  // No overwrite: the second download only adds a path the first does not
  // carry, so it must not ask for the overlay permission wps-office needs.
  assert.equal(second.overlay, undefined);
  assert.equal(first.url, second.url);
  assert.equal(first.sha256, second.sha256);
  assert.equal(first.maxBytes, second.maxBytes);
  assert.equal(new URL(first.url).search, "");
  assert.equal(p.stripPrefix, undefined);
  assert.deepEqual(p.bin, { recordly: "Recordly.exe" });
  assert.deepEqual(p.desktop, {
    shortcuts: [{ name: "Recordly", path: "Recordly.exe" }],
  });
  for (const key of [
    "bootstrap",
    "admin",
    "shell",
    "persist",
    "services",
    "env",
    "configFiles",
    "configTemplates",
  ])
    assert.equal(p[key], undefined, key);
  const r = rules["recordly"];
  assert.equal(r.provider, "github-release");
  assert.equal(r.repo, "webadderallorg/Recordly");
  assert.equal(r.versionRegex, "^v(?<version>[0-9]+\\.[0-9]+\\.[0-9]+)$");
  // The Windows asset name carries no version (Recordly-windows-x64.exe);
  // the version comes from the tag. The arm64 / x64 dmg and zip, the Linux
  // AppImage, the electron-builder feeds, the blockmaps and SHA256SUMS.txt do
  // not match.
  assert.equal(r.assetRegex, "^Recordly-windows-x64\\.exe$");
  // The binaries are NotSigned, so there is no signature gate: the rule
  // delegates to the GitHub release (asset digest compared) and the extracted
  // Recordly.exe must report the discovered version in its PE resource.
  assert.equal(r.signature, undefined);
  assert.equal(r.verifyPEVersion, true);
  assert.equal(r.trust, "https");
  for (const file of [
    "Recordly.exe",
    "resources/app.asar",
    "resources/app-update.yml",
    "resources/app.asar.unpacked/electron/native/bin/win32-x64/wgc-capture.exe",
    "resources/app.asar.unpacked/node_modules/ffmpeg-static/ffmpeg.exe",
    // The required list pins the second download: dropping it or losing the
    // entry blocks the update instead of publishing a tree without the
    // wallpaper.
    "resources/assets/wallpapers/wispysky.mp4",
  ])
    assert.ok(r.required.includes(file), file);
});

{
  const rule = rules["recordly"];
  const version = "1.4.1",
    checksum = "08f20bafb0d6cf82399b6e4d8d12f58cbf1821a1d93abdd1e944bb9727b66b20";
  const asset = "Recordly-windows-x64.exe";
  const url = `https://github.com/webadderallorg/Recordly/releases/download/v${version}/${asset}`;
  const setup = {
    name: asset,
    browser_download_url: url,
    digest: "sha256:" + checksum,
    size: 185307721,
  };
  // The real release also carries the arm64 / x64 dmg and zip, a Linux
  // AppImage, electron-builder feeds, blockmaps and SHA256SUMS.txt; only the
  // x64 installer matches. v2.0.0-beta.* pre-releases live on the same
  // repository and are excluded by the stable channel and the tag regex.
  const release = {
    tag_name: "v" + version,
    draft: false,
    prerelease: false,
    assets: [
      { name: "latest.yml" },
      { name: "latest-mac.yml" },
      { name: "latest-linux.yml" },
      { name: "Recordly-arm64.dmg" },
      { name: "Recordly-x64.dmg" },
      { name: "Recordly-x64.zip" },
      { name: "Recordly-linux-x64.AppImage" },
      { name: "SHA256SUMS.txt" },
      { name: asset + ".blockmap" },
      setup,
    ],
  };
  test("recordly discovers the version-less x64 installer by tag and moves both downloads together", async () => {
    const candidate = await discover(rule, manifest("recordly"), {
      json: async () => release,
    });
    assert.equal(candidate.version, version);
    assert.equal(candidate.url, url);
    assert.equal(candidate.sha256, checksum);
    assert.equal(candidate.assetBytes, 185307721);
    const next = nextManifest(manifest("recordly"), candidate, rule);
    const current = manifest("recordly").platforms["windows-x64"];
    // Both downloads follow the same artifact: URL and digest move together
    // and the nested step and the explicit map stay byte-identical.
    assert.deepEqual(next.platforms, {
      "windows-x64": {
        ...current,
        downloads: [
          { ...current.downloads[0], url, sha256: checksum },
          { ...current.downloads[1], url, sha256: checksum },
        ],
      },
    });
    validateManifest(next, "recordly", version);
  });
  test("recordly refuses missing or ambiguous x64 installers, foreign URLs and pre-release tags", async () => {
    for (const assets of [
      release.assets.filter((a) => a !== setup),
      [...release.assets, setup],
    ])
      await assert.rejects(
        () =>
          discover(rule, manifest("recordly"), {
            json: async () => ({ ...release, assets }),
          }),
        /Missing or ambiguous Windows release asset/,
      );
    await assert.rejects(
      () =>
        discover(rule, manifest("recordly"), {
          json: async () => ({
            ...release,
            assets: release.assets.map((a) =>
              a === setup
                ? { ...a, browser_download_url: a.browser_download_url.replace("webadderallorg/Recordly", "someone/else") }
                : a,
            ),
          }),
        }),
      /Release asset escaped its official repository/,
    );
    await assert.rejects(
      () =>
        discover(rule, manifest("recordly"), {
          json: async () => [{ ...release, tag_name: "v2.0.0-beta.3" }],
        }),
      /No upstream release satisfies the requested version\/channel/,
    );
  });
}

test("t3-code unpacks only the nested 7z of the signed electron-builder NSIS installer", () => {
  const m = manifest("t3-code"),
    p = platform("t3-code");
  validateManifest(m, "t3-code", m.version);
  // T3 Code ships as an electron-builder NSIS installer whose only payload is
  // app-64.7z. The package expands that archive and nothing else: the vendor
  // installer (its product name is "T3 Code (Beta)"), the uninstaller, the
  // NSIS plug-ins and resources/elevate.exe never run.
  assert.equal(p.format, "nsis");
  assert.deepEqual(p.nested, [
    { path: "$PLUGINSDIR/app-64.7z", format: "7z" },
  ]);
  assert.equal(p.files, undefined);
  assert.equal(p.stripPrefix, undefined);
  assert.equal(p.downloads, undefined);
  assert.equal(p.overlay, undefined);
  assert.deepEqual(p.bin, { "t3-code": "T3 Code (Beta).exe" });
  assert.deepEqual(p.desktop, {
    shortcuts: [{ name: "T3 Code", path: "T3 Code (Beta).exe" }],
  });
  for (const key of [
    "bootstrap",
    "admin",
    "shell",
    "persist",
    "services",
    "env",
    "configFiles",
    "configTemplates",
  ])
    assert.equal(p[key], undefined, key);
  // The loaded manifest is the template expanded for the current version; the
  // recipe keeps the {version} placeholders for later releases.
  assert.equal(
    p.url,
    "https://github.com/pingdotgg/t3code/releases/download/v{version}/T3-Code-{version}-x64.exe".replaceAll(
      "{version}",
      m.version,
    ),
  );
  assert.equal(new URL(p.url).search, "");
  const r = rules["t3-code"];
  assert.equal(r.provider, "github-release");
  assert.equal(r.repo, "pingdotgg/t3code");
  assert.equal(r.versionRegex, "^v(?<version>[0-9]+\\.[0-9]+\\.[0-9]+)$");
  // T3-Code.<v>-x64.exe only: the arm64 setup, the portable x64 zip, the
  // dmg builds, the Linux packages, the separate t3 CLI archives, the
  // electron-builder latest*.yml feeds, the blockmaps and SHA256SUMS do not
  // match.
  assert.equal(r.assetRegex, "^T3-Code-[0-9]+(?:\\.[0-9]+)+-x64\\.exe$");
  // Unlike the unsigned lody / lobehub / openscreen line, upstream signs the
  // installer (Authenticode Valid, CN=T3 Tools Inc) and names that publisher in
  // app-update.yml, so the rule keeps the signature gate and publisher trust
  // on top of the compared GitHub asset digest; the extracted main executable
  // must report the discovered version in its PE resource.
  assert.equal(r.signature, true);
  assert.equal(r.verifyPEVersion, true);
  assert.equal(r.trust, "publisher");
  for (const file of [
    "T3 Code (Beta).exe",
    "resources/app.asar",
    "resources/server.asar",
    "resources/app-update.yml",
  ])
    assert.ok(r.required.includes(file), file);
});

{
  const rule = rules["t3-code"];
  const version = "0.1.20",
    checksum = "244f6992aade889b9fae763d8bc41d194992d8f89f70d9a3fdbbfab15ba68594";
  const asset = `T3-Code-${version}-x64.exe`;
  const url = `https://github.com/pingdotgg/t3code/releases/download/v${version}/${asset}`;
  const setup = {
    name: asset,
    browser_download_url: url,
    digest: "sha256:" + checksum,
    size: 395318896,
  };
  // The real release also carries the arm64 setup, x64 / arm64 zip and dmg,
  // Linux deb / AppImage, the t3 CLI archives, electron-builder feeds,
  // blockmaps and SHA256SUMS; only the x64 setup matches.
  const release = {
    tag_name: "v" + version,
    draft: false,
    prerelease: false,
    assets: [
      { name: "builder-debug.yml" },
      { name: "latest.yml" },
      { name: "latest-mac.yml" },
      { name: "latest-linux.yml" },
      { name: "SHA256SUMS" },
      { name: `T3-Code-${version}-arm64.exe` },
      { name: `T3-Code-${version}-arm64.exe.blockmap` },
      { name: `T3-Code-${version}-x64.zip` },
      { name: `T3-Code-${version}-x64.zip.blockmap` },
      { name: `T3-Code-${version}-x64.dmg` },
      { name: `T3-Code-${version}-x64.dmg.blockmap` },
      { name: `T3-Code-${version}-amd64.deb` },
      { name: `t3-${version}-win32-x64.zip` },
      { name: `t3-${version}-win32-arm64.zip` },
      { name: `t3-${version}-linux-x64.tar.gz` },
      { name: asset + ".blockmap" },
      setup,
    ],
  };
  test("t3-code discovers only the x64 setup and preserves recipe semantics", async () => {
    const candidate = await discover(rule, manifest("t3-code"), {
      json: async () => release,
    });
    assert.equal(candidate.version, version);
    assert.equal(candidate.url, url);
    assert.equal(candidate.sha256, checksum);
    assert.equal(candidate.assetBytes, 395318896);
    const next = nextManifest(manifest("t3-code"), candidate, rule);
    assert.deepEqual(next.platforms, {
      "windows-x64": {
        ...manifest("t3-code").platforms["windows-x64"],
        url: candidate.url,
        sha256: candidate.sha256,
      },
    });
    validateManifest(next, "t3-code", version);
  });
  test("t3-code refuses missing or ambiguous x64 setups, foreign URLs and nightly tags", async () => {
    for (const assets of [
      release.assets.filter((a) => a !== setup),
      [...release.assets, setup],
    ])
      await assert.rejects(
        () =>
          discover(rule, manifest("t3-code"), {
            json: async () => ({ ...release, assets }),
          }),
        /Missing or ambiguous Windows release asset/,
      );
    await assert.rejects(
      () =>
        discover(rule, manifest("t3-code"), {
          json: async () => ({
            ...release,
            assets: release.assets.map((a) =>
              a === setup
                ? { ...a, browser_download_url: a.browser_download_url.replace("pingdotgg/t3code", "someone/else") }
                : a,
            ),
          }),
        }),
      /Release asset escaped its official repository/,
    );
    // v0.1.14-nightly.<date>.<build> pre-releases are published on the same
    // repository several times a day; neither the tag regex nor the stable
    // channel admits them.
    await assert.rejects(
      () =>
        discover(rule, manifest("t3-code"), {
          json: async () => [{ ...release, tag_name: "v0.1.14-nightly.20261204.5690", prerelease: true }],
        }),
      /No upstream release satisfies the requested version\/channel/,
    );
  });
}

test("ghost-downloader publishes 4.6.6 from the official portable ZIP and leaves the 4.5.11 Inno map untouched", () => {
  const entry = catalog.index.packages["ghost-downloader"],
    published = catalog.manifests.get("ghost-downloader@4.5.11"),
    m = catalog.manifests.get("ghost-downloader@4.6.6"),
    p = platform("ghost-downloader"),
    old = published.platforms["windows-x64"];
  assert.equal(entry.latest, "4.6.6");
  assert.deepEqual(Object.keys(entry.versions), ["4.5.11", "4.6.6"]);
  validateManifest(m, "ghost-downloader", "4.6.6");
  assert.equal(p.format, "zip");
  assert.equal(
    p.sha256,
    "20e0793e19f972055b272183c895fd2cd034aea8583d8c147b49ed0086f7b568",
  );
  assert.equal(p.maxBytes, 48234496);
  // The ZIP root is the application: no prefix, no file map and nothing
  // inherited from the Inno setup recipe.
  for (const key of [
    "stripPrefix",
    "nested",
    "downloads",
    "overlay",
    "files",
    "persist",
    "bootstrap",
    "admin",
    "shell",
    "services",
    "env",
    "configFiles",
    "configTemplates",
  ])
    assert.equal(p[key], undefined, key);
  assert.deepEqual(p.bin, {
    "ghost-downloader": "Ghost-Downloader-3.exe",
    ghd: "bin/ghd.exe",
  });
  assert.deepEqual(p.desktop, {
    shortcuts: [{ name: "Ghost Downloader", path: "Ghost-Downloader-3.exe" }],
  });
  // 4.5.11 keeps its exact published shape: Inno setup with the 208-entry
  // map that collapses the duplicated main program.
  assert.equal(old.format, "inno");
  assert.equal(
    old.sha256,
    "0563d0e814fc9fed64ce700561be75d0d6769c4d2ade3f19e393aa779971fdfb",
  );
  assert.equal(old.maxBytes, 54525952);
  assert.equal(Object.keys(old.files).length, 208);
  assert.equal(old.files["Ghost-Downloader-3,1.exe"], "Ghost-Downloader-3.exe");
  const r = rules["ghost-downloader"];
  assert.equal(r.provider, "github-release");
  assert.equal(r.repo, "XiaoYouChR/Ghost-Downloader-3");
  assert.equal(r.versionRegex, "^v(?<version>[0-9]+(?:\\.[0-9]+)+)$");
  // Only the x86_64 portable ZIP matches: the arm64 zip, both Inno setups,
  // the Linux and macOS builds and the hdiff patches do not.
  assert.equal(
    r.assetRegex,
    "^Ghost-Downloader-v[0-9]+(?:\\.[0-9]+)+-Windows-x86_64\\.zip$",
  );
  // A ZIP carries no Authenticode signature of its own; the rule names the
  // signed main program extracted from it, as blender and steam do.
  assert.equal(r.signature, "Ghost-Downloader-3.exe");
  assert.equal(r.trust, "publisher");
});

{
  const rule = rules["ghost-downloader"];
  const version = "4.7.0",
    checksum = "b".repeat(64),
    asset = `Ghost-Downloader-v${version}-Windows-x86_64.zip`,
    url = `https://github.com/XiaoYouChR/Ghost-Downloader-3/releases/download/v${version}/${asset}`,
    portable = {
      name: asset,
      browser_download_url: url,
      digest: "sha256:" + checksum,
      size: 39760020,
    };
  const release = {
    tag_name: "v" + version,
    draft: false,
    prerelease: false,
    assets: [
      { name: `Ghost-Downloader-v${version}-Linux-x86_64.AppImage` },
      { name: `Ghost-Downloader-v${version}-Linux-x86_64.tar.xz` },
      { name: `Ghost-Downloader-v${version}-macOS-x86_64.dmg` },
      { name: `Ghost-Downloader-v${version}-Windows-arm64-Setup.exe` },
      { name: `Ghost-Downloader-v${version}-Windows-arm64.zip` },
      { name: `Ghost-Downloader-v${version}-Windows-x86_64-Setup.exe` },
      { name: `patch-Windows-x86_64-4.6.6-to-${version}.hdiff` },
      { name: "latest.yml" },
      portable,
    ],
  };
  test("ghost-downloader discovers only the x86_64 portable ZIP and carries the map-free recipe forward", async () => {
    const candidate = await discover(rule, manifest("ghost-downloader"), {
      json: async () => release,
    });
    assert.equal(candidate.version, version);
    assert.equal(candidate.url, url);
    assert.equal(candidate.sha256, checksum);
    assert.equal(candidate.assetBytes, 39760020);
    // A new release inherits the reviewed ZIP recipe verbatim; only the
    // version-bound URL and digest change. Upstream may add, rename or remove
    // application files again without blocking the update on a stale map.
    const next = nextManifest(manifest("ghost-downloader"), candidate, rule);
    assert.deepEqual(next.platforms, {
      "windows-x64": {
        ...platform("ghost-downloader"),
        url: candidate.url,
        sha256: candidate.sha256,
      },
    });
    assert.equal(next.platforms["windows-x64"].files, undefined);
    validateManifest(next, "ghost-downloader", version);
  });
  test("ghost-downloader refuses missing or ambiguous x86_64 portable ZIPs and foreign URLs", async () => {
    for (const assets of [
      release.assets.filter((a) => a !== portable),
      [...release.assets, portable],
    ])
      await assert.rejects(
        () =>
          discover(rule, manifest("ghost-downloader"), {
            json: async () => ({ ...release, assets }),
          }),
        /Missing or ambiguous Windows release asset/,
      );
    await assert.rejects(
      () =>
        discover(rule, manifest("ghost-downloader"), {
          json: async () => ({
            ...release,
            assets: release.assets.map((a) =>
              a === portable
                ? {
                    ...a,
                    browser_download_url: a.browser_download_url.replace(
                      "XiaoYouChR/Ghost-Downloader-3",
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
