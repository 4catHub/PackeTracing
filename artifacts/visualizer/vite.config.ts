import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import fs from "node:fs";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    "BASE_PATH environment variable is required but was not provided.",
  );
}

export default defineConfig({
  base: basePath,
  plugins: [
    {
      name: "static-prerender-preview",
      config(_, env) {
        // Keep SPA navigation during development, but preview the real static export.
        if (env.isPreview) return { appType: "mpa" };
      },
      configurePreviewServer(server) {
        return () => {
          server.middlewares.use((req, res, next) => {
            if (req.method !== "GET" && req.method !== "HEAD") return next();
            const pathname = new URL(req.url ?? "/", "http://localhost").pathname;
            // Let Vite serve generated pages and assets. Only missing page-shaped
            // paths receive the styled noindex 404, never the home HTML.
            if (!/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\/?$/.test(pathname)) return next();
            const dir = path.resolve(import.meta.dirname, "dist/public");
            const route = pathname.replace(/\/$/, "");
            if (fs.existsSync(path.join(dir, route.slice(1) + ".html")) ||
                fs.existsSync(path.join(dir, route.slice(1), "index.html"))) return next();
            const error = path.join(dir, "404.html");
            if (!fs.existsSync(error)) return next();
            res.statusCode = 404;
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.end(req.method === "HEAD" ? undefined : fs.readFileSync(error));
          });
        };
      },
    },
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    manifest: true,
    rollupOptions: {
      output: {
        // KaTeX is only needed by detailed article rendering; keep its
        // independently cached parser out of the shared Detail chunk.
        manualChunks(id) {
          if (id.replace(/\\/g, "/").includes("/node_modules/katex/")) return "katex";
        },
        onlyExplicitManualChunks: true,
      },
    },
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
});
