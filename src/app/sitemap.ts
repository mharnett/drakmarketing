import type { MetadataRoute } from "next";
import { tools } from "@/lib/tools-data";
import { allCaseStudies } from "@/lib/case-studies";
import { allBlogPosts } from "@/lib/blog-posts";
import { postModifiedDate } from "@/lib/blog-seo";
import { funProjects } from "@/lib/fun-projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://drakmarketing.com";

  // Tool pages: one per tools-data entry, plus tools with their own page.
  const toolSlugs = [...tools.map((t) => t.slug), "trademark-serp-watch"];
  const toolPages = toolSlugs.map((slug) => ({
    url: `${base}/tools/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const workPages = allCaseStudies.map((cs) => ({
    url: `${base}/work/${cs.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const blogPages = allBlogPosts.map((p) => ({
    url: `${base}/blog/${p.slug}`,
    lastModified: new Date(postModifiedDate(p)),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  const funProjectPages = funProjects.map((p) => ({
    url: `${base}/fun-projects/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: "yearly" as const,
    priority: 0.5,
  }));

  return [
    {
      url: base,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/tools`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...toolPages,
    {
      url: `${base}/tools/google-ads-program-audit`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/work`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...workPages,
    {
      url: `${base}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...blogPages,
    {
      url: `${base}/fun-projects`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...funProjectPages,
    {
      url: `${base}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${base}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${base}/drak-mcp`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
