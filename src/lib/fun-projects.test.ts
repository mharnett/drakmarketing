import { test } from "node:test";
import assert from "node:assert/strict";
import { funProjects } from "./fun-projects.ts";

const bySlug = (slug: string) => {
  const p = funProjects.find((x) => x.slug === slug);
  assert.ok(p, `expected a fun project with slug "${slug}"`);
  return p!;
};

// Posts added 2026-12-04, with the live link each must carry inline.
// Movie picks runs only on a home Mac (private repo), so it has no live link.
const NEW_POSTS: Record<string, string | null> = {
  "skeggs-trail-options": "https://skeggs-trail-options.vercel.app",
  "considered-ballot": "https://claude.ai/artifact/Fq2EjkmxT2crnfoA5aN6Fm",
  "movie-picks": null,
};

test("every fun project has the required fields and a unique kebab slug", () => {
  const slugs = funProjects.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length, "duplicate slug");
  for (const p of funProjects) {
    assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `bad slug ${p.slug}`);
    assert.match(p.date, /^\d{4}-\d{2}-\d{2}$/, `bad date on ${p.slug}`);
    assert.ok(!Number.isNaN(Date.parse(p.date)), `unparseable date on ${p.slug}`);
    for (const k of ["title", "excerpt", "content"] as const) {
      assert.ok(p[k].trim().length > 0, `${p.slug} has empty ${k}`);
    }
  }
});

test("the three new posts exist and link to their live tool inline", () => {
  for (const [slug, live] of Object.entries(NEW_POSTS)) {
    const p = bySlug(slug);
    if (live) assert.ok(p.content.includes(`](${live})`), `${slug} lacks a link to ${live}`);
  }
});

test("new posts don't use the Spark Grill launch box", () => {
  // The appUrl box on the post page carries Spark Grill-specific copy.
  for (const slug of Object.keys(NEW_POSTS)) {
    assert.equal(bySlug(slug).appUrl, undefined, `${slug} sets appUrl`);
  }
});

test("new posts follow the voice and privacy rules", () => {
  const banned = [
    /—/, // em dash
    /Here's the thing/i,
    /Alicia|Rigoberta/i, // household names stay out
    /\b192\.168\.|\b10\.\d+\.\d+\.\d+/, // LAN addresses
    /Belmont/i, // home city stays out
    /@/, // no email addresses
  ];
  for (const slug of Object.keys(NEW_POSTS)) {
    const p = bySlug(slug);
    for (const field of [p.title, p.excerpt, p.content]) {
      for (const re of banned) {
        assert.doesNotMatch(field, re, `${slug} matches ${re}`);
      }
    }
  }
});
