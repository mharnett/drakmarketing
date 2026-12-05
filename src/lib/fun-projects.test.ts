import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { funProjects, funProjectShareImages, parseMediaBlock } from "./fun-projects.ts";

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

const publicFile = (src: string) => new URL(`../../public${src}`, import.meta.url);
const inlineImages = (content: string) =>
  [...content.matchAll(/^!\[([^\]]*)\]\(([^)]+)\)/gm)].map((m) => ({ alt: m[1], src: m[2] }));

test("every fun project has a hero image that exists, for its thumbnail", () => {
  for (const p of funProjects) {
    assert.ok(p.heroImage, `${p.slug} has no heroImage`);
    assert.ok(p.heroImage!.alt.trim(), `${p.slug} hero has no alt text`);
    assert.ok(existsSync(publicFile(p.heroImage!.src)), `${p.slug} hero file missing: ${p.heroImage!.src}`);
  }
});

test("every inline image points at a file that exists and has alt text", () => {
  for (const p of funProjects) {
    for (const img of inlineImages(p.content)) {
      assert.ok(img.alt.trim(), `${p.slug} inline image without alt: ${img.src}`);
      assert.ok(existsSync(publicFile(img.src)), `${p.slug} inline image missing: ${img.src}`);
    }
  }
});

test("movie picks shows the vote and matches screenshots", () => {
  const srcs = inlineImages(bySlug("movie-picks").content).map((i) => i.src);
  assert.ok(srcs.includes("/images/fun-projects/movie-picks-vote.jpg"));
  assert.ok(srcs.includes("/images/fun-projects/movie-picks-matches.jpg"));
});

test("share images come from the hero image", () => {
  const p = bySlug("skeggs-trail-options");
  assert.deepEqual(funProjectShareImages(p), [{ url: p.heroImage!.src, alt: p.heroImage!.alt }]);
  assert.deepEqual(funProjectShareImages({ ...p, heroImage: undefined }), []);
});

test("Considered Ballot copy matches the live page: six questions", () => {
  const p = bySlug("considered-ballot");
  for (const field of [p.excerpt, p.content]) {
    assert.doesNotMatch(field, /\bnine\b/i);
  }
  assert.match(p.excerpt, /six questions/);
});

test("parseMediaBlock reads images, videos with a derived poster, and ignores prose", () => {
  assert.deepEqual(parseMediaBlock("![A map](/images/a.jpg)\n*The map.*"), {
    kind: "image", alt: "A map", src: "/images/a.jpg", caption: "The map.",
  });
  assert.deepEqual(parseMediaBlock("![A map](/images/a.jpg)"), {
    kind: "image", alt: "A map", src: "/images/a.jpg",
  });
  assert.deepEqual(parseMediaBlock("![Voting](/videos/fun-projects/v.mp4)\n*Yes.*"), {
    kind: "video", alt: "Voting", src: "/videos/fun-projects/v.mp4", caption: "Yes.",
    poster: "/videos/fun-projects/v.jpg",
  });
  assert.equal(parseMediaBlock("Just a paragraph with ![x](y) inside."), null);
});

test("movie picks and Skeggs each embed a video whose file and poster exist", () => {
  const want: Record<string, string> = {
    "movie-picks": "/videos/fun-projects/movie-picks-match.mp4",
    "skeggs-trail-options": "/videos/fun-projects/skeggs-could-live-with-it.mp4",
  };
  for (const [slug, src] of Object.entries(want)) {
    const vids = bySlug(slug).content.split("\n\n").map(parseMediaBlock).filter((m) => m?.kind === "video");
    assert.equal(vids.length, 1, `${slug} should embed exactly one video`);
    assert.equal(vids[0]!.src, src);
    assert.ok(existsSync(publicFile(vids[0]!.src)), `missing ${vids[0]!.src}`);
    assert.ok(existsSync(publicFile(vids[0]!.poster!)), `missing poster ${vids[0]!.poster}`);
  }
});

test("Skeggs copy matches the live ballot's answers", () => {
  const c = bySlug("skeggs-trail-options").content;
  assert.doesNotMatch(c, /Thumbs up or down/);
  assert.match(c, /could live with it, couldn't, or don't know/);
});
