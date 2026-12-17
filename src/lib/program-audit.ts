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

// An illustrative top of the Script's Logs, for the page. A made-up account:
// generic names, no figures. Same shape as the Script's SUMMARY, lines kept
// within the Script's 90-column wrap.
export const SUMMARY_EXAMPLE = [
  "SUMMARY",
  "Fix this first: NB Search - Core bids on Page View, so the bidder learns from",
  "visitors, not from the people who ask for a demo.",
  "    Do: make Demo Request the only Primary conversion action and set Page View to",
  "    Secondary.",
  "    If it works: Demo Request conversions should rise and cost per Demo Request",
  "    should fall, read over 6+ weeks.",
  "Also flagged:",
  "    - Search Partners is on in NB Search - Core.",
  "    - Auto-applied recommendations are on.",
  "Check by hand:",
  "    - Whether your sales records reach Google Ads. The Script can't see them.",
  "    - Whether each landing page repeats what its ad promised.",
  "Looks fine: Location targeting, Budget limits, Negatives",
  "",
  "DETAILS",
  "CHECK 2.1 What the bidder is trained on ...",
].join("\n");
