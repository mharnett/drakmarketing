import type { Metadata } from "next";
import Image from "next/image";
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
import {
  INSTALL_CMD,
  SUMMARY_EXAMPLE,
  loadScriptSource,
  setupChecks,
  summaryLogicalLines,
} from "@/lib/program-audit";
import { ScriptBox } from "@/components/script-box";
import { TrackedLink } from "@/components/tracked-link";

const NAME = "Google Ads Program Audit";
const SLUG = "/tools/google-ads-program-audit";
const DESCRIPTION =
  "A read-only Google Ads Script that audits a stalled business-to-business (B2B) Google Ads program. Setup first, then the ads. Its Logs open with a plain summary of what to fix first.";

const REPO = "https://github.com/mharnett/mcp-google-ads";
const SKILL_FOLDER =
  "https://github.com/mharnett/mcp-google-ads/tree/main/skills/google-ads-program-audit";
const SCRIPT_FILE =
  "https://github.com/mharnett/mcp-google-ads/blob/main/skills/google-ads-program-audit/script/program-audit.gs";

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
    a: "No. Every check is a read. The Script runs in Preview, which cannot apply changes, and its code only reads. In the Claude Code version, the server starts read-only and hides every tool that writes unless you set GOOGLE_ADS_MCP_WRITE=true. Don't set it for this.",
  },
  {
    q: "What do I need to run it?",
    a: "For the Script: a login to the Google Ads account that can create scripts. Nothing to install. For the Claude Code version: Claude Code, and your own Google Cloud project with the Google Ads API enabled, Explorer access to it, and an OAuth client in it. A new project starts at Test access, which only works on test accounts, so apply for Explorer first. The mcp-google-ads README walks through that setup.",
  },
  {
    q: "What do I get at the end?",
    a: "From the Script: a SUMMARY at the top of the Logs. Fix this first, the one change to make, what should move if it works, what else was flagged and what to check by hand. The detail for each check sits under it. From the Claude Code version: a table per section (OK, Flag or Can't tell, with the evidence) and one paragraph: what's stalling the program, the numbers that show it, the one change to make next, and what should move if it works.",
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

export default async function GoogleAdsProgramAuditPage() {
  const scriptSource = await loadScriptSource();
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
            Google Ads Script
          </span>
          <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground">
            Read-only
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{NAME}</h1>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          {DESCRIPTION}
        </p>
        <a
          href="#run-as-script"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
        >
          Run the Script
          <ArrowRight className="h-4 w-4" />
        </a>
        <p className="mt-2 text-sm text-muted-foreground">
          Run it in your account in about 5 minutes, no install.
        </p>
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-border p-5">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <h2 className="font-semibold">
              Read-only: nothing in your account changes.
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Every check is a read. The Script runs in Preview, and the
              Claude Code version never needs write mode. Any fix it suggests
              is yours to make, or not.
            </p>
          </div>
        </div>
      </div>

      {/* Who it's for */}
      <div className="mb-12 rounded-xl border border-border bg-muted/40 p-6 sm:p-7">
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

      {/* Run it as a Google Ads Script: the primary path */}
      <div
        id="run-as-script"
        className="mb-12 scroll-mt-24 rounded-xl border border-border bg-muted/40 p-6 sm:p-7"
      >
        <div className="flex items-center gap-2">
          <Code className="h-4 w-4 text-primary" />
          <h2 className="text-lg font-semibold">Run it as a Google Ads Script</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          No Claude Code and no Google Cloud project. You paste one script into
          the account and read what it finds. It runs all 13 checks. Where a
          check needs your sales records, a page load or a human read, the Logs
          say so instead of guessing.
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

        <ol className="mt-5 space-y-8 text-sm text-muted-foreground">
          <li>
            <span className="font-medium text-foreground">1.</span>{" "}
            Open Google Ads for the account you want to check. If you see a list of
            accounts, click one to open it first. The script won&apos;t run from
            a manager account.
          </li>
          <li>
            <span className="font-medium text-foreground">2.</span> In the menu
            on the left, click{" "}
            <span className="font-medium text-foreground">
              Tools → Bulk actions → Scripts
            </span>
            .
            <Image
              src="/images/tools/program-audit/step-1-scripts-menu.jpg"
              width={338}
              height={470}
              alt="Google Ads left menu with Tools, then Bulk actions, then Scripts circled and numbered 1 to 3"
              className="mt-3 h-auto w-full max-w-[260px] rounded-lg border border-border"
            />
          </li>
          <li>
            <span className="font-medium text-foreground">3.</span> Click the
            blue <span className="font-medium text-foreground">+</span> button,
            then <span className="font-medium text-foreground">+ New script</span>.
            <Image
              src="/images/tools/program-audit/step-2-new-script.jpg"
              width={680}
              height={330}
              alt="Google Ads Scripts page with the menu open and New script circled"
              className="mt-3 h-auto w-full max-w-md rounded-lg border border-border"
            />
          </li>
          <li>
            <span className="font-medium text-foreground">4.</span> The script
            editor opens. Do these four things, numbered on the picture:
            <Image
              src="/images/tools/program-audit/step-3-editor.jpg"
              width={1136}
              height={276}
              alt="Google Ads script editor with the name field, the code box, the Authorize link and the Preview button numbered 1 to 4"
              className="mt-3 h-auto w-full rounded-lg border border-border"
            />
            <ol className="mt-3 space-y-3 pl-5">
              <li>
                <span className="font-medium text-foreground">①</span> Type the
                name{" "}
                <span className="font-medium text-foreground">
                  Program Audit (read-only)
                </span>
                . Google shows that name on the permission screen. Left blank, it
                says &ldquo;Unnamed script&rdquo;.
              </li>
              <li>
                <span className="font-medium text-foreground">②</span>{" "}
                {scriptSource ? (
                  <>
                    Delete the three lines already in the code box. Copy the
                    script with the icon in the corner of the box below, and
                    paste it in. Scroll the box to read it first.
                    <ScriptBox source={scriptSource} />
                  </>
                ) : (
                  <>
                    Delete the three lines already in the code box, and paste in{" "}
                    <TrackedLink
                      href={SCRIPT_FILE}
                      event="audit_script_link_click"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-foreground underline underline-offset-2"
                    >
                      the script
                    </TrackedLink>
                    .
                  </>
                )}
              </li>
              <li>
                <span className="font-medium text-foreground">③</span> Click
                Authorize. A Google window opens: choose your Google account,
                then click Allow. This script makes no changes, but Google asks
                the same of every script.
              </li>
              <li>
                <span className="font-medium text-foreground">④</span> Click
                Preview, never Run.
              </li>
            </ol>
          </li>
          <li>
            <span className="font-medium text-foreground">5.</span> Wait until
            it says Done next to the tabs, usually under a minute. Then click{" "}
            <span className="font-medium text-foreground">Logs</span>.
            <Image
              src="/images/tools/program-audit/step-4-logs.jpg"
              width={1136}
              height={283}
              alt="The Logs tab circled under the script editor, next to the word Done, with the log text blurred"
              className="mt-3 h-auto w-full rounded-lg border border-border"
            />
            <p className="mt-3">
              Read the SUMMARY at the top of the Logs. It names the one thing to
              fix first, the change to make, and what should move if it works.
              The detail for each check sits under it, marked OK, Flag or
              Can&apos;t tell.
            </p>
          </li>
        </ol>

        <p className="mt-5 text-sm text-muted-foreground">
          Here is what the top of the Logs looks like, from a made-up account.
          Yours will name your own campaigns and conversion actions.
        </p>
        <div className="mt-2 rounded-lg border border-border bg-background px-4 py-3 font-mono text-xs leading-relaxed text-foreground">
          {summaryLogicalLines(SUMMARY_EXAMPLE).map((l, i) =>
            l.text ? (
              <div
                key={i}
                className="break-words"
                style={{ paddingLeft: `${l.indent + 4}ch`, textIndent: "-4ch" }}
              >
                {l.text}
              </div>
            ) : (
              <div key={i} aria-hidden="true">
                &nbsp;
              </div>
            ),
          )}
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          After you run it, tell me if it helped.{" "}
          <Link
            href="/tools/google-ads-program-audit/feedback"
            className="font-medium text-foreground underline underline-offset-2"
          >
            Two clicks, no account data
          </Link>
          .
        </p>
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
          Not a list of everything that could be better. The Script gives you
          the one thing to fix first. The Claude Code version goes further:
          the cause, the numbers that show it (campaigns named), the one change
          to make next, and what should move if it works. If it doesn&apos;t,
          the next suspect.
        </p>
      </div>

      {/* Secondary call: the full audit in Claude Code */}
      <div
        id="claude-code"
        className="mb-12 scroll-mt-24 rounded-xl border border-border bg-muted/40 p-6 sm:p-7"
      >
        <h2 className="text-lg font-semibold">
          Want the full audit and a written theory?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The Claude Code version reads what the Script can&apos;t and writes
          it up as one paragraph: what&apos;s stalling the program, the numbers
          that show it, the one change to make next, and what should move if it
          works. It runs on mcp-google-ads, my open-source Model Context
          Protocol (MCP) server for Google Ads.
        </p>
        <div className="mt-5 flex items-center gap-2">
          <Terminal className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">Run it on your account in Claude Code</h3>
        </div>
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

      {/* Then the call to Mark */}
      <div className="mb-12 rounded-xl border border-border p-6 sm:p-8">
        <h2 className="text-lg font-semibold">Want a second read?</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Run it, then get in touch. I&apos;ll go through what it found with
          you on a short review call and tell you if I&apos;d change the same
          thing first.
        </p>
        <TrackedLink
          href="/contact"
          event="audit_contact_click"
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
        >
          Set up a short call with Mark
          <ArrowRight className="h-4 w-4" />
        </TrackedLink>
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
