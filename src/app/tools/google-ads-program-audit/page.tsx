import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Code,
  ShieldCheck,
  Terminal,
  TriangleAlert,
} from "lucide-react";
import { INSTALL_CMD, setupChecks } from "@/lib/program-audit";

const NAME = "Google Ads Program Audit";
const SLUG = "/tools/google-ads-program-audit";
const DESCRIPTION =
  "A Claude Code skill that audits a stalled business-to-business (B2B) Google Ads program. Setup first, then the ads. It ends in one stated theory of what to change next. Read-only.";

const REPO = "https://github.com/mharnett/mcp-google-ads";
const SKILL_FOLDER =
  "https://github.com/mharnett/mcp-google-ads/tree/main/skills/google-ads-program-audit";
// TODO: repoint to main once mharnett/mcp-google-ads#163 merges.
const SCRIPT_FILE =
  "https://github.com/mharnett/mcp-google-ads/blob/feat/program-audit-script-draft/skills/google-ads-program-audit/script/program-audit-draft.gs";

export const metadata: Metadata = {
  alternates: { canonical: "/tools/google-ads-program-audit" },
  title: NAME,
  description: DESCRIPTION,
};

const assetChecks = [
  {
    title: "Offer",
    body: "Does the ask fit the query? A \"what is\" search sent to a demo request is a red flag.",
  },
  {
    title: "Message",
    body: "Copy judged by expected click-through rate on the keywords with the most impressions. Not Ad Strength.",
  },
  {
    title: "Landing page",
    body: "Does the page repeat what the ad promised, and how does it convert next to the others?",
  },
];

const faqs = [
  {
    q: "Will it change anything in my account?",
    a: "No. Every check is a read. The server starts read-only and hides every tool that writes unless you set GOOGLE_ADS_MCP_WRITE=true. Don't set it for this.",
  },
  {
    q: "What do I need to run it?",
    a: "Claude Code, and your own Google Cloud project with the Google Ads API enabled, Explorer access to it, and an OAuth client in it. A new project starts at Test access, which only works on test accounts, so apply for Explorer first. The mcp-google-ads README walks through that setup.",
  },
  {
    q: "What do I get at the end?",
    a: "A table per section (OK, Flag or Can't tell, with the evidence) and one paragraph: what's stalling the program, the numbers that show it, the one change to make next, and what should move if it works.",
  },
];

const schemaData = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: NAME,
    description: DESCRIPTION,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    author: {
      "@type": "Organization",
      name: "Drak Marketing",
      url: "https://drakmarketing.com",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Tools", item: "https://drakmarketing.com/tools" },
      { "@type": "ListItem", position: 2, name: NAME, item: `https://drakmarketing.com${SLUG}` },
    ],
  },
];

function CheckList({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ul className="space-y-3">
      {items.map((c) => (
        <li key={c.title} className="flex items-start gap-2 text-sm">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>
            <span className="font-medium">{c.title}.</span>{" "}
            <span className="text-muted-foreground">{c.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function GoogleAdsProgramAuditPage() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />
      <Link
        href="/tools"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All tools
      </Link>

      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            Claude Code skill
          </span>
          <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            Read-only
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{NAME}</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          {DESCRIPTION}
        </p>
      </div>

      {/* Who it's for */}
      <div className="mb-6 rounded-xl border border-border bg-muted/40 p-6 sm:p-7">
        <h2 className="text-lg font-semibold">Who it&apos;s for</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          B2B programs whose Google Ads stalled. Especially in the first 90 days,
          when the leads are thin and nobody is sure why.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Setup comes before copy. A bidder trained on the wrong signal caps
          every headline fix, so I check what it&apos;s learning from before I
          look at the ads.
        </p>
      </div>

      {/* Read-only, stated plainly */}
      <div className="mb-12 flex items-start gap-3 rounded-lg border border-border p-5">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div>
          <h2 className="font-semibold">
            Read-only: nothing in your account changes.
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Every check is a read through the mcp-google-ads server. It starts
            read-only, and the audit never needs write mode. Any fix it suggests
            is yours to make, or not.
          </p>
        </div>
      </div>

      {/* What it checks */}
      <div className="mb-12">
        <h2 className="mb-2 text-sm font-medium uppercase tracking-wide text-muted-foreground">
          What it checks
        </h2>
        <h3 className="mb-4 mt-6 font-semibold">1. Setup first</h3>
        <CheckList items={setupChecks} />
        <h3 className="mb-4 mt-8 font-semibold">2. Then the assets</h3>
        <CheckList items={assetChecks} />
        <h3 className="mb-2 mt-8 font-semibold">
          3. A theory of what to change next
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Not a list of everything that could be better. One paragraph: the
          cause, the numbers that show it (campaigns named), the one change to
          make next, and what should move if it works. If it doesn&apos;t, the
          next suspect.
        </p>
      </div>

      {/* Run it */}
      <div className="mb-12 rounded-xl border border-border bg-muted/40 p-6 sm:p-7">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-primary" />
          <h2 className="text-lg font-semibold">Run it on your account</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          It runs in Claude Code on top of mcp-google-ads, my open-source Model
          Context Protocol (MCP) server for Google Ads.
        </p>
        <ol className="mt-4 space-y-4 text-sm text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">1.</span> Set up your
            own Google Cloud project and enable the Google Ads API in it. That
            gives it Test access, which only works on test accounts, so apply
            for Explorer access on the Google Ads API overview page in the
            project. Review is automated and usually approves it. Then create an
            OAuth client and a refresh token. The{" "}
            <a
              href={`${REPO}#setup`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline underline-offset-2"
            >
              README setup steps
            </a>{" "}
            cover it.
          </li>
          <li>
            <span className="font-medium text-foreground">2.</span> Add the
            server to Claude Code, with your values in place of the
            placeholders:
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded-lg border border-border bg-background px-4 py-3 font-mono text-xs leading-relaxed text-foreground">
              {INSTALL_CMD}
            </pre>
            <span className="mt-2 block">
              Leave <code className="font-mono">GOOGLE_ADS_MCP_WRITE</code>{" "}
              unset. That keeps it read-only.
            </span>
          </li>
          <li>
            <span className="font-medium text-foreground">3.</span> Copy the{" "}
            <a
              href={SKILL_FOLDER}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline underline-offset-2"
            >
              google-ads-program-audit folder
            </a>{" "}
            into <code className="font-mono">~/.claude/skills/</code>.
          </li>
          <li>
            <span className="font-medium text-foreground">4.</span> Restart
            Claude Code and ask:{" "}
            <span className="italic text-foreground">
              &ldquo;Why isn&apos;t our Google Ads working?&rdquo;
            </span>
          </li>
        </ol>
      </div>

      {/* Run it as a Google Ads Script */}
      <div className="mb-12 rounded-xl border border-border bg-muted/40 p-6 sm:p-7">
        <div className="flex items-center gap-2">
          <Code className="h-4 w-4 text-primary" />
          <h2 className="text-lg font-semibold">Run it as a Google Ads Script</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          No Claude Code and no Google Cloud project. You paste one script into
          the account and read what it finds. It covers part of the setup
          checks so far, starting with what the bidder is trained on and
          auto-applied recommendations. For the full audit, use the Claude Code
          version above.
        </p>

        <div className="mt-5 flex items-start gap-3 rounded-lg border border-border bg-background p-4">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="text-sm leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">
              Before you start: Google will ask for edit access.
            </p>
            <p className="mt-1">
              When you authorize the script, Google asks to{" "}
              <span className="text-foreground">
                &ldquo;See, edit, create, and delete your Google Ads accounts
                and data&rdquo;
              </span>
              . That isn&apos;t this script asking for more. Every Google Ads
              script gets the same permission.
            </p>
            <p className="mt-2">
              Two things keep your account safe. Preview mode cannot apply
              changes. And the code only reads. You can check it yourself
              before you paste it.
            </p>
          </div>
        </div>

        <ol className="mt-5 space-y-4 text-sm text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">1.</span> Open the
            client account, not a manager account. Go to{" "}
            <span className="font-medium text-foreground">
              Tools → Bulk actions → Scripts
            </span>{" "}
            and click{" "}
            <span className="font-medium text-foreground">+ New script</span>.
          </li>
          <li>
            <span className="font-medium text-foreground">2.</span> Name it{" "}
            <span className="font-medium text-foreground">
              Program Audit (read-only)
            </span>
            . Google shows that name on the permission screen. Left blank, it
            says &ldquo;Unnamed script&rdquo;.
          </li>
          <li>
            <span className="font-medium text-foreground">3.</span> Paste in{" "}
            <a
              href={SCRIPT_FILE}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline underline-offset-2"
            >
              the script
            </a>
            , replacing what&apos;s in the editor.
          </li>
          <li>
            <span className="font-medium text-foreground">4.</span>{" "}
            Click Authorize. The editor says scripts must be authorized before they
            can make changes. This one doesn&apos;t make any, but Google asks
            every script the same way.
          </li>
          <li>
            <span className="font-medium text-foreground">5.</span> Click
            Preview, never Run.
          </li>
          <li>
            <span className="font-medium text-foreground">6.</span> Open{" "}
            <span className="font-medium text-foreground">Logs</span>. Each
            check reads OK, Flag or Can&apos;t tell, with the evidence under it.
          </li>
        </ol>
      </div>

      {/* Next step */}
      <div className="mb-12 rounded-xl border border-border p-6 sm:p-8">
        <h2 className="text-lg font-semibold">Want a second read?</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Run it, then get in touch. I&apos;ll go through the theory with you on
          a short review call and tell you if I&apos;d change the same thing.
        </p>
        <Link
          href="/contact"
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
        >
          Set up a short call with Mark
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* FAQ */}
      <div className="border-t border-border pt-10">
        <h2 className="mb-6 text-lg font-semibold">Frequently Asked Questions</h2>
        <div className="space-y-6">
          {faqs.map((f) => (
            <div key={f.q}>
              <h3 className="font-medium">{f.q}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {f.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
