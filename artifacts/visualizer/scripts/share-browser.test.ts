import assert from "node:assert/strict";
import { test } from "node:test";
import type { Browser, LaunchOptions } from "playwright-core";
import { assertCompatibleBrowser, EXPECTED_BROWSER_MAJOR, launchShareBrowser, shareBrowserCandidates } from "./share-browser";

const system = "/nix/store/test-chromium/bin/chromium";
const lookup = async (command: string) => command === "chromium" ? system : undefined;
const failPreparation = async (): Promise<never> => { throw new Error("the package must not be extracted"); };
const pinned = async () => ({ source: "packaged", executablePath: "/tmp/isolated/chromium", args: ["--single-process"], env: { LD_LIBRARY_PATH: "/tmp/isolated/lib" } });
const passProbe = async () => {};
const fakeBrowser = (version: string, onClose: () => void = () => {}) => ({ version: () => version, close: async () => onClose() }) as Browser;

test("Replit and ordinary Linux builds both prefer the pinned browser even if Chromium 92 is on PATH", async () => {
  for (const env of [{ REPL_ID: "repl" }, { REPLIT_DEPLOYMENT: "1" }, { SHARE_BROWSER: "packaged" }, {}]) {
    const candidates = await shareBrowserCandidates({ env, platform: "linux", arch: "x64", findExecutable: lookup, preparePackaged: pinned });
    assert.equal(candidates[0].source, "packaged");
    assert.equal(candidates[0].env?.LD_LIBRARY_PATH, "/tmp/isolated/lib");
  }
});

test("explicit system mode and CHROMIUM_PATH remain supported", async () => {
  const candidates = await shareBrowserCandidates({ env: { SHARE_BROWSER: "system" }, findExecutable: lookup, preparePackaged: failPreparation });
  assert.equal(candidates[0].executablePath, system);
  assert.ok(!candidates[0].args.includes("--single-process"));
  const override = await shareBrowserCandidates({ env: { SHARE_BROWSER: "packaged", CHROMIUM_PATH: "chromium" }, findExecutable: lookup, preparePackaged: failPreparation });
  assert.equal(override[0].source, "CHROMIUM_PATH");
  await assert.rejects(shareBrowserCandidates({ env: { CHROMIUM_PATH: "missing" }, findExecutable: lookup }), /CHROMIUM_PATH is not an executable/);
});

test("Chromium 92 is rejected; pinned mode must match Playwright's major", () => {
  assert.throws(() => assertCompatibleBrowser("92.0.4515.159", "system (chromium)"), /Incompatible Chromium 92/);
  assert.throws(() => assertCompatibleBrowser(`${EXPECTED_BROWSER_MAJOR + 1}.0.0.0`, "packaged"), /exact major/);
  assert.doesNotThrow(() => assertCompatibleBrowser(`${EXPECTED_BROWSER_MAJOR}.0.0.0`, "packaged"));
});

test("old Chromium is closed and next modern installed candidate must pass rendering probe", async () => {
  const calls: string[] = [];
  let oldClosed = false;
  const old = fakeBrowser("92.0.4515.159", () => { oldClosed = true; });
  const modern = fakeBrowser(`${EXPECTED_BROWSER_MAJOR}.0.0.0`);
  const launch = async (options: LaunchOptions) => { calls.push(options.executablePath!); return options.executablePath === system ? old : modern; };
  const session = await launchShareBrowser({ env: { SHARE_BROWSER: "system" }, findExecutable: async command => command === "chromium" ? system : command === "google-chrome" ? "/usr/bin/google-chrome" : undefined, preparePackaged: failPreparation }, launch, async browser => assert.equal(browser, modern));
  assert.equal(session.browser, modern);
  assert.equal(oldClosed, true);
  assert.deepEqual(calls, [system, "/usr/bin/google-chrome"]);
  await session.close();
});

test("browser launch passes native child environment and cleans isolated runtime", async () => {
  let cleaned = false;
  const browser = fakeBrowser(`${EXPECTED_BROWSER_MAJOR}.0.0.0`);
  const session = await launchShareBrowser({ env: { SHARE_BROWSER: "packaged" }, platform: "linux", arch: "x64", preparePackaged: async () => ({ ...await pinned(), cleanup: async () => { cleaned = true; } }) }, async options => {
    assert.equal(options.env?.LD_LIBRARY_PATH, "/tmp/isolated/lib");
    return browser;
  }, passProbe);
  assert.equal(cleaned, false);
  await session.close();
  assert.equal(cleaned, true);
});

test("libnspr4 failure preserves the cause and cleans the runtime instead of skipping OG", async () => {
  let cleaned = false;
  await assert.rejects(launchShareBrowser({ env: { SHARE_BROWSER: "packaged" }, platform: "linux", arch: "x64", preparePackaged: async () => ({ ...await pinned(), cleanup: async () => { cleaned = true; } }) }, async () => { throw new Error("libnspr4.so: cannot open shared object file"); }, passProbe), (error: unknown) => {
    assert.ok(error instanceof AggregateError);
    assert.match(error.message, /OG image generation cannot be skipped/);
    assert.match(String(error.errors[0].cause), /libnspr4\.so/);
    return true;
  });
  assert.equal(cleaned, true);
});

test("a launched browser that cannot render modern module, locator or PNG is rejected and closed", async () => {
  let closed = false;
  await assert.rejects(launchShareBrowser({ env: { SHARE_BROWSER: "system" }, findExecutable: lookup }, async () => fakeBrowser(`${EXPECTED_BROWSER_MAJOR}.0.0.0`, () => { closed = true; }), async () => { throw new Error("rendering probe failed"); }), (error: unknown) => {
    assert.ok(error instanceof AggregateError);
    assert.match(String(error.errors[0].cause), /rendering probe failed/);
    return true;
  });
  assert.equal(closed, true);
});

test("missing system browser and invalid mode fail explicitly", async () => {
  await assert.rejects(shareBrowserCandidates({ env: { SHARE_BROWSER: "system" }, findExecutable: async () => undefined, preparePackaged: failPreparation }), /No system Chromium found/);
  await assert.rejects(shareBrowserCandidates({ env: { SHARE_BROWSER: "typo" } }), /Unknown SHARE_BROWSER/);
});
