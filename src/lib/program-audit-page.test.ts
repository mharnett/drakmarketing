import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// JSX wraps sentences across lines and escapes apostrophes, so compare the
// page source as one line of plain text.
async function pageText(path: string): Promise<string> {
  const raw = await readFile(new URL(`../../${path}`, import.meta.url), "utf8");
  return raw
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");
}

const TOOLS = "src/app/tools/page.tsx";
const AUDIT = "src/app/tools/google-ads-program-audit/page.tsx";
const SITEMAP = "src/app/sitemap.ts";
const SLUG = "/tools/google-ads-program-audit";

test("the /tools page lists the program audit and links to its page", async () => {
  const text = await pageText(TOOLS);
  assert.ok(text.includes(`href="${SLUG}"`), "no link to the audit page");
  assert.match(text, /Google Ads Program Audit/);
});

test("the audit page exists, is canonical at its slug and links back to /tools", async () => {
  const text = await pageText(AUDIT);
  assert.ok(text.includes(`canonical: "${SLUG}"`), "canonical slug");
  assert.ok(text.includes('href="/tools"'), "no link back to /tools");
});

test("the audit page is in the sitemap", async () => {
  const text = await pageText(SITEMAP);
  assert.ok(text.includes(SLUG), "sitemap is missing the audit page");
});

test("the audit page says plainly that it is read-only", async () => {
  const text = await pageText(AUDIT);
  assert.match(text, /read-only/i);
  assert.match(text, /nothing in your account changes/i);
});

test("the audit page names the buyer: stalled B2B programs, first 90 days", async () => {
  const text = await pageText(AUDIT);
  assert.match(text, /B2B/);
  assert.match(text, /stalled/i);
  assert.match(text, /first 90 days/i);
});

test("the audit page covers each setup check, then the asset checks, then the theory", async () => {
  const text = await pageText(AUDIT);
  for (const check of [
    /what the bidder is trained on/i,
    /CRM\)? outcomes/i,
    /auto-applied recommendations/i,
    /broad match/i,
    /negatives/i,
    /Search Partners/,
    /Display expansion/i,
    /Performance Max/,
    /AI Max/,
    /location targeting/i,
    /landing page/i,
    /budget/i,
    /offer/i,
    /message/i,
    /theory of what to change next/i,
  ]) {
    assert.match(text, check);
  }
});

test("install steps come from the mcp-google-ads README, not invented", async () => {
  const text = await pageText(AUDIT);
  // README "Quick install" command, verbatim.
  assert.ok(
    text.includes(
      "claude mcp add --env GOOGLE_ADS_DEVELOPER_TOKEN=YOUR_DEVELOPER_TOKEN --env GOOGLE_ADS_CLIENT_ID=YOUR_CLIENT_ID --env GOOGLE_ADS_CLIENT_SECRET=YOUR_CLIENT_SECRET --env GOOGLE_ADS_REFRESH_TOKEN=YOUR_REFRESH_TOKEN --transport stdio mcp-google-ads -- npx -y mcp-google-ads",
    ),
    "quick install command",
  );
  // README "Skills": copy the skill folder into ~/.claude/skills/.
  assert.match(text, /~\/\.claude\/skills\//);
  assert.ok(
    text.includes("github.com/mharnett/mcp-google-ads/tree/main/skills/google-ads-program-audit"),
    "link to the skill folder",
  );
  assert.match(text, /GOOGLE_ADS_MCP_WRITE/);
});

test("the one next step is a short call with Mark through the site's contact page", async () => {
  const text = await pageText(AUDIT);
  assert.ok(text.includes('href="/contact"'), "no link to /contact");
  assert.match(text, /short (review )?call/i);
});

test("the audit page carries no price, no em dashes, and spells out CRM first", async () => {
  const text = await pageText(AUDIT);
  assert.doesNotMatch(text, /\$\d/, "no price on the page");
  assert.doesNotMatch(text, /price: "/, "no price in structured data");
  assert.doesNotMatch(text, /—|&mdash;/, "Mark's voice: no em dashes");
  const first = text.indexOf("CRM");
  assert.ok(first > 0, "CRM is mentioned");
  assert.match(text.slice(first - 40, first + 4), /customer relationship management \(CRM/i);
});
