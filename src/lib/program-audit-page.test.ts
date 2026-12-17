import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { INSTALL_CMD, setupChecks } from "./program-audit.ts";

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
const LIB = "src/lib/program-audit.ts";

// The local mcp-google-ads checkout (monorepo: bus-dev/<this repo> ->
// mcps/mcp-google-ads). Override with MCP_GOOGLE_ADS_DIR.
const MCP_DIR =
  process.env.MCP_GOOGLE_ADS_DIR ??
  fileURLToPath(new URL("../../../../mcps/mcp-google-ads", import.meta.url));

// The page's copy: the page itself plus the shared lists it renders.
async function auditCopy(): Promise<string> {
  return (await pageText(AUDIT)) + " " + (await pageText(LIB));
}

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
  const text = await auditCopy();
  for (const check of [
    /what the bidder is trained on/i,
    /CRM\)? outcomes/i,
    /CRM uploads are accepted/i,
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

test("the page renders the install command and setup checks from the shared module", async () => {
  const text = await pageText(AUDIT);
  assert.ok(text.includes('from "@/lib/program-audit"'), "page imports the shared module");
  assert.ok(text.includes("{INSTALL_CMD}"), "page renders INSTALL_CMD");
  assert.ok(text.includes("items={setupChecks}"), "page renders setupChecks");
  assert.doesNotMatch(text, /claude mcp add/, "no second, inline copy of the command");
  assert.doesNotMatch(text, /DEVELOPER_TOKEN/, "no developer-token flag anywhere on the page");
});

test("install command has the 3.0.0 shape: no developer token, own OAuth client", () => {
  // mcp-google-ads 3.0.0 dropped the developer token: Google retired them.
  assert.doesNotMatch(INSTALL_CMD, /DEVELOPER_TOKEN/);
  for (const v of ["CLIENT_ID", "CLIENT_SECRET", "REFRESH_TOKEN"]) {
    assert.ok(INSTALL_CMD.includes(`--env GOOGLE_ADS_${v}=YOUR_${v}`), v);
  }
  assert.ok(INSTALL_CMD.startsWith("claude mcp add "));
  assert.ok(INSTALL_CMD.endsWith(" -- npx -y mcp-google-ads"));
});

test("install command is verbatim the mcp-google-ads README Quick install", async (t) => {
  const readme = `${MCP_DIR}/README.md`;
  if (!existsSync(readme)) return t.skip(`no mcp-google-ads checkout at ${MCP_DIR}`);
  const md = await readFile(readme, "utf8");
  const quick = md.slice(md.indexOf("## Quick install"));
  const line = quick.split("\n").find((l) => l.startsWith("claude mcp add "));
  assert.equal(INSTALL_CMD, line?.trim());
});

test("setup checks match the skill's SKILL.md section 2, one for one", async (t) => {
  const skill = `${MCP_DIR}/skills/google-ads-program-audit/SKILL.md`;
  if (!existsSync(skill)) return t.skip(`no mcp-google-ads checkout at ${MCP_DIR}`);
  const md = await readFile(skill, "utf8");
  const headings = md.match(/^### 2\.\d+ .+$/gm) ?? [];
  assert.ok(headings.length > 0, "SKILL.md has ### 2.N setup checks");
  assert.equal(setupChecks.length, headings.length, headings.join("\n"));
});

test("the other install steps come from the mcp-google-ads README", async () => {
  const text = await pageText(AUDIT);
  // README "Skills": copy the skill folder into ~/.claude/skills/.
  assert.match(text, /~\/\.claude\/skills\//);
  assert.ok(
    text.includes("github.com/mharnett/mcp-google-ads/tree/main/skills/google-ads-program-audit"),
    "link to the skill folder",
  );
  assert.match(text, /GOOGLE_ADS_MCP_WRITE/);
});

test("setup step 1 and the FAQ include applying for Explorer access", async () => {
  const text = await pageText(AUDIT);
  const step1 = text.slice(text.indexOf("Run it on your account"), text.indexOf("Add the server"));
  assert.match(step1, /apply for Explorer access/i, "step 1 names the Explorer application");
  assert.match(step1, /Test access/i, "step 1 says a new project starts at Test");
  const faq = text.slice(text.indexOf("What do I need to run it?"));
  assert.match(faq, /Explorer access/i, "FAQ names Explorer access");
});

test("the one next step is a short call with Mark through the site's contact page", async () => {
  const text = await pageText(AUDIT);
  assert.ok(text.includes('href="/contact"'), "no link to /contact");
  assert.match(text, /short (review )?call/i);
});

test("the audit page carries no price, no em dashes, and spells out CRM first", async () => {
  const text = await auditCopy();
  assert.doesNotMatch(text, /\$\d/, "no price on the page");
  assert.doesNotMatch(text, /price: "/, "no price in structured data");
  assert.doesNotMatch(text, /—|&mdash;/, "Mark's voice: no em dashes");
  const first = text.indexOf("CRM");
  assert.ok(first > 0, "CRM is mentioned");
  assert.match(text.slice(first - 40, first + 4), /customer relationship management \(CRM/i);
});

// The Google Ads Script version: Preview only, and the consent prompt
// explained before the reader meets it.
function scriptSection(text: string): string {
  const start = text.indexOf("Run it as a Google Ads Script");
  assert.ok(start >= 0, "no 'Run it as a Google Ads Script' section");
  return text.slice(start);
}

test("the Script section gives the steps: Scripts menu, name, paste, Authorize, Preview, Logs", async () => {
  const s = scriptSection(await pageText(AUDIT));
  for (const step of [
    /Tools → Bulk actions → Scripts/,
    /\+ New script/,
    /Program Audit \(read-only\)/,
    /Authorize/,
    /Preview/,
    /Logs/,
  ]) {
    assert.match(s, step);
  }
  assert.match(
    s,
    /href=\{SCRIPT_FILE\}/,
    "paste step links to the script file",
  );
  const file = (await pageText(AUDIT)).match(/SCRIPT_FILE = "([^"]+)"/)?.[1] ?? "";
  assert.match(
    file,
    /^https:\/\/github\.com\/mharnett\/mcp-google-ads\/blob\/main\/.+\.gs$/,
    "links the merged script on main, not a PR branch",
  );
  assert.match(
    file,
    /\/skills\/google-ads-program-audit\/script\/program-audit\.gs$/,
    "links the script under its current name, not the renamed draft",
  );
});

test("the Script section states its coverage as the full check list", async () => {
  const s = scriptSection(await pageText(AUDIT));
  assert.match(s, /all 13 checks/);
  assert.doesNotMatch(s, /part of the setup\s+checks so far/);
});

test("the Script section says Preview, never Run", async () => {
  const s = scriptSection(await pageText(AUDIT));
  assert.match(s, /click Preview, never Run/i);
  assert.match(s, /Preview mode cannot apply changes/i);
});

test("the consent warning quotes Google's prompt and comes before the Authorize step", async () => {
  const s = scriptSection(await pageText(AUDIT));
  const quote = s.indexOf('"See, edit, create, and delete your Google Ads accounts and data"');
  assert.ok(quote >= 0, "quotes the consent prompt verbatim");
  assert.match(s, /every Google Ads script gets the same permission/i);
  assert.match(s, /the code only reads/i);
  assert.match(s, /check it yourself/i);
  const authorizeStep = s.search(/Click Authorize/);
  assert.ok(authorizeStep > 0, "an Authorize step");
  assert.ok(quote < authorizeStep, "warning comes before the Authorize step");
});
