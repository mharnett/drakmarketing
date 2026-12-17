import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { INSTALL_CMD, setupChecks } from "./program-audit.ts";
import * as lib from "./program-audit.ts";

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

// Mark's 12-17 feedback: lead with the Script, then the Claude Code install,
// then the call to Mark. The Script's Logs open with a plain SUMMARY, so the
// page shows one and stops promising everyone a one-paragraph theory.

// The rendered component only, so constants above it can't satisfy an order check.
async function body(): Promise<string> {
  const text = await pageText(AUDIT);
  const at = text.search(/export default (async )?function/);
  assert.ok(at >= 0, "page has a default export function");
  return text.slice(at);
}

function h2(text: string, heading: string): number {
  const at = text.search(new RegExp(`<h2[^>]*>\\s*${heading}\\s*</h2>`));
  assert.ok(at >= 0, `no <h2> "${heading}"`);
  return at;
}

test("sections run Script, then Claude Code install, then the call to Mark, then FAQ", async () => {
  const b = await body();
  const script = h2(b, "Run it as a Google Ads Script");
  const checks = h2(b, "What it checks");
  const install = h2(b, "Want the full audit and a written theory\\?");
  const contact = h2(b, "Want a second read\\?");
  const faq = h2(b, "Frequently Asked Questions");
  assert.ok(script < checks, "Script section comes before What it checks");
  assert.ok(script < install, "Script section comes before the Claude Code install");
  assert.ok(install < contact, "Claude Code install comes before the call to Mark");
  assert.ok(contact < faq, "call to Mark comes before the FAQ");
  assert.ok(b.indexOf('href="/contact"') > contact, "the /contact link sits in the call to Mark");
  assert.ok(h2(b, "Who it's for") < script, "who it's for stays above the Script");
});

test("the hero's primary call is the Script: about 5 minutes, no install", async () => {
  const b = await body();
  const hero = b.slice(b.indexOf("<h1"), h2(b, "Who it's for"));
  assert.match(hero, /Run it in your account in about 5 minutes, no install/);
  assert.match(hero, /href="#run-as-script"/, "hero button jumps to the Script section");
  assert.match(hero, /Read-only/, "read-only badge in the hero");
  assert.match(b, /id="run-as-script"/, "Script section carries the anchor");
});

test("the description and hero don't promise the Script user a one-paragraph theory", async () => {
  const text = await pageText(AUDIT);
  const desc = text.match(/const DESCRIPTION = "([^"]+)"/)?.[1] ?? "";
  assert.ok(desc.length > 0, "DESCRIPTION found");
  assert.match(desc, /Google Ads Script/, "description leads with the Script");
  assert.match(desc, /fix first/i, "description promises the plain fix-first summary");
  assert.doesNotMatch(desc, /theory|paragraph/i, "description promises no theory paragraph");
  const b = await body();
  const hero = b.slice(b.indexOf("<h1"), h2(b, "Who it's for"));
  assert.doesNotMatch(hero, /one stated theory|one paragraph|single paragraph/i);
});

test("the one-paragraph theory is credited to the Claude Code version", async () => {
  const b = await body();
  const install = b.slice(h2(b, "Want the full audit and a written theory\\?"), h2(b, "Want a second read\\?"));
  assert.match(install, /Claude Code/);
  assert.match(install, /one paragraph/i);
  assert.match(install, /Run it on your account/, "the install steps keep their heading");
});

test("the Script section tells the reader to read the SUMMARY and shows an example", async () => {
  const b = await body();
  const s = b.slice(h2(b, "Run it as a Google Ads Script"), h2(b, "What it checks"));
  assert.match(s, /SUMMARY at the top of the Logs/);
  assert.match(s, /summaryLogicalLines\(SUMMARY_EXAMPLE\)/, "renders the shared example block");
  assert.match(s, /textIndent: "-4ch"/, "continuations hang-indent when the browser wraps them");
  assert.match(s, /made-up account/i, "example is labelled as made up");
});

test("SUMMARY_EXAMPLE has the Script's SUMMARY shape, fits 90 columns, and is made up", () => {
  const ex = (lib as Record<string, unknown>).SUMMARY_EXAMPLE;
  assert.equal(typeof ex, "string", "program-audit exports SUMMARY_EXAMPLE");
  const lines = (ex as string).split("\n");
  assert.equal(lines[0], "SUMMARY");
  assert.match(lines[1], /^Fix this first: .+/);
  const order = ["    Do: ", "    If it works: ", "Also flagged:", "Check by hand:", "Looks fine: ", "Did this help? ", "DETAILS"];
  let last = 0;
  for (const marker of order) {
    const at = lines.findIndex((l, i) => i > last && l.startsWith(marker));
    assert.ok(at > last, `"${marker.trim()}" comes after the line before it`);
    last = at;
  }
  assert.match(ex as string, /6\+ weeks/, "If it works names a 6+ week read");
  for (const l of lines) assert.ok(l.length <= 90, `line over 90 columns: ${l}`);
  assert.match(ex as string, /Page View/);
  assert.match(ex as string, /NB Search - Core/);
  // The feedback line the Script prints: a fixed link to this site's feedback page, version only.
  assert.ok(
    lines.includes("    https://drakmarketing.com/tools/google-ads-program-audit/feedback?v=1"),
    "ends with the Script's fixed feedback link",
  );
  assert.doesNotMatch(ex as string, /\d+(\.\d+)?%|\$\d/, "no percentages or dollar figures that read as real results");
  const prose = lines.filter((l) => !l.includes("https://")).join("\n");
  assert.doesNotMatch(prose, /Forcepoint|Neon One|Drak/i, "no real client names");
  assert.doesNotMatch(ex as string, /—/, "no em dashes");
});

test("the page never asks the visitor to paste or upload logs or account data", async () => {
  const text = await pageText(AUDIT);
  assert.doesNotMatch(text, /<textarea|<input|<form|type="file"/i, "no input fields");
  assert.doesNotMatch(text, /upload/i, "no upload copy on the page");
  assert.doesNotMatch(
    text,
    /(paste|send|share|email)[^.]{0,40}\b(logs?|output|results|account data|summary)\b/i,
    "no ask to hand over the Logs",
  );
});

test("the FAQ output answer covers both: Script SUMMARY, Claude Code tables plus theory", async () => {
  const text = await pageText(AUDIT);
  const a = text.match(/q: "What do I get at the end\?", a: "([^"]+)"/)?.[1] ?? "";
  assert.ok(a.length > 0, "FAQ 'What do I get at the end?' found");
  assert.match(a, /Script/);
  assert.match(a, /SUMMARY/);
  assert.match(a, /Fix this first/);
  assert.match(a, /Claude Code/);
  assert.match(a, /table/i);
  assert.match(a, /one paragraph/i);
});

test("the /tools card leads with the Script and promises no theory to everyone", async () => {
  const text = await pageText(TOOLS);
  const card = text.slice(text.indexOf(`href="${SLUG}"`));
  const blurb = card.slice(card.indexOf("<p"), card.indexOf("</p>"));
  assert.match(blurb, /Google Ads Script/);
  assert.doesNotMatch(blurb, /theory/i);
});

// Follow-up: the Script's SUMMARY ends with a link to the feedback page, and
// the page's two outbound calls send GA4 events (names only, no free text).

test("the Script section links the feedback page: after you run it, tell me if it helped", async () => {
  const b = await body();
  const s = b.slice(h2(b, "Run it as a Google Ads Script"), h2(b, "What it checks"));
  assert.ok(s.includes('href="/tools/google-ads-program-audit/feedback"'), "link to the feedback page");
  assert.match(s, /After you run it, tell me if it helped/);
});

test("the script link and the /contact call send their GA4 events through TrackedLink", async () => {
  const b = await body();
  assert.match(b, /<TrackedLink[^>]*href=\{SCRIPT_FILE\}[^>]*event="audit_script_link_click"/);
  assert.match(b, /<TrackedLink[^>]*href="\/contact"[^>]*event="audit_contact_click"/);
  assert.doesNotMatch(b, /audit_install_copy/, "no copy control on the page, so no copy event");
});

test("summaryLogicalLines undoes the Script's 90-column wrap so the browser can wrap to the box", () => {
  const fn = (lib as Record<string, unknown>).summaryLogicalLines as
    | ((text: string) => { indent: number; text: string }[])
    | undefined;
  assert.equal(typeof fn, "function", "program-audit exports summaryLogicalLines");
  const lines = fn!(lib.SUMMARY_EXAMPLE as string);
  const at = (prefix: string) => lines.find((l) => l.text.startsWith(prefix));
  assert.deepEqual(at("Fix this first:"), {
    indent: 0,
    text: "Fix this first: Bidding is trained on 'Page View', a light action such as a page view or download, not a lead.",
  });
  assert.deepEqual(at("If it works:"), {
    indent: 4,
    text: "If it works: reported conversions drop while real leads hold or rise; judge cost per lead over 6+ weeks, not week to week.",
  });
  assert.deepEqual(at("- Google auto-applies"), {
    indent: 4,
    text: "- Google auto-applies 'campaign budget' changes, which alter targeting, bidding or spend without review.",
  });
  assert.equal(at("Looks fine:")?.indent, 0);
  assert.match(at("Looks fine:")!.text, /Landing pages and tracking, Budget, Ad copy/);
  assert.deepEqual(at("Did this help?"), {
    indent: 0,
    text: "Did this help? Tell me in two clicks: https://drakmarketing.com/tools/google-ads-program-audit/feedback?v=1",
  });
  assert.ok(lines.some((l) => l.text === ""), "keeps the blank line before DETAILS");
  // A URL the Script broke before ? or & rejoins with no space.
  assert.deepEqual(fn!("  Evidence: https://x.com/a?b=1\n      &c=2 more"), [
    { indent: 2, text: "Evidence: https://x.com/a?b=1&c=2 more" },
  ]);
});

test("the page renders the example as logical lines, not the 90-column text in a <pre>", async () => {
  const text = await pageText(AUDIT);
  assert.match(text, /summaryLogicalLines\(SUMMARY_EXAMPLE\)/);
  assert.doesNotMatch(text, /\{SUMMARY_EXAMPLE\}/, "no raw pre-wrapped example");
});

// ---------------------------------------------------------------- Script copy box

const SCRIPT_BOX = "src/components/script-box.tsx";
const GOOD_SOURCE = "/**\n * Google Ads Program Audit, read-only Google Ads Script.\n */\nfunction main() {}\n";

test("loadScriptSource fetches the Script from mcp-google-ads main, revalidated daily", async () => {
  const load = (lib as Record<string, unknown>).loadScriptSource as
    | ((f: typeof fetch) => Promise<string | null>)
    | undefined;
  assert.equal(typeof load, "function", "program-audit exports loadScriptSource");
  let seen: { url: string; init: RequestInit & { next?: { revalidate?: number } } } | null = null;
  const ok = (async (url: string, init: RequestInit) => {
    seen = { url, init };
    return new Response(GOOD_SOURCE, { status: 200 });
  }) as unknown as typeof fetch;
  assert.equal(await load!(ok), GOOD_SOURCE);
  assert.equal(
    seen!.url,
    "https://raw.githubusercontent.com/mharnett/mcp-google-ads/main/skills/google-ads-program-audit/script/program-audit.gs",
  );
  assert.equal(seen!.init.next?.revalidate, 86400);
});

test("loadScriptSource returns null, never a bad copy, when GitHub fails or sends something else", async () => {
  const load = (lib as Record<string, unknown>).loadScriptSource as (f: typeof fetch) => Promise<string | null>;
  const respond = (body: string, status = 200) =>
    (async () => new Response(body, { status })) as unknown as typeof fetch;
  assert.equal(await load(respond("Not Found", 404)), null);
  assert.equal(await load(respond("<!DOCTYPE html><html>rate limited</html>")), null);
  assert.equal(await load(respond("")), null);
  assert.equal(await load((async () => { throw new Error("offline"); }) as unknown as typeof fetch), null);
});

test("step 3 is a copy box for the Script, with the GitHub link only as a fallback", async () => {
  const b = await body();
  const s = b.slice(h2(b, "Run it as a Google Ads Script"), h2(b, "What it checks"));
  assert.match(b, /const scriptSource = await loadScriptSource\(\);/);
  assert.match(s, /<ScriptBox source=\{scriptSource\}/);
  assert.match(s, /Copy the script/);
  assert.match(s, /scriptSource \?/, "the box renders only when the Script loaded");
});

test("the Script box is short, scrolls, and has a copy icon in its top-right corner that sends a no-data event", async () => {
  const c = await readFile(new URL(`../../${SCRIPT_BOX}`, import.meta.url), "utf8");
  assert.match(c, /^"use client";/);
  assert.match(c, /max-h-\w+/, "short box");
  assert.match(c, /overflow-auto/, "scrolls");
  assert.match(c, /absolute right-\d+ top-\d+/, "copy icon top-right");
  assert.match(c, /aria-label="Copy the script"/);
  assert.match(c, /navigator\.clipboard\.writeText\(source\)/, "copies the whole Script");
  assert.match(c, /sendEvent\("audit_script_copy", \{\}\)/);
  assert.ok((await import("./audit-feedback.ts")).AUDIT_EVENTS.includes("audit_script_copy" as never));
});

// ---------------------------------------------------------------- Screenshots
// Mark's 12-17 feedback: the steps were still too technical. Each step now
// shows a screenshot of the real Google Ads screen, marked where to click.
const SHOTS = [
  "step-1-scripts-menu.jpg",
  "step-2-new-script.jpg",
  "step-3-editor.jpg",
  "step-4-logs.jpg",
];

test("the Script steps show the four screenshots in order, each with alt text and a real file", async () => {
  const b = await body();
  const s = b.slice(h2(b, "Run it as a Google Ads Script"), h2(b, "What it checks"));
  let last = -1;
  for (const shot of SHOTS) {
    const src = `/images/tools/program-audit/${shot}`;
    const at = s.indexOf(`src="${src}"`);
    assert.ok(at > last, `${shot} appears after the one before it`);
    last = at;
    const tag = s.slice(s.lastIndexOf("<Image", at), s.indexOf("/>", at));
    assert.match(tag, /alt="[^"]{20,}"/, `${shot} has descriptive alt text`);
    assert.match(tag, /width=\{\d+\}/);
    assert.match(tag, /height=\{\d+\}/);
    assert.ok(existsSync(new URL(`../../public${src}`, import.meta.url)), `${src} exists`);
  }
});

test("the Script steps say what the Authorize window asks for: pick the account, then Allow", async () => {
  const s = scriptSection(await pageText(AUDIT));
  assert.match(s, /Click Authorize/);
  assert.match(s, /click Allow/i);
  assert.match(s, /says Done/i, "tells the reader when Preview has finished");
});

test("llms.txt lists the audit Script with its tool page and the blog post", async () => {
  const txt = await readFile(new URL("../../public/llms.txt", import.meta.url), "utf8");
  const at = txt.indexOf("Google Ads Program Audit");
  assert.ok(at >= 0, "llms.txt names the Google Ads Program Audit");
  const end = txt.indexOf("\n## ", at);
  const entry = txt.slice(at, end < 0 ? undefined : end);
  assert.match(entry, /https:\/\/drakmarketing\.com\/tools\/google-ads-program-audit\b/);
  assert.match(entry, /https:\/\/drakmarketing\.com\/blog\/google-ads-program-audit-script\b/);
  assert.match(entry, /read-only/i);
});
