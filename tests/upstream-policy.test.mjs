import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { discover } from "../scripts/lib/upstream.mjs";

const rules = ({ packages: Object.fromEntries(await Promise.all(Object.entries(JSON.parse(await readFile(new URL("../index.json", import.meta.url), "utf8")).packages).map(async ([name, entry]) => [name, JSON.parse(await readFile(new URL("../" + entry.versions[entry.latest], import.meta.url), "utf8")).upstream]))) });

test("innounp discovers the upstream version and downloads its official archive", async () => {
  const rule = rules.packages.innounp;
  const candidate = await discover(rule, {}, {
    text: async (url) => {
      assert.equal(
        url,
        "https://raw.githubusercontent.com/jrathlev/InnoUnpacker-Windows-GUI/master/innounp-2/docs/innounp.htm",
      );
      return "<h2>Version 2.71.3 - Unicode</h2>\n<b>2.71.2</b> (previous release)";
    },
  });

  assert.equal(candidate.version, "2.71.3");
  assert.equal(
    candidate.url,
    "https://raw.githubusercontent.com/jrathlev/InnoUnpacker-Windows-GUI/master/innounp-2/bin/innounp-2.zip",
  );
});

test("DingTalk uses the community build only as a version hint and keeps the domestic full ZIP URL", async () => {
  const rule = rules.packages.dingtalk;
  const candidate = await discover(rule, {}, {
    text: async (url) => {
      assert.equal(
        url,
        "https://www.mydown.com/soft/452/725797952.shtml",
      );
      return JSON.stringify({
        data: {
          category: "Office",
          version: "9.0.2.261013001",
        },
        international: "9.0.3-Release.261023001",
      });
    },
  });

  assert.equal(candidate.version, "9.0.2.261013001");
  assert.equal(
    candidate.url,
    "https://dtapp-pub.dingtalk.com/dingtalk-desktop/win_updater/Release/DingTalkUpdate_v9.0.2.261013001.zip",
  );
  assert.equal(candidate.url.includes("mydown.com"), false);
});

test("llama selects the latest numbered Windows Vulkan build without enumerating old releases", async () => {
  const repo = "ggml-org/llama.cpp";
  const digest = "a".repeat(64);
  const releases = Array.from({ length: 100 }, (_, i) => {
    const tag = `b${13060 - i}`;
    const name = `llama-${tag}-bin-win-vulkan-x64.zip`;
    return {
      tag_name: tag,
      draft: false,
      prerelease: true,
      assets: [{
        name,
        size: 38717198,
        digest: `sha256:${digest}`,
        browser_download_url: `https://github.com/${repo}/releases/download/${tag}/${name}`,
      }],
    };
  });
  const candidate = await discover(rules.packages.llama, {}, {
    json: async (url) => {
      assert.equal(url, `https://api.github.com/repos/${repo}/releases?per_page=100&page=1`);
      return releases;
    },
  });

  assert.equal(candidate.version, "b13060");
  assert.equal(candidate.sha256, digest);
  assert.match(candidate.url, /b13060-bin-win-vulkan-x64\.zip$/);
});
