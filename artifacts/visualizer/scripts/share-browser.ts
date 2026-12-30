import { access, stat } from "node:fs/promises";
import { constants } from "node:fs";
import path from "node:path";
import { chromium as playwright, type Browser, type LaunchOptions } from "playwright-core";

type Mode = "system" | "packaged";
type Candidate = { source: string; executablePath: string; args: string[] };
type Settings = {
  env?: NodeJS.ProcessEnv;
  platform?: NodeJS.Platform;
  arch?: string;
  findExecutable?: (command: string, env: NodeJS.ProcessEnv) => Promise<string | undefined>;
  packagedExecutable?: () => Promise<string>;
};

const systemCommands = ["chromium", "chromium-browser", "google-chrome", "google-chrome-stable"];
const systemArgs = ["--no-sandbox", "--disable-dev-shm-usage"];

async function findOnPath(command: string, env: NodeJS.ProcessEnv): Promise<string | undefined> {
  // A Nix executable can be a wrapper or a symlink. Use its original path,
  // not the underlying ELF file, because its wrapper sets up dependencies.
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

export async function shareBrowserCandidates({
  env = process.env,
  platform = process.platform,
  arch = process.arch,
  findExecutable = findOnPath,
  packagedExecutable,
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
  const mode: Mode = requestedMode === "system" || requestedMode === "packaged"
    ? requestedMode
    : env.REPL_ID || env.REPLIT_DEPLOYMENT || platform !== "linux" || arch !== "x64"
      ? "system" : "packaged";

  if (mode === "packaged") {
    if (platform !== "linux" || arch !== "x64") {
      throw new Error("[OG browser] The bundled Chromium is Linux x64 only; use SHARE_BROWSER=system or CHROMIUM_PATH.");
    }
    // Import only in packaged mode: the Lambda helper can mutate the native
    // library environment when imported in a serverless container.
    const { default: bundledChromium } = await import("@sparticuz/chromium");
    return [{ source: "packaged", executablePath: await (packagedExecutable?.() ?? bundledChromium.executablePath()), args: bundledChromium.args }];
  }

  // Do not unpack or fall back to the Lambda binary on Replit. Nix Chromium
  // includes a compatible library closure (NSS, NSPR, Expat, etc.).
  const candidates: Candidate[] = [];
  for (const command of systemCommands) {
    const executablePath = await findExecutable(command, env);
    if (executablePath && !candidates.some(candidate => candidate.executablePath === executablePath)) {
      candidates.push({ source: `system (${command})`, executablePath, args: systemArgs });
    }
  }
  if (!candidates.length) {
    throw new Error("[OG browser] No system Chromium found. In Replit, apply .replit [nix] packages = [\"chromium\"] and reload the environment, or set CHROMIUM_PATH to a working Chromium executable.");
  }
  return candidates;
}

export async function launchShareBrowser(settings: Settings = {}, launch: (options: LaunchOptions) => Promise<Browser> = options => playwright.launch(options)): Promise<Browser> {
  const candidates = await shareBrowserCandidates(settings);
  const failures: Error[] = [];
  for (const candidate of candidates) {
    const { source, executablePath, args } = candidate;
    console.log(`[OG browser] Launching ${source}: ${executablePath}`);
    try {
      const browser = await launch({ executablePath, args, headless: true, timeout: 30_000 });
      console.log(`[OG browser] Ready: ${source} Chromium ${browser.version()}`);
      return browser;
    } catch (cause) {
      failures.push(new Error(`[OG browser] ${source} failed (${executablePath})`, { cause }));
      console.warn(`[OG browser] Launch failed: ${source}`);
    }
  }
  throw new AggregateError(failures, "[OG browser] Could not launch Chromium. Check its native libraries and executable; Replit must use its Nix-managed Chromium. OG image generation cannot be skipped.");
}
