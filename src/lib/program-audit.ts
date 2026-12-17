// Copy for /tools/google-ads-program-audit that has to match mcp-google-ads.
// program-audit-page.test.ts checks both against the local mcp-google-ads
// checkout (README "Quick install" and the skill's SKILL.md section 2).

// Verbatim from the mcp-google-ads README, "Quick install" (3.0.0: no
// developer token, Google retired them).
export const INSTALL_CMD =
  "claude mcp add --env GOOGLE_ADS_CLIENT_ID=YOUR_CLIENT_ID --env GOOGLE_ADS_CLIENT_SECRET=YOUR_CLIENT_SECRET --env GOOGLE_ADS_REFRESH_TOKEN=YOUR_REFRESH_TOKEN --transport stdio mcp-google-ads -- npx -y mcp-google-ads";

// One entry per "### 2.N" check in the skill's SKILL.md, in the same order.
export const setupChecks: { title: string; body: string }[] = [
  {
    title: "What the bidder is trained on",
    body: "A newsletter signup marked Primary teaches it to buy cheap, unqualified clicks.",
  },
  {
    title: "Whether customer relationship management (CRM) outcomes reach the bidder",
    body: "If qualified leads never come back into Google Ads, it can't tell a buyer from a student.",
  },
  {
    title: "Whether CRM uploads are accepted",
    body: "Google rejects an upload it can't match to a click, and the conversion columns don't show what was sent. A feed can lose most of its leads without anyone noticing.",
  },
  {
    title: "Auto-applied recommendations",
    body: "These can raise budgets and add keywords without anyone deciding to.",
  },
  {
    title: "Broad match and negatives",
    body: "Broad match on a weak signal buys whatever is cheapest. Few negatives makes it worse.",
  },
  {
    title: "Search Partners and Display expansion",
    body: "B2B buyers rarely convert there.",
  },
  {
    title: "Performance Max and AI Max",
    body: "Both hand query choice to Google. Without a real conversion signal they spend fast on the cheapest one.",
  },
  {
    title: "Location targeting",
    body: "\"Presence or interest\" serves ads to people outside the market you sell to.",
  },
  {
    title: "Landing page destinations",
    body: "High-intent searches sent to the homepage, a blog post or a gated asset.",
  },
  {
    title: "Budget limits",
    body: "Too little budget for the bidder to learn, or spread over too many campaigns.",
  },
];

// The top of the Script's Logs for a made-up account, as the Script prints it
// (mcp-google-ads#166, SCRIPT_VERSION 1, run against a fake account: generic
// names, one made-up spend figure). Lines are the Script's own 90-column wrap.
export const SUMMARY_EXAMPLE = [
  "SUMMARY",
  "Fix this first: Bidding is trained on 'Page View', a light action such as a page view or",
  "    download, not a lead.",
  "    Do: set 'Page View' to Secondary so bidding stops chasing it.",
  "    If it works: reported conversions drop while real leads hold or rise; judge cost per",
  "        lead over 6+ weeks, not week to week.",
  "Also flagged:",
  "    - Google auto-applies 'campaign budget' changes, which alter targeting, bidding or",
  "        spend without review.",
  "    - 'NB Search - Core' spent 85.00 USD on Search Partners sites with no conversions.",
  "Check by hand:",
  "    - Offer: read your top search terms against the pages they land on: does each page",
  "        offer what the search asked for?",
  "    - Brand vs non-brand split, and qualified customer relationship management (CRM) leads",
  "        by campaign: read these in your search terms and your CRM.",
  "Looks fine: CRM results reaching Google, CRM upload health, Broad match and negative",
  "    keywords, Performance Max and AI Max, Location targeting, Landing pages and tracking,",
  "    Budget, Ad copy (expected click-through rate), Landing page experience.",
  "Did this help? Tell me in two clicks:",
  "    https://drakmarketing.com/tools/google-ads-program-audit/feedback?v=1",
  "",
  "DETAILS",
  "CHECK 2.1 What the bidder is trained on ...",
].join("\n");

/**
 * Undo the Script's 90-column wrap: join each continuation line (indented exactly 4 deeper
 * than the line it continues, and not a new bullet, Do or If-it-works line) back onto its
 * line, so the page can let the browser wrap to the box width. A URL the Script broke
 * before ? or & rejoins with no space.
 */
export function summaryLogicalLines(text: string): { indent: number; text: string }[] {
  const out: { indent: number; text: string }[] = [];
  let base = -1;
  for (const line of text.split("\n")) {
    const indent = /^ */.exec(line)![0].length;
    const rest = line.slice(indent);
    if (out.length && rest && base >= 0 && indent === base + 4 && !/^(- |Do: |If it works: )/.test(rest)) {
      out[out.length - 1].text += (/^[?&]\S/.test(rest) ? "" : " ") + rest;
    } else {
      out.push({ indent, text: rest });
      base = rest ? indent : -1;
    }
  }
  return out;
}

/** The Script on mcp-google-ads main, as plain text. */
export const SCRIPT_RAW_URL =
  "https://raw.githubusercontent.com/mharnett/mcp-google-ads/main/skills/google-ads-program-audit/script/program-audit.gs";

/**
 * The Script's source for the page's copy box, fetched from main and refreshed once a day.
 * Returns null when GitHub fails or sends anything that isn't the Script, so the page falls
 * back to a link instead of offering a bad copy.
 */
export async function loadScriptSource(fetchFn: typeof fetch = fetch): Promise<string | null> {
  try {
    const res = await fetchFn(SCRIPT_RAW_URL, { next: { revalidate: 86400 } } as RequestInit);
    if (!res.ok) return null;
    const text = await res.text();
    return text.startsWith("/**") && text.includes("Google Ads Program Audit") && /\bfunction main\(/.test(text)
      ? text
      : null;
  } catch {
    return null;
  }
}
