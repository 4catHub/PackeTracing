import { createRoot, hydrateRoot } from "react-dom/client";
import { Router } from "wouter";
import App from "./App";
import { preloadArticlePage } from "./data/article-pages";
import "./index.css";

// A static server may expose the physical HTML alias as well as the clean URL.
const canonicalHref = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
if (canonicalHref) {
  const canonicalPath = new URL(canonicalHref).pathname;
  const physicalPath = window.location.pathname;
  if (physicalPath.endsWith(".html") &&
      (physicalPath === canonicalPath + ".html" ||
       physicalPath === canonicalPath.replace(/\/$/, "") + "/index.html")) {
    window.history.replaceState(window.history.state, "", canonicalPath + window.location.search + window.location.hash);
  }
}
const root = document.getElementById("root")!;
async function bootstrap() {
  await preloadArticlePage(window.location.pathname);
  const app = <Router><App /></Router>;
  if (root.dataset.ssg === "true") hydrateRoot(root, app);
  else createRoot(root).render(app);
}
void bootstrap();
