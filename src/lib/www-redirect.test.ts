import { test } from "node:test";
import assert from "node:assert/strict";
import nextConfig from "../../next.config.ts";

// Both www and non-www are attached to the Vercel project. Without this
// redirect both serve 200, and Google indexed www copies of pages whose
// canonical (and sitemap) say non-www.
test("www host 308-redirects every path to the non-www domain", async () => {
  const rules = await nextConfig.redirects!();
  const www = rules.filter((r) =>
    r.has?.some((h) => h.type === "host" && h.value === "www.drakmarketing.com"),
  );
  assert.equal(www.length, 1);
  assert.deepEqual(
    { source: www[0].source, destination: www[0].destination, permanent: www[0].permanent },
    { source: "/:path*", destination: "https://drakmarketing.com/:path*", permanent: true },
  );
});

test("non-host redirects stay path-only (do not depend on the host rule)", async () => {
  const rules = await nextConfig.redirects!();
  const paths = rules.filter((r) => !r.has).map((r) => r.source);
  assert.ok(paths.includes("/index.html"));
});
