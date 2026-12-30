import assert from "node:assert/strict";
import { test } from "node:test";
import type { Browser, LaunchOptions } from "playwright-core";
import { launchShareBrowser, shareBrowserCandidates } from "./share-browser";

const system = "/nix/store/test-chromium/bin/chromium";
const lookup = async (command: string) => command === "chromium" ? system : undefined;
const failExtraction = async (): Promise<string> => { throw new Error("the packaged binary must not be extracted"); };

test("Replit build uses the Nix wrapper and never extracts the Lambda binary", async () => {
  for (const env of [{ REPL_ID: "repl" }, { REPLIT_DEPLOYMENT: "1" }, { SHARE_BROWSER: "system" }]) {
    const candidates = await shareBrowserCandidates({ env, findExecutable: lookup, packagedExecutable: failExtraction });
    assert.equal(candidates.length, 1);
    assert.equal(candidates[0].executablePath, system);
    assert.equal(candidates[0].source, "system (chromium)");
    assert.ok(!candidates[0].args.includes("--single-process"));
  }
});

test("ordinary Linux x64 build retains packaged Chromium", async () => {
  const candidates = await shareBrowserCandidates({ env: {}, platform: "linux", arch: "x64", findExecutable: lookup, packagedExecutable: async () => "/tmp/chromium" });
  assert.equal(candidates[0].source, "packaged");
  assert.equal(candidates[0].executablePath, "/tmp/chromium");
});

test("CHROMIUM_PATH takes precedence over environment mode", async () => {
  const candidates = await shareBrowserCandidates({ env: { REPL_ID: "repl", CHROMIUM_PATH: "chromium" }, findExecutable: lookup, packagedExecutable: failExtraction });
  assert.equal(candidates[0].executablePath, system);
  assert.equal(candidates[0].source, "CHROMIUM_PATH");
  await assert.rejects(shareBrowserCandidates({ env: { CHROMIUM_PATH: "missing" }, findExecutable: lookup }), /CHROMIUM_PATH is not an executable/);
});

test("missing system Chromium produces an actionable deployment error, not a packaged fallback", async () => {
  await assert.rejects(shareBrowserCandidates({ env: { REPL_ID: "repl" }, findExecutable: async () => undefined, packagedExecutable: failExtraction }), /No system Chromium found.*nix/);
});

test("system launch failures try another installed system browser", async () => {
  const calls: string[] = [];
  const browser = { version: () => "test" } as Browser;
  const launch = async (options: LaunchOptions) => {
    calls.push(options.executablePath!);
    if (options.executablePath === system) throw new Error("libnspr4.so: cannot open shared object file");
    return browser;
  };
  const actual = await launchShareBrowser({ env: { SHARE_BROWSER: "system" }, findExecutable: async command => command === "chromium" ? system : command === "google-chrome" ? "/usr/bin/google-chrome" : undefined, packagedExecutable: failExtraction }, launch);
  assert.equal(actual, browser);
  assert.deepEqual(calls, [system, "/usr/bin/google-chrome"]);
});

test("strict system mode preserves the real cause and fails instead of deploying incomplete OG images", async () => {
  await assert.rejects(launchShareBrowser({ env: { SHARE_BROWSER: "system" }, findExecutable: lookup, packagedExecutable: failExtraction }, async () => { throw new Error("libnspr4.so: cannot open shared object file"); }), (error: unknown) => {
    assert.ok(error instanceof AggregateError);
    assert.match(error.message, /OG image generation cannot be skipped/);
    assert.match(String(error.errors[0].cause), /libnspr4\.so/);
    return true;
  });
});

test("invalid browser mode fails without silently picking another browser", async () => {
  await assert.rejects(shareBrowserCandidates({ env: { SHARE_BROWSER: "typo" } }), /Unknown SHARE_BROWSER/);
});
