import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { registerHooks } from "node:module";
import { tools } from "./tools-data.ts";

// sitemap.ts imports through the "@/" path alias, which Next resolves and
// plain node does not. Map "@/x" to "src/x.ts" so the test can call the real
// sitemap() rather than grep its source.
const SRC = new URL("../", import.meta.url);
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(new URL(`${specifier.slice(2)}.ts`, SRC).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const BASE = "https://drakmarketing.com";
const TOOLS_DIR = new URL("../app/tools/", import.meta.url);

// Every route under src/app/tools that has a page.tsx, with the [slug]
// segment expanded the way its generateStaticParams does (one per tool).
function toolRoutes(): string[] {
  const routes: string[] = [];
  const entries = readdirSync(TOOLS_DIR, { recursive: true, withFileTypes: true });
  for (const e of entries) {
    if (!e.isFile() || e.name !== "page.tsx") continue;
    const rel = e.parentPath.slice(TOOLS_DIR.pathname.length).replace(/\/$/, "");
    const path = rel ? `/tools/${rel}` : "/tools";
    if (path.includes("[slug]")) {
      for (const t of tools) routes.push(path.replace("[slug]", t.slug));
    } else {
      routes.push(path);
    }
  }
  return routes;
}

test("every /tools page route is in the sitemap", async () => {
  const { default: sitemap } = await import("../app/sitemap.ts");
  const urls = new Set(sitemap().map((e) => e.url));
  const routes = toolRoutes();
  assert.ok(routes.includes("/tools"), "found the /tools index page");
  assert.ok(routes.includes("/tools/google-ads"), "expanded the [slug] route");
  const missing = routes.filter((r) => !urls.has(`${BASE}${r}`));
  assert.deepEqual(missing, [], "tools pages missing from the sitemap");
});

test("the sitemap lists no URL twice", async () => {
  const { default: sitemap } = await import("../app/sitemap.ts");
  const urls = sitemap().map((e) => e.url);
  const dupes = urls.filter((u, i) => urls.indexOf(u) !== i);
  assert.deepEqual(dupes, []);
});
