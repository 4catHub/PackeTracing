import { access, mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { constants, createReadStream, createWriteStream, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { brotliDecompressSync, createBrotliDecompress } from "node:zlib";
import { pipeline } from "node:stream/promises";
import { chromium as playwright, type Browser, type LaunchOptions } from "playwright-core";

type Mode = "system" | "packaged";
type Candidate = { source: string; executablePath: string; args: string[]; env?: Record<string, string>; cleanup?: () => Promise<void> };
type Settings = {
  env?: NodeJS.ProcessEnv;
  platform?: NodeJS.Platform;
  arch?: string;
  findExecutable?: (command: string, env: NodeJS.ProcessEnv) => Promise<string | undefined>;
  preparePackaged?: (env: NodeJS.ProcessEnv) => Promise<Candidate>;
};
export type ShareBrowserSession = { browser: Browser; close: () => Promise<void> };

const systemCommands = ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable"];
const systemArgs = ["--no-sandbox", "--disable-dev-shm-usage"];
// Follow the actual Playwright release rather than accepting arbitrary CDP versions.
const playwrightManifestPath = path.join(path.dirname(fileURLToPath(import.meta.resolve("playwright-core"))), "browsers.json");
const playwrightManifest = JSON.parse(readFileSync(playwrightManifestPath, "utf8")) as { browsers: { name: string; browserVersion?: string }[] };
export const EXPECTED_BROWSER_MAJOR = Number(playwrightManifest.browsers.find(browser => browser.name === "chromium")?.browserVersion?.split(".")[0]);
if (!Number.isInteger(EXPECTED_BROWSER_MAJOR) || EXPECTED_BROWSER_MAJOR <= 0) throw new Error("Cannot determine Playwright Chromium version");

async function findOnPath(command: string, env: NodeJS.ProcessEnv): Promise<string | undefined> {
  const paths = path.isAbsolute(command) || command.includes("/") || command.includes("\\")
    ? [path.resolve(command)]
    : (env.PATH ?? "").split(path.delimiter).filter(Boolean).map(dir => path.resolve(dir, command));
  for (const candidate of paths) {
    try {
      await access(candidate, constants.X_OK);
      if ((await stat(candidate)).isFile()) return candidate;
    } catch { /* try the next PATH entry */ }
  }
}

function stringsOnly(env: NodeJS.ProcessEnv): Record<string, string> {
  return Object.fromEntries(Object.entries(env).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
}

async function extractTar(archive: string, destination: string) {
  await mkdir(destination, { recursive: true });
  // These small archives are distributed with the integrity-pinned Chromium
  // npm package. Replit supplies GNU tar; no browser download is needed.
  const input = brotliDecompressSync(await readFile(archive));
  const result = spawnSync("tar", ["-xf", "-", "-C", destination, "--no-same-owner", "--no-same-permissions"], { input, encoding: "utf8", timeout: 30_000 });
  if (result.error || result.status !== 0) throw new Error(`Cannot extract ${path.basename(archive)}: ${result.error?.message ?? result.stderr}`);
}

export async function preparePinnedBrowser(env: NodeJS.ProcessEnv): Promise<Candidate> {
  const runtime = await mkdtemp(path.join(tmpdir(), "packetracing-og-"));
  const cleanup = () => rm(runtime, { recursive: true, force: true });
  try {
    const moduleEntry = fileURLToPath(import.meta.resolve("@sparticuz/chromium"));
    const bin = path.resolve(path.dirname(moduleEntry), "../../bin");
    const executablePath = path.join(runtime, "chromium");
    const nativeDirectory = path.join(runtime, "lib");
    const fontDirectory = path.join(runtime, "fonts");
    const fontConfig = path.join(fontDirectory, "fonts.conf");

    // Do not use the package's shared /tmp/chromium cache or AL2023 detection:
    // Replit is not Lambda, but it also needs the package's native library pack.
    await pipeline(createReadStream(path.join(bin, "chromium.br")), createBrotliDecompress(), createWriteStream(executablePath, { mode: 0o700 }));
    await extractTar(path.join(bin, "al2023.tar.br"), runtime);
    await extractTar(path.join(bin, "swiftshader.tar.br"), runtime);
    await extractTar(path.join(bin, "fonts.tar.br"), fontDirectory);
    for (const library of ["libnspr4.so", "libnss3.so", "libnssutil3.so", "libexpat.so.1", "libplc4.so", "libplds4.so", "libsoftokn3.so", "libfreeblpriv3.so"]) {
      await access(path.join(nativeDirectory, library), constants.R_OK);
    }
    // Override the archive's fixed /tmp/fonts references with our private runtime.
    const xml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    await writeFile(fontConfig, `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${xml(path.join(fontDirectory, "fonts"))}</dir><cachedir>${xml(path.join(runtime, "font-cache"))}</cachedir></fontconfig>\n`);
    const { default: bundledChromium } = await import("@sparticuz/chromium");
    const childEnv = stringsOnly({ ...process.env, ...env });
    childEnv.LD_LIBRARY_PATH = [nativeDirectory, runtime, childEnv.LD_LIBRARY_PATH].filter(Boolean).join(path.delimiter);
    childEnv.FONTCONFIG_PATH = fontDirectory;
    childEnv.FONTCONFIG_FILE = fontConfig;
    const report = process.report.getReport() as { header?: { glibcVersionRuntime?: string } };
    console.log(`[OG browser] Extracted pinned Chromium and native libraries: ${nativeDirectory}; host glibc ${report.header?.glibcVersionRuntime ?? "unknown"}`);
    // Single-process mode crashes when the probe context is closed and the
    // screenshot worker context opens. Use separate renderer processes,
    // with disk-backed shared memory for constrained deployment containers.
    const args = [...new Set([...bundledChromium.args.filter(arg => arg !== "--single-process"), "--disable-dev-shm-usage"])];
    return { source: "packaged", executablePath, args, env: childEnv, cleanup };
  } catch (error) {
    await cleanup();
    throw new Error("[OG browser] Pinned Chromium preparation failed (requires Linux x64, GNU tar and the packaged native libraries).", { cause: error });
  }
}

export async function shareBrowserCandidates({
  env = process.env, platform = process.platform, arch = process.arch,
  findExecutable = findOnPath, preparePackaged = preparePinnedBrowser,
}: Settings = {}): Promise<Candidate[]> {
  const override = env.CHROMIUM_PATH?.trim();
  if (override) {
    const binary = await findExecutable(override, env);
    if (!binary) throw new Error(`[OG browser] CHROMIUM_PATH is not an executable: ${override}`);
    return [{ source: "CHROMIUM_PATH", executablePath: binary, args: systemArgs }];
  }
  const requestedMode = env.SHARE_BROWSER?.trim();
  if (requestedMode && requestedMode !== "system" && requestedMode !== "packaged") {
    throw new Error(`[OG browser] Unknown SHARE_BROWSER mode: ${requestedMode} (use system or packaged)`);
  }
  const supported = platform === "linux" && arch === "x64";
  const mode: Mode = requestedMode === "system" || requestedMode === "packaged" ? requestedMode : supported ? "packaged" : "system";
  if (mode === "packaged") {
    if (!supported) throw new Error("[OG browser] The bundled Chromium is Linux x64 only; use SHARE_BROWSER=system or CHROMIUM_PATH.");
    return [await preparePackaged(env)];
  }
  const candidates: Candidate[] = [];
  for (const command of systemCommands) {
    const executablePath = await findExecutable(command, env);
    if (executablePath && !candidates.some(candidate => candidate.executablePath === executablePath)) {
      candidates.push({ source: `system (${command})`, executablePath, args: systemArgs });
    }
  }
  if (!candidates.length) throw new Error("[OG browser] No system Chromium found. Use a compatible modern Chromium via CHROMIUM_PATH, or SHARE_BROWSER=packaged on Linux x64.");
  return candidates;
}

export function assertCompatibleBrowser(version: string, source: string) {
  const major = Number(version.match(/(?:^|\/)(\d+)\./)?.[1]);
  if (!Number.isInteger(major) || major < EXPECTED_BROWSER_MAJOR || (source === "packaged" && major !== EXPECTED_BROWSER_MAJOR)) {
    throw new Error(`Incompatible Chromium ${version}: ${source} requires ${source === "packaged" ? "exact major" : "at least"} ${EXPECTED_BROWSER_MAJOR} for the pinned Playwright release. Use the packaged runtime on Replit.`);
  }
}

// Exercise modern JavaScript, module execution, locator/CDP and Canvas PNG
// output before we accept a launched browser.
export async function verifyBrowserRendering(browser: Browser) {
  const page = await browser.newPage();
  const failures: string[] = [];
  page.on("pageerror", error => failures.push(error.message));
  try {
    await page.setContent(`<main data-testid="og-browser-probe"></main><script type="module">
      const element = document.querySelector('main');
      const canvas = document.createElement('canvas');
      canvas.width = 16; canvas.height = 16;
      canvas.getContext('2d').fillRect(0,0,16,16);
      if (Object.hasOwn({ready:true}, 'ready') && canvas.toDataURL('image/png').startsWith('data:image/png;')) {
        element.textContent = 'ready';
      }
    </script>`);
    await page.getByTestId("og-browser-probe").filter({ hasText: "ready" }).waitFor({ state: "visible", timeout: 5000 });
    const image = await page.getByTestId("og-browser-probe").screenshot({ timeout: 5000 });
    if (image.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new Error("PNG screenshot probe failed");
    if (failures.length) throw new Error(failures.join("; "));
  } catch (error) {
    throw new Error(`Chromium rendering probe failed${failures.length ? ": " + failures.join("; ") : ""}`, { cause: error });
  } finally { await page.close(); }
}

export async function launchShareBrowser(
  settings: Settings = {},
  launch: (options: LaunchOptions) => Promise<Browser> = options => playwright.launch(options),
  validate: (browser: Browser) => Promise<void> = verifyBrowserRendering,
): Promise<ShareBrowserSession> {
  const candidates = await shareBrowserCandidates(settings);
  const failures: Error[] = [];
  for (const candidate of candidates) {
    const { source, executablePath, args, env, cleanup } = candidate;
    console.log(`[OG browser] Launching ${source}: ${executablePath}`);
    let browser: Browser | undefined;
    try {
      browser = await launch({ executablePath, args, env, headless: true, timeout: 30_000 });
      assertCompatibleBrowser(browser.version(), source);
      await validate(browser);
      console.log(`[OG browser] Ready: ${source} Chromium ${browser.version()} (rendering probe passed)`);
      const active = browser;
      return { browser: active, close: async () => { try { await active.close(); } finally { await cleanup?.(); } } };
    } catch (cause) {
      try { await browser?.close(); } catch { /* preserve primary error */ }
      try { await cleanup?.(); } catch { /* preserve primary error */ }
      failures.push(new Error(`[OG browser] ${source} failed (${executablePath})`, { cause }));
      console.warn(`[OG browser] Launch or compatibility check failed: ${source}: ${cause instanceof Error ? cause.message : String(cause)}`);
    }
  }
  throw new AggregateError(failures, "[OG browser] Could not start a compatible rendering browser. OG image generation cannot be skipped.");
}
