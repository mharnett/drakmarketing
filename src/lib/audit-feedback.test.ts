import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import * as fb from "./audit-feedback.ts";

// The Script prints a fixed link to /tools/google-ads-program-audit/feedback?v=<version>.
// The page sends one GA4 event with fixed keys and fixed values: never free
// text, never anything the visitor typed, never account data.

const PAGE = "src/app/tools/google-ads-program-audit/feedback/page.tsx";
const FORM = "src/app/tools/google-ads-program-audit/feedback/feedback-form.tsx";
const MCP_DIR =
  process.env.MCP_GOOGLE_ADS_DIR ??
  fileURLToPath(new URL("../../../../mcps/mcp-google-ads", import.meta.url));

async function src(path: string): Promise<string> {
  return (await readFile(new URL(`../../${path}`, import.meta.url), "utf8"))
    .replace(/&apos;/g, "'")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");
}

test("AUDIT_CHECKS lists 2.1 to 3.3 in order, each with a plain title", () => {
  const ids = fb.AUDIT_CHECKS.map((c) => c.id);
  assert.deepEqual(ids, [
    "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "2.8", "2.9", "2.10",
    "3.1", "3.2", "3.3",
  ]);
  for (const c of fb.AUDIT_CHECKS) {
    assert.ok(c.title.length > 0 && c.title.length <= 50, c.id);
    assert.doesNotMatch(c.title, /\bCTR\b|\bCRM\b/, `${c.id}: no bare acronym in a checkbox label`);
  }
});

test("AUDIT_CHECKS ids match the skill's SKILL.md ### 2.N and ### 3.N checks", async (t) => {
  const skill = `${MCP_DIR}/skills/google-ads-program-audit/SKILL.md`;
  if (!existsSync(skill)) return t.skip(`no mcp-google-ads checkout at ${MCP_DIR}`);
  const md = await readFile(skill, "utf8");
  const ids = [...md.matchAll(/^### ([23]\.\d+) /gm)].map((m) => m[1]);
  assert.deepEqual(fb.AUDIT_CHECKS.map((c) => c.id), ids);
});

test("scriptVersion keeps a short version and turns anything else into 'unknown'", () => {
  for (const ok of ["1", "1.2", "1.2.3", "v1.2.3", "2026-12-17"]) {
    assert.equal(fb.scriptVersion(ok), ok, ok);
  }
  for (const bad of [
    null, undefined, "", "1234567890", "123-456-7890", "1.2.3.4.5",
    "Acme Corp", "<script>", "1.2 ", "v1.2.3-acme", "a".repeat(40),
  ]) {
    assert.equal(fb.scriptVersion(bad), "unknown", String(bad));
  }
});

test("buildFeedbackEvent emits only the allowed keys and values", () => {
  const e = fb.buildFeedbackEvent({ useful: true, checks: ["3.1", "2.10", "2.1"], v: "1.2.0" });
  assert.equal(e.name, "audit_feedback");
  assert.deepEqual(Object.keys(e.params).sort(), ["script_version", "useful", "wrong_checks"]);
  assert.deepEqual(e.params, { useful: "yes", wrong_checks: "2.1,2.10,3.1", script_version: "1.2.0" });

  const no = fb.buildFeedbackEvent({ useful: false, checks: [], v: null });
  assert.deepEqual(no.params, { useful: "no", wrong_checks: "", script_version: "unknown" });
});

test("buildFeedbackEvent drops unknown and duplicate check ids and bad versions", () => {
  const e = fb.buildFeedbackEvent({
    useful: false,
    checks: ["2.2", "9.9", "2.2", "my account 123-456-7890", "<b>", "3.3"],
    v: "Acme Corp",
  });
  assert.deepEqual(e.params, { useful: "no", wrong_checks: "2.2,3.3", script_version: "unknown" });
  assert.match(e.params.wrong_checks, /^((\d\.\d{1,2})(,\d\.\d{1,2})*)?$/);
});

test("sendEvent is a no-op when gtag is missing or throws, and calls it when present", () => {
  assert.equal(fb.sendEvent("audit_contact_click", {}, undefined), false);
  assert.equal(fb.sendEvent("audit_contact_click", {}, {}), false);
  assert.equal(
    fb.sendEvent("audit_contact_click", {}, { gtag: () => { throw new Error("blocked"); } }),
    false,
  );
  const calls: unknown[][] = [];
  const win = { gtag: (...args: unknown[]) => { calls.push(args); } };
  assert.equal(fb.sendEvent("audit_script_link_click", {}, win), true);
  assert.deepEqual(calls, [["event", "audit_script_link_click", {}]]);
});

test("sendEvent refuses event names outside the allow-list", () => {
  const calls: unknown[][] = [];
  const win = { gtag: (...args: unknown[]) => { calls.push(args); } };
  assert.equal(fb.sendEvent("page_view" as never, {}, win), false);
  assert.deepEqual(calls, []);
  assert.deepEqual([...fb.AUDIT_EVENTS].sort(), [
    "audit_contact_click", "audit_feedback", "audit_script_copy", "audit_script_link_click",
  ]);
});

test("the feedback page is noindex", async () => {
  const page = await src(PAGE);
  assert.match(page, /robots: \{ index: false/);
});

test("the feedback page and form have no free-text field and say not to send account data", async () => {
  const both = (await src(PAGE)) + " " + (await src(FORM));
  assert.doesNotMatch(both, /<textarea|contentEditable|type="(text|email|search|tel|url|file|number)"/i);
  for (const m of both.matchAll(/<input\b[^>]*>/g)) {
    assert.match(m[0], /type="checkbox"/, `only checkboxes: ${m[0]}`);
  }
  assert.doesNotMatch(both, /<form\b/, "no form that could post anywhere");
  assert.match(both, /Please don't send account names, numbers or logs\./);
  assert.match(both, /Did the Program Audit Script help\?/);
  assert.match(both, /Which check read your account wrong\?/);
  assert.ok(both.includes('href="/contact"'), "link to /contact for anything longer");
});

test("the form reads v only through scriptVersion and sends only buildFeedbackEvent", async () => {
  const form = await src(FORM);
  assert.match(form, /^"use client";/);
  assert.match(form, /useSearchParams\(\)/);
  assert.match(form, /scriptVersion\(searchParams\.get\("v"\)\)/);
  assert.match(form, /buildFeedbackEvent\(/);
  assert.doesNotMatch(form, /gtag\(/, "no direct gtag call; go through sendEvent");
  assert.doesNotMatch(form, /fetch\(|XMLHttpRequest|sendBeacon/, "no other way out");
  const page = await src(PAGE);
  assert.match(page, /<Suspense/, "useSearchParams sits under a Suspense boundary");
});
