import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import App from "./App";
import { preloadArticlePage } from "./data/article-pages";

export async function renderPage(path: string): Promise<string> {
  await preloadArticlePage(path);
  return renderToString(
    <Router ssrPath={path}>
      <App />
    </Router>,
  );
}
