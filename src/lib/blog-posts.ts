export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  /** Date of the last substantive revision (YYYY-MM-DD). Drives dateModified and the sitemap lastmod; omit it until the post is revised. */
  updated?: string;
  author: string;
  excerpt: string;
  content: string;
}

export const blogPosts: BlogPost[] = [
  {
    slug: "dont-pause-on-one-week-below-break-even",
    title: "Don't Pause a Campaign Over One Week Below Break-Even ROAS",
    date: "2027-01-12",
    author: "Mark Harnett",
    excerpt:
      "A campaign that makes money overall can still have losing weeks. Work out break-even ROAS from your margin, then check 6+ weeks before you pause a campaign or raise its budget.",
    content: `**Short answer:** Don't pause a campaign because one week's ROAS (return on ad spend) fell below break-even. Work out your break-even from your margin, then compare it to the trailing 6+ weeks. A campaign that makes money overall can easily have a couple of losing weeks.

**Key takeaways**

- Break-even ROAS is 1 divided by your gross margin. At a 35% margin that's about 2.9x.
- A campaign averaging 3x at that margin is profitable, and it can still dip below break-even in some weeks.
- Check at least 6 weeks before you pause a campaign or raise its budget.
- High ROAS on brand or retargeting is mostly people who already knew you. It's a weak reason to add budget.
- The ROAS calculator in claude-skills now says this in its recommendations. The rule is PMG-003 in the paid-media-agent-guardrails repo.

claude-skills is Alireza Rezvani's open source collection of skills for AI coding agents, at about 32k stars on GitHub. A small change of mine to its paid ads skill just shipped in v2.14.21.

## How do you work out break-even ROAS?

Divide 1 by your gross margin. At a 35% margin, 1 / 0.35 is about 2.9, so every dollar of ad spend has to bring in about $2.90 of revenue before you make anything on it. A thinner margin pushes that number up. At 20% you need 5x just to get your money back.

That covers the cost of the ads and the product. It leaves out salaries, tools and agency fees.

## Should you pause a campaign that drops below break-even?

Not on one week. If the campaign usually runs just above break-even, normal weekly swings will take it below the line now and then. Look at the trailing 6+ weeks together. If it's under break-even over that whole stretch, then you have a real problem, and pausing or restructuring makes sense.

Here's a hypothetical. Your margin is 35%, spend is the same every week, and the last six weeks came in at 3.4, 2.6, 3.1, 3.3, 2.5 and 3.2.

- Read one week at a time, you'd have paused it twice (the 2.6 and the 2.5).
- Read together, it averages about 3x. It's making money (a bit).

If spend moves around, don't average the weekly ROAS numbers. Add up six weeks of revenue and divide by six weeks of spend.

Some things shouldn't wait six weeks. If tracking broke, the landing page is down or you're overspending, fix it today.

## When is a profitable campaign worth more budget?

When it has held up for 6+ weeks and the return isn't mostly brand or retargeting. Those campaigns reach people who already know you, and many of them would have bought anyway. A brand campaign at 9x looks like the best place for more money, but it probably can't find many more buyers.

Compare non-brand and prospecting campaigns against their own targets first. If you want to know what brand is really adding, run a holdout test.

## What changed in the claude-skills ROAS calculator?

The paid ads skill has a small script that takes your spend, revenue and margin and returns recommendations. The skill runs it on the week's numbers. Any period below break-even used to get "pause or restructure campaign immediately". It now says to confirm against the trailing 6+ weeks before you pause anything.

The other direction changed too. A clearly profitable period used to get "consider increasing budget or duplicating campaign". Now it asks whether that held for 6+ weeks, and whether it's just brand or retargeting capture.

The math in the script didn't change. It was already right.

This is the third open source marketing toolkit where I've had a fix accepted for this same one-week problem, after Corey Haines' marketing skills and buildwithclaude. That's a count of my own fixes, not a survey, but it's an easy default for an agent to pick up. I wrote about the first one in [Don't Make Ad Decisions From One Week of Data](/blog/dont-decide-from-one-week).

If you maintain a marketing tool and want a second pair of eyes on the paid media logic, happy to look.

- [The PR](https://github.com/alirezarezvani/claude-skills/pull/1216)
- [The release](https://github.com/alirezarezvani/claude-skills/releases/tag/v2.14.21)
- [The rule: PMG-003](https://github.com/mharnett/paid-media-agent-guardrails/blob/main/rules/PMG-003-dont-decide-from-one-week.md)

## FAQ

### What is a good ROAS for a 50% margin?

Break-even is 2x, because 1 divided by 0.5 is 2. Anything above that covers the ads and the product. How far above depends on your overhead. If salaries, tools and fees take another 10% of revenue, you need about 2.5x.

### Is a 3x ROAS good?

It depends on your margin. At 50% you break even at 2x, so 3x makes money. At 30% you break even at about 3.3x, so 3x loses money on every sale. Work out your own break-even before comparing yourself to a benchmark.

### Can you run ads below break-even ROAS and still make money?

Yes, if customers come back. A first order can lose money and still pay off when repeat orders cover the gap. Use the margin you actually earn over the customer's first 6 or 12 months, and check that repeat rate in your own data first.`,
  },
  {
    slug: "ad-strength-is-a-checklist",
    title: "Use Ad Strength to Write Ads, and CTR to Pick the Winner",
    date: "2026-12-29",
    author: "Mark Harnett",
    excerpt:
      "Google doesn't use Ad Strength for Ad Rank, Quality Score or auction wins. Use it as a checklist while you write responsive search ads, then judge live ads on impression-weighted CTR and conversion rate.",
    content: `**Short answer:** Ad Strength is useful while you're writing a responsive search ad (RSA). It tells you how varied your headlines are and how well they match your keywords. To pick a winner between live ads, use click-through rate (CTR) and conversion rate, weighted by impressions.

**Key takeaways**

- Google says Ad Strength isn't used to calculate Ad Rank, Quality Score or auction wins.
- It rates the assets you wrote, not how people responded to them. An "Average" ad can beat an "Excellent" one.
- A rule like "replace anything below Good" can swap out your best ad.
- Compare ads in the same ad group on CTR and conversion rate, and give the most weight to the ads and keywords with the most impressions.
- The paid media creative strategist in agency-agents now works this way. The rule is PMG-006 in the paid-media-agent-guardrails repo.

I pretty much ignore Ad Strength once an ad is live.

agency-agents, an open source collection of AI agent roles, just merged a small change of mine along those lines. msitarzewski, who runs it, checked it against Google's help page before merging.

## What does Ad Strength actually measure?

Ad Strength rates the assets in a responsive search ad, from Poor to Excellent. Google looks at how relevant they are to your keywords, how many headlines and descriptions you gave it, how different they are from each other, and whether you have enough sitelinks. It's feedback on what you wrote.

Google's help page is pretty direct about the limits. Ad Strength "isn't used to calculate Ad Rank, Quality Score, or auction wins."

That makes it a decent checklist. If it says Poor because you wrote four headlines that all say the same thing, go write some different ones.

## Why can the "Excellent" ad be the worse one?

Because the rating doesn't know how people responded. You can get to Excellent by adding more headlines with more variety and more keywords in them. Some of those headlines will be generic, and Google will show them. The rating goes up when you add them, whether or not anyone wants to click.

Here's a hypothetical. Two ads share an ad group that gets 10,000 impressions.

- Ad A is rated "Average". It takes 70% of the impressions at a 6% CTR, so 420 clicks.
- Ad B is rated "Excellent". It takes the other 30% at 4%, so 120 clicks.

If your rule is "replace anything below Good", you just dropped Ad A. If Ad B holds its 4% on all 10,000 impressions, you go from 540 clicks to 400.

I checked two B2B software accounts I manage. In 23 ad groups with differently rated ads running over the same weeks, the higher-rated ad had the better CTR in 12, which is about a coin flip. One account leaned toward the higher-rated ads and the other split evenly. It's a 12-week read using today's ratings, not a controlled test.

The same help page says advertisers who take their RSAs from Poor to Excellent see 15% more conversions on average. That's Google's internal data from one week in August 2025, and the page doesn't say the rating caused it. I'd take it as a good reason to fix a Poor ad. It doesn't tell you which of your two live ads is better.

## What should you judge RSA copy on instead?

CTR and conversion rate against the other ads in the same ad group, weighted by impressions and read over at least six weeks. Then check expected CTR on the keywords with the most impressions. It's one of the three parts of Quality Score, and it's Google's own estimate of how likely people are to click.

Two things to watch:

- Google decides which ad to show in each auction, so two ads in a group don't always see the same searches. Treat a small gap as a tie. If the decision matters, run an ad variation experiment.
- A higher CTR with a worse conversion rate usually means the ad promises something the landing page doesn't. Look at both.

I wrote more about how long to wait in [Don't Make Ad Decisions From One Week of Data](/blog/dont-decide-from-one-week).

## What changed in the agency-agents creative strategist?

The creative strategist is the agent that writes and refreshes ad copy. Its success metric for search ads is now whether a new RSA beats the current one on impression-weighted CTR and conversion rate, once both have enough impressions to compare. Ad Strength stays on as a checklist for variety while the ad is being built.

It also starts a refresh from each ad's impressions, CTR and conversion rate, so it knows which ads are working before it writes anything new.

If you maintain a marketing tool and want a second pair of eyes on the paid media logic, happy to look.

- [The PR](https://github.com/msitarzewski/agency-agents/pull/1232)
- [The rule: PMG-006](https://github.com/mharnett/paid-media-agent-guardrails/blob/main/rules/PMG-006-ad-strength-is-not-a-kpi.md)
- [Google's help page on Ad Strength](https://support.google.com/google-ads/answer/9921843)

## FAQ

### Does Ad Strength affect Quality Score or Ad Rank?

No. Google's help page says Ad Strength isn't used to calculate Ad Rank, Quality Score or auction wins. Quality Score comes from expected click-through rate, ad relevance and landing page experience, so work on those if you want a better score.

### Should I pause Google ads with Poor Ad Strength?

Not for the rating alone. Check click-through rate and conversion rate against the other ads in the same ad group first. If the Poor ad is winning, keep it and test a new ad next to it with more varied headlines.

### Is it worth getting Ad Strength to Excellent?

Fixing a Poor ad is worth it. Google reports 15% more conversions on average going from Poor to Excellent, though that isn't proof the rating caused it. Only add headlines you'd want people to see, and judge the result on conversions.`,
  },
  {
    slug: "pace-on-a-week-move-budget-on-six",
    title: "Pace on One Week of Ads Data, Move Budget on Six",
    date: "2026-12-22",
    author: "Mark Harnett",
    excerpt:
      "An AI agent that moves budget between platforms on last week's ROAS is mostly chasing noise. buildwithclaude's claude-ops marketing optimizer now uses 7 days for pacing and checks 6+ weeks of trend before it recommends a shift.",
    content: `**Short answer:** Use the last 7 days to check pacing. Use the trend over at least 6 weeks to decide where budget goes. A week of ROAS swings with nothing wrong, so an AI agent that moves money between platforms on last week's number is mostly chasing noise.

**Key takeaways**

- A 7-day pull is a good pacing read: spend against plan, and anything broken.
- It is too short to decide where the next dollar goes. One week's ROAS swing is usually reversion to the mean.
- Check the weekly trend over at least 6 weeks before an agent recommends moving budget.
- Don't filter the pull on \`status = ENABLED\`. Status is today's value, so a campaign paused mid-week drops out along with its spend.
- buildwithclaude's claude-ops marketing optimizer now works this way. The rule is PMG-003 in the paid-media-agent-guardrails repo.

buildwithclaude merged a change of mine into the marketing optimizer in their claude-ops plugin. davepoon reviewed and merged it a few days after I opened it.

The main change is about how much data you need before you move money.

## What is a 7-day pull good for?

A 7-day pull is a good pacing read. It tells you whether you're spending what you planned and whether anything is broken: overspend, tracking that stopped firing, a landing page that's down, a disapproved ad. Those are facts, not trends, so you fix them right away. One week is enough to see them.

## Why shouldn't an agent move budget on last week's ROAS?

Because one week's ROAS swings with nothing wrong. A campaign has a great week, then a normal one. That's usually just reversion to the mean. Move budget on every swing and the money follows whatever got lucky last week, then comes back the week after. You pay for the churn and learn nothing.

Here's a hypothetical. Non-brand search returns 4x one week and 2.5x the next, and Meta does the opposite. Read week by week, an agent shifts budget twice and ends up where it started. Read over six weeks, both are probably running at about 3x.

It's an easy default for an AI agent to pick up. Pull the last 7 days, compare ROAS by platform, recommend a shift. The query is simple and the answer looks decisive.

## What should the agent check instead?

The weekly trend over at least the last 6 weeks. If this week sits inside the range of those weeks, it's a normal week and the right call is to leave budget alone. If one platform has run ahead for most of those 6 weeks, that's a real difference, and it's worth moving money on.

I wrote more about how much weekly numbers normally move in [Don't Make Ad Decisions From One Week of Data](/blog/dont-decide-from-one-week).

## What changed in buildwithclaude's marketing optimizer?

buildwithclaude is a community collection of plugins, agents and skills for Claude Code. Its claude-ops plugin has a marketing optimizer agent that reads Google Ads and Meta data and recommends budget shifts. It now treats its 7-day pull as a pacing check and looks at 6+ weeks of trend before it recommends moving money.

Two smaller changes went in with it:

- The pull no longer filters on \`status = ENABLED\`. Status is today's value, so a campaign paused mid-week would drop out of the totals along with its spend.
- Blended ROAS is the top-line number only. Brand vs non-brand on Google, and prospecting vs retargeting on Meta, drive the recommendations.

Thanks to davepoon for the quick review.

If you maintain a marketing tool and want a second pair of eyes on the paid media logic, happy to look.

- [The PR](https://github.com/davepoon/buildwithclaude/pull/990)
- [The rule: PMG-003](https://github.com/mharnett/paid-media-agent-guardrails/blob/main/rules/PMG-003-dont-decide-from-one-week.md)
- [All the rules](https://github.com/mharnett/paid-media-agent-guardrails)

## FAQ

### How many weeks of data do you need before changing ad budgets?

At least 6 weeks of weekly results. One week moves a lot with nothing wrong, so compare it to the range of the trailing 6 weeks. Inside that range, leave budget alone. A week outside it, or a lead that holds for most weeks, is worth acting on.

### Should I move budget to the ad platform with the best ROAS last week?

Not on one week alone. Last week's leader is often just the one that got lucky, and it tends to fall back the week after. Check whether it has led over at least 6 weeks, and compare segmented ROAS (brand and non-brand separately) rather than one blended number.

### Why doesn't my Google Ads report total match my billing?

A common cause is a status filter on a date-ranged query. Status is the campaign's value today, so filtering on enabled campaigns drops anything paused or removed during the range, along with its spend. Remove the filter, then drop zero-impression removed rows after the query instead.`,
  },
  {
    slug: "google-ads-program-audit-script",
    title: "Codifying My Google Demand Gen Best Practices for Everyone to Use",
    date: "2026-12-17",
    author: "Mark Harnett",
    excerpt:
      "I turned the 13 checks I run first on a stalled B2B Google Ads program into a free, read-only Google Ads Script. Paste it in, click Preview, and the Logs tell you what to fix first.",
    content: `**Short answer:** I turned the 13 checks I run first on a stalled business-to-business (B2B) Google Ads program into a free, read-only Google Ads Script. You paste it into the account, click Preview and read the Logs. About 5 minutes. The top of the Logs says the one thing to fix first, in plain English.

**Key takeaways**

- When a B2B Google Ads program stalls, check the setup before the ads.
- The Script runs 13 checks: 10 on setup, 3 on the ads.
- It only reads, runs in Preview and sends nothing out of the account.
- In one B2B software account I manage, a lead form action the bidder optimized to had zero conversions in 90 days.
- The Logs open with a SUMMARY: what to fix first, the change to make and what should move if it works.

## Why check the setup before the ads?

Because the bidder learns from whatever you tell it counts as a conversion. If that's a page view, or a form fill nobody ever qualifies, Smart Bidding gets very good at buying page views and junk leads. New ad copy won't fix that. A lot of the stalled programs I open have at least one problem like this.

The usual suspects:

- The bidder is optimizing to page views or other micro-conversions.
- Your customer relationship management (CRM) system never tells Google which leads turned out to be real.
- A conversion action you bid on has recorded zero conversions in 90 days.
- Auto-applied recommendations are quietly rewriting your campaigns.

Only once those look fine do I look at the ads.

## What does the Script check?

Ten setup checks, then three on the ads. Setup covers what the bidder is trained on, whether CRM outcomes reach it, CRM upload errors, auto-applied recommendations, broad match and negatives, Search Partners and Display expansion, Performance Max and AI Max, location targeting, landing page destinations and budget limits.

The three ad checks are the offer, the message and the landing page.

I judge the message by expected click-through rate on the keywords with the most impressions. Ad Strength measures asset variety, so I ignore it.

Some checks need things the account can't show, like your sales records or a person reading the landing page. Those say Can't tell, and what to check by hand. The Script doesn't guess.

## What did it find in a real account?

In one B2B software account I manage, a lead form conversion action the bidder was set to optimize to had recorded zero conversions in 90 days. The first version of the Script missed it. I caught it checking a Preview run against the account by hand, then added the check. One account, one run, not a benchmark.

A bid-on action that never fires is either broken tracking or a form nobody uses.

Either way the bidder can't learn anything from it.

## Is it safe to run a Google Ads Script on my account?

Yes, if you read it first and only click Preview. Preview can't apply changes to the account. The code only reads: every call is a search query, plus the account name. It writes to the Logs panel and nowhere else. No spreadsheet, no email, nothing sent to me.

Google's permission screen will still ask to "See, edit, create, and delete your Google Ads accounts and data". Every Google Ads script gets that same permission. Google doesn't offer a read-only one.

It's a bit unnerving the first time.

So the Script asks you to name it Program Audit (read-only) before you authorize, and the permission screen says what it is.

The code is on GitHub if you'd rather read it before pasting: [program-audit.gs](https://github.com/mharnett/mcp-google-ads/blob/main/skills/google-ads-program-audit/script/program-audit.gs).

## How do I run it?

Open the account you want to check, not a manager account. Go to Tools, Bulk actions, Scripts and click the plus button, then New script. Name it, paste the Script, click Authorize, then click Preview, never Run. When it says Done, open the Logs tab and read the SUMMARY at the top.

![The Google Ads script editor with the name field, the code box, the Authorize link and the Preview button numbered 1 to 4](/images/tools/program-audit/step-3-editor.jpg)

The [tool page](/tools/google-ads-program-audit) has a screenshot for every step and a copy button for the Script.

## What do the Logs tell me?

A SUMMARY first, in plain English: the one thing to fix first, the change to make, and what should move if it works. Then what else was flagged, what to check by hand and what looks fine. The detail for each check sits underneath, marked OK, Flag or Can't tell.

If you want more, with a table per section and a written theory of why the program stalled, the same checks run in Claude Code through my open source Google Ads MCP server. The tool page has the install.

I'm looking for a few B2B lead gen accounts to run it before I push it harder.

The end of the Logs has a two-click feedback link. It asks whether the summary helped and which checks looked wrong. No account data.

If something breaks, tell me.

## FAQ

### Is there a free Google Ads audit tool?

Yes. My Google Ads Program Audit is a free, read-only Google Ads Script. You paste it into the account, click Preview and read the Logs. It runs 13 checks on setup and ads, and the Logs open with the one thing to fix first.

### Why is my B2B Google Ads campaign not generating leads?

Usually it's the setup, before the ads. The bidder may be optimizing to page views, a form nobody qualifies or an action that never fires. Your sales records may never reach Google, so it can't tell real leads from junk. Check what bidding is trained on first.

### Why are my Google Ads conversions not turning into real leads?

Because Google optimizes to whatever you count as a conversion. If that's a page view, a download or every form fill, Smart Bidding finds more of those, junk included. Import qualified leads from your sales system so the bidder learns which clicks become pipeline.

### Can a Google Ads Script change my account in Preview mode?

No. Preview runs the script's code but never applies changes to campaigns, ads, keywords or bids. This Script also only reads, so there is nothing for Preview to block. Scheduling a script or clicking Run are the only ways it makes live changes.

### Is it safe to authorize a Google Ads script?

Yes, if you read the code first and only run it in Preview. Google's permission screen asks for full edit access for every script, because Scripts have no read-only scope. Preview cannot apply changes, so a script that only reads, run in Preview, changes nothing.`,
  },
  {
    slug: "amazon-innovators-dilemma-shopping-agents",
    title: "How Will Amazon Navigate the Innovator's Dilemma?",
    date: "2026-11-30",
    author: "Mark Harnett",
    excerpt:
      "My shopping agent paid $10 shipping on $10 of batteries and never offered Amazon, because Amazon blocks it. With $19.6B a quarter in ads at stake, Amazon is making the textbook incumbent move.",
    content: `**Short answer:** Amazon earns about $20B a quarter selling sponsored listings to sellers who want shoppers' attention. AI shopping agents never look at those listings. So Amazon blocks outside agents and builds its own inside the ad business, the textbook incumbent move from Clayton Christensen's *The Innovator's Dilemma*. I doubt it can protect both the shopper and the ad line.

**Key takeaways**

- Meta's Muse agent never offered me Amazon, because Amazon blocks it.
- The agent paid $10 shipping on $10 of batteries and didn't mention it. Agents are still worse than a careful person.
- Amazon's ad business did $19.6B in Q3 2026, and agents skip sponsored listings.
- Amazon is blocking outside agents and building its own, Alexa for Shopping.
- Christensen's advice was to let the new thing compete with the old business. Amazon is doing the opposite.

## What happened when I let an AI agent do my shopping?

I used Meta's Muse, an AI agent that shops on your behalf, for a few errands last week. It bought the right things: light switches from Home Depot, mountain bike pads from a few small shops and some batteries. But it paid $10 shipping on $10 of batteries, and it never once offered Amazon.

Getting the right stuff was pretty impressive.

The shipping wasn't. A person would probably have noticed a 100% shipping charge and bought the batteries somewhere else.

And Amazon only came up when I specifically asked for it.

## Why didn't the agent offer Amazon?

Because Amazon blocks it. Amazon confirmed to CBS News that it has blocked Muse from shopping on Amazon.com. It is also suing Perplexity over its Comet browser agent, and since March 2026 its seller agreement requires every AI agent to identify itself and stop when Amazon asks.

The Perplexity case got a preliminary injunction in March. An appeals court paused it a week later, so it's still in court.

Meanwhile Walmart, Best Buy, Wayfair, Gap and Sephora signed up as Muse partners.

So the agent was just shopping the part of the internet that lets it in.

## Why would Amazon turn away shoppers?

Because the agent isn't the customer Amazon's ad business serves. Amazon's advertising revenue was $19.6B in Q3 2026, up about 11% year over year, and most of it is sellers paying for sponsored listings. Those listings only work when a person is looking at the page. An agent never sees them.

An agent doesn't scroll. It reads the catalog, compares price and shipping (or in my case, forgets shipping) and buys.

A seller paying for placement gets nothing from an agent that ignores placement.

So every purchase that moves from a person browsing Amazon to an agent shopping for them is one the ad business can't touch.

## What does the Innovator's Dilemma have to do with it?

Clayton Christensen's 1997 book *The Innovator's Dilemma* argues that big companies lose to new technology because they protect their best customers and best margins. The new thing starts out worse on what those customers care about, so ignoring it looks like good management. Shopping agents fit that pattern pretty well.

Today they're worse. Mine paid 100% shipping on the batteries. A Tom's Guide tester got Muse to work on 3 of 7 shopping prompts.

But they're better at one thing Amazon can't copy without hurting itself. They don't care whose listing is sponsored.

And the customers Amazon most needs to keep happy in this story are the sellers buying $19.6B a quarter in ads.

## Is Amazon making the classic mistake?

Probably, though it isn't ignoring agents. Amazon renamed its Rufus assistant to Alexa for Shopping in May 2026 and gave it a Buy for Me feature that buys from other retailers' sites. Amazon says that now covers over 500,000 products. It just wants the agent to be Amazon's, starting from Amazon's search page.

That's a smart move. It's also exactly the move Christensen said incumbents make: build the new thing inside the old business, where it isn't allowed to hurt the old business.

His advice was the opposite. Put the new thing somewhere it's allowed to eat your lunch.

An Amazon agent that sends you to the best price with the cheapest shipping, sponsored or not, would be great for shoppers. I doubt it's great for the ad line.

## What should we watch for next?

Watch whether the courts let platforms keep agents out, and whether shoppers start skipping Amazon because their agent does. If the Perplexity case ends with a rule that platforms can block agents, Amazon's wall holds for a while. If shoppers stop thinking of Amazon first, the wall stops mattering.

The second one is what would worry me if I ran the ad business.

Amazon could also start selling something to agents instead of to eyeballs. Clean data and prices an agent can trust. That's a different business than sponsored listings.

For now my agent shops at Home Depot and a few bike shops I'd never heard of.

- [Amazon Q3 2026 results](https://aboutamazon.com/news/company-news/amazon-earnings-q3-2026-report)
- [Amazon blocks Muse (CBS News)](https://www.cbsnews.com/news/meta-ai-agent-muse-shopping/)
- [Amazon v. Perplexity injunction (Bloomberg)](https://www.bloomberg.com/news/articles/2026-03-10/amazon-wins-court-order-blocking-perplexity-s-ai-shopping-bots)
- [Amazon's agent policy for sellers (PPC Land)](https://ppc.land/amazons-new-ai-agent-rules-shake-up-sellers-before-march-4-deadline/)
- [Alexa for Shopping and Buy for Me (Digital Commerce 360)](https://www.digitalcommerce360.com/2026/05/13/amazon-launches-ai-agent-alexa-for-shopping/)

## FAQ

### Does Amazon block AI shopping agents?

Yes, many of them. Amazon confirmed it blocks Meta's Muse agent, it is suing Perplexity over its Comet agent, and since March 2026 its seller agreement requires AI agents to identify themselves. Amazon's own agent, Alexa for Shopping, is the one it allows.

### How big is Amazon's advertising business?

Amazon's advertising revenue was $19.6B in Q3 2026, about 10% of its net sales and up about 11% year over year. Most of it comes from sellers paying for sponsored placement on Amazon's own pages, which only pays off when a person sees it.

### What is the Innovator's Dilemma?

It is Clayton Christensen's 1997 argument that established companies lose to disruptive technology because they rationally protect their most profitable customers and products. The new technology starts out worse and gets ignored, then improves until the incumbent can't catch up.`,
  },
  {
    slug: "split-brand-search-in-mmm",
    title: "Putting My Paid Search Mistakes Into Other People's Tools",
    date: "2026-11-16",
    author: "Mark Harnett",
    excerpt:
      "I've spent years encoding paid media rules into my own tools. Now I'm putting them into the open source tools other marketers use. The latest: PyMC-Marketing's docs now split brand from non-brand search.",
    content: `**Short answer:** Brand search spend mostly doesn't cause the sales it gets credit for. In one account I manage, cutting brand spend about 40% twice left brand leads flat. So in a marketing mix model (MMM), brand and non-brand search should be separate channels. I fixed this in the docs for PyMC-Marketing, a widely used open source MMM library.

**Key takeaways**

- Brand search and non-brand search behave differently, so an MMM should model them as separate channels.
- Brand search spend mostly doesn't cause the sales it is credited with. It is closer to an outcome than an input.
- In one account I manage, cutting brand spend about 40% twice left brand leads flat.
- One blended "search" channel makes search look better and TV, social and display look worse.
- The PyMC-Marketing example notebook and loader docs now split the two. The rule is PMG-016 in the paid-media-agent-guardrails repo.

I've run paid search for a long time. Most of what I know is rules I learned by getting it wrong first. Don't blend brand and non-brand. Don't make a call off one week of data. Don't filter history on today's status.

I've built a lot of tools to hold those rules, mostly so I stop relearning them.

Lately I've found a better outlet. A lot of marketers now do their work through open source tools and AI agents, and those tools make the same mistakes I used to. So I've started fixing them at the source. This week it was PyMC-Marketing.

## What is a marketing mix model?

A marketing mix model (MMM) takes your history of spend and sales and estimates how much each channel actually drove: TV, search, social and display, all at once. Teams use the result to decide where next year's budget should go, and most models include an optimizer that proposes the split.

PyMC-Marketing is one of the main open source Python libraries for building one, maintained by PyMC Labs. A lot of teams start from its example notebooks, so whatever the examples do tends to end up in real models.

## What is wrong with one search channel?

Putting brand and non-brand Google Ads campaigns into one search channel mixes two different things. Non-brand spend is a media input you control. Brand spend rises when other media make more people search your name, so it behaves like an outcome. Blended together, the model credits search for demand that TV and other media created.

I've watched this happen in one account. Brand search spend was cut about 40% twice, once last winter and once this fall. Brand leads in the CRM stayed flat both times: 168 to 166 a month, then 4.3 to 4.4 a day. It is a before-and-after read, not a controlled test, but spend and leads did not move together. Blend brand into your "search" line and it takes credit for sales other media drove.

The notebook that loads ad platform data groups spend by platform. So every Google Ads campaign lands in one channel, brand and non-brand search together.

That's the natural way to do it. It's also how most hand-built models I see are set up. One line called "search".

Brand and non-brand are pretty different things, though.

Non-brand search is search on generic terms, like "expense software". It buys demand you wouldn't otherwise reach. Spend goes up when you raise bids or budget. That's a media input.

Brand search is search on your own company or product name. It mostly catches people who were already looking for you. Spend goes up when more people search your name, usually because of something else you ran. That's closer to an outcome than an input.

## What does the model do with it?

The model sees search spend and sales rising in the same weeks and gives search the credit, which shrinks TV's estimated effect. The optimizer then moves budget out of TV and into search, mostly buying brand clicks you were going to get anyway. The mistake looks scientific because a model produced it.

Say a TV flight lifts brand searches 40%. Brand search spend rises with it, because there are more searches to show up on.

I learned this one in ad accounts, years before I touched a model. Blended brand and non-brand ROAS makes search look great in a report. A model makes the same mistake look more scientific.

## How do you fix it?

Split brand from non-brand before the data goes into the model. Tag every Google Ads campaign as one or the other, usually with a rule on campaign names, and give the model two channels where it had one. The step is small, and it changes how credit is divided across every other channel.

The notebook now has that step, and the loader's docs say brand and non-brand usually belong in separate channels. Juan Orduz, one of the PyMC-Marketing maintainers, invited the PR and merged it the next day. Thanks Juan.

I'd probably go one step further and leave brand search out of the media inputs altogether. At minimum it shouldn't share a column with non-brand.

## Why am I putting these rules into open source tools?

I'm putting paid media rules into open source marketing tools because a mistake fixed in one popular tool stops being copied by everyone who uses it. So far that is 7 fixes merged into 6 tools, including Google's official Google Ads MCP and Corey Haines' marketing skills.

None of them are clever. Each one is a rule I learned the hard way, written into a tool other marketers rely on. A rule in my own tools helps my clients. The same rule in PyMC-Marketing helps everyone who copies that notebook.

I keep the rules written up in one place, the paid-media-agent-guardrails repo, each with a pattern you can search your own code for. This one is rule PMG-016. I have a long list left.

If you maintain a marketing tool and want a second pair of eyes on the paid media logic, happy to look.

- [The PR](https://github.com/pymc-labs/pymc-marketing/pull/3338)
- [The rule: PMG-016](https://github.com/mharnett/paid-media-agent-guardrails/blob/main/rules/PMG-016-split-brand-search-in-mmm.md)
- [All the rules](https://github.com/mharnett/paid-media-agent-guardrails)

## FAQ

### Should I separate brand and non-brand search in my marketing mix model?

Yes. Non-brand search is a media input you control with bids and budget. Brand search mostly follows demand that other media created, so it behaves like an outcome. Give the model two channels, or leave brand out of the media inputs, so it stops taking credit it did not earn.

### Does brand search spend drive sales?

Mostly not. In one B2B software account I manage, cutting brand spend about 40% twice left brand leads flat: 168 to 166 a month, then 4.3 to 4.4 a day. It is a before-and-after read, not a controlled test, but spend and leads did not move together.

### How do I tell brand from non-brand campaigns in my data?

Start with campaign names. Any campaign built around your company or product name is brand, and everything else is non-brand. Check search terms too, because some non-brand campaigns still catch searches for your name. Tag the campaigns before the data goes into the model.`,
  },
  {
    slug: "status-filters-hide-spend",
    title: "Your Ads Report Is Missing Spend From Campaigns You Paused",
    date: "2026-11-12",
    author: "Mark Harnett",
    excerpt:
      "Filtering performance data on status = ENABLED quietly drops anything paused or removed since, along with the spend it had during the range. Google just added a warning about it to their official Google Ads MCP.",
    content: `Google merged a fix of mine into their official Google Ads MCP this week, the same day I opened it. adloop fixed the same bug in their tool the week before.

It's a small change. It's also a mistake I find in almost every ads tool and a lot of hand-written reports.

## The problem

When you pull performance for a date range, it's natural to add a status filter. Show me enabled campaigns. Or at least leave out removed ones.

Status is today's value, though. Not the value during the range.

Say a campaign spent 4,000 in the first half of the month and was removed mid-month. A month-to-date report filtered on "not removed" leaves out that 4,000 and every conversion it drove. CPA looks better than it was. The total doesn't match billing. And nothing errors, so nobody notices.

![Switching the campaign status filter from Enabled to All adds 4,000 of October spend from paused and removed campaigns](/images/blog/status-filter.mp4)

## Why agents make it worse

An agent writing queries copies what it has seen. A lot of example queries filter on status, so a lot of agent-written performance queries do too. Then it explains the low number with total confidence.

The official Google Ads MCP gives agents a page of hints before they write a query: date formats, limits, customer IDs. It now has one more: don't filter historical metrics on status. If you want removed campaigns with no activity out of the way, drop the zero-impression rows after the query.

## The other fix

adloop is an open-source Google Ads tool for AI agents. Their maintainer asked me to go further than I'd proposed and fix it in every report, including Performance Max, with tests for a removed campaign that still had spend. That was the right call.

## Check your own reports

If your numbers don't match billing, look for a status filter on a date-ranged query first. It's the most common reason I see.

- [Google's PR](https://github.com/googleads/google-ads-mcp/pull/146)
- [adloop's PR](https://github.com/kLOsk/adloop/pull/128)
- [The rule: PMG-004](https://github.com/mharnett/paid-media-agent-guardrails/blob/main/rules/PMG-004-dont-filter-history-on-status.md)

## FAQ

### Why doesn't my Google Ads report match my billing?

Often because the report filters on campaign status. Status is today's value, so a campaign removed mid-month drops out of the report along with the spend and conversions it had during the range. Remove the status filter, then drop zero-impression rows instead.

### Does pausing a Google Ads campaign remove its spend from reports?

Not from Google's records, but often from your report. Paused and removed campaigns keep their history. A report or query that filters on enabled campaigns leaves that spend out, so CPA looks better than it was and the total won't match billing.

### Why does my AI agent report lower Google Ads spend than the account shows?

It probably filtered the query on campaign status, because so many example queries do. That drops campaigns paused or removed since, with their spend. Tell the agent not to filter historical metrics on status, and to drop zero-impression rows after the query instead.`,
  },
  {
    slug: "dont-decide-from-one-week",
    title: "Don't Make Ad Decisions From One Week of Data",
    date: "2026-11-10",
    author: "Mark Harnett",
    excerpt:
      "CPA moves 20-30% week to week on most accounts with nothing wrong. If your agent (or your analyst) compares this week to last week, it's mostly reacting to noise.",
    content: `**Short answer:** Don't judge an ad change against last week. Compare it to the trailing 6-8 weeks. On most accounts CPA and conversions move 20-30% week to week with nothing wrong, so a week-over-week comparison is mostly reacting to noise.

## How much does CPA normally vary week to week?

On most accounts I see, CPA and conversions move 20-30% from one week to the next with nothing wrong. Auctions shift. Conversions show up late. Compare one week to the one before and you get a new "fix this" every Monday. The next Monday the number swings back and you reverse yourself.

It's the mistake I see most often, from agents and from people.

## What should you compare instead?

Compare this week to the range of the trailing 6-8 weeks. If it's inside that range, it's a normal week and the right call is to leave it alone. If it's outside, then it's worth digging in.

Say CPA ran between 80 and 115 over the last 8 weeks. This week it's 105, up 25% on last week's 84. Week over week that looks like an alarm. Against the 8-week range it's a normal week.

![Same week, two verdicts: CPA up 25% on last week, but inside the 8-week range](/images/blog/one-week-cpa.svg)

The chart is a hypothetical account's weekly CPA over 10 weeks. The 8 weeks before this one ran from 80 to 115. Last week was 84 and this week is 105, up 25%. That's inside the range, so hold.

## When should you act on one week?

When the problem is a fact, not a trend. These you fix right away, no baseline needed:

- Overspend
- Broken tracking
- A landing page that's down
- A disapproved ad

## Why do AI agents make this worse?

A person who over-reacts to one bad week does it once a week. An agent on a schedule does it on every run and every account. And it writes a confident explanation each time. The baseline has to be in the instructions, because the agent won't add it on its own.

## What did I change in the marketing skills repo?

I got a PR merged into Corey Haines' marketing skills repo this week. It's one of the most used collections of marketing skills for AI agents, around 60k stars on GitHub, and Corey merges outside fixes fast. That's a big part of why it's good.

The ads skill has a weekly "operating check". It tells the agent to hold steady if a change is inside normal variance. That's the right instinct. It just didn't say what normal variance was, so an agent falls back to the easy comparison: this week vs last week.

The PR adds the 6-8 week baseline to the skill, plus a test case for a bad week that's actually inside the normal range.

I keep these rules written up in one place, with the pattern to search for and the fix that's been merged:

- [The PR](https://github.com/coreyhaines31/marketingskills/pull/945)
- [The rule: PMG-003](https://github.com/mharnett/paid-media-agent-guardrails/blob/main/rules/PMG-003-dont-decide-from-one-week.md)

If you're letting an agent make budget or bid calls, it's worth checking which comparison it's using. Happy to take a look if you want a second set of eyes.

## FAQ

### Is a 25% jump in CPA from last week a problem?

Probably not on its own. On most accounts CPA moves 20-30% from one week to the next with nothing wrong. Auctions shift and conversions show up late. If this week is still inside the range of the last 8 weeks, it's a normal week.

### When should I react to one bad week of ad data?

When the problem is a fact rather than a trend. Overspend, broken tracking, a landing page that's down or a disapproved ad: fix those right away, no baseline needed. Anything else gets checked against the range of the trailing 6-8 weeks first.

### How do I stop an AI agent from overreacting to weekly ad data?

Put the baseline in its instructions. Tell it to compare against the range of the trailing 6-8 weeks and to hold steady inside that range. It won't add that on its own, and an agent on a schedule repeats the mistake on every run and every account.`,
  },
  {
    slug: "unleashing-potential-ad-reels",
    title:
      "Unleashing the Potential of Ad Reels in Digital Marketing: Captivating, Digestible, and Relatable",
    date: "2023-06-14",
    author: "Felipe Fuentes",
    excerpt:
      "Ad reels have emerged as a game-changer, surpassing traditional feed post ads. With a focus on entertainment, digestibility, and relatability, ad reels captivate audiences in remarkable ways.",
    content: `In the dynamic realm of digital marketing, staying ahead demands embracing innovative formats. Ad reels have emerged as a game-changer, surpassing traditional feed post ads. With a focus on entertainment, digestibility, and relatability, ad reels captivate audiences in remarkable ways.

## Entertaining for the first 2 seconds

Ad reels serve as a captivating form of entertainment, aimed at surprising and delighting viewers. By incorporating dynamic effects, unique perspectives, and unexpected twists, ad reels provoke emotional responses. The key lies in creating an experience that captures attention from the very first frame.

These reels leave lasting impressions, increasing brand recall and engagement. By seamlessly blending visual storytelling with compelling audio, ad reels transport viewers into a world that evokes curiosity and excitement. Whether it's a product demonstration that takes an unexpected turn or a narrative that unfolds in an intriguing way, the entertainment factor piques interest and compels viewers to watch till the end.

## Digestible — Easy to Understand and Absorb

Ad reels excel in conveying information swiftly, clearly, and in a digestible format. Hooks, strategically placed at the beginning, serve as attention-grabbing moments that instantly captivate viewers. These can be intriguing visuals, unexpected actions, or compelling statements that create curiosity.

Visuals take precedence over verbose descriptions. Stunning imagery, vibrant colors, or eye-catching animations create a visually captivating presentation. Text overlays reinforce ideas and allow viewers to absorb information effortlessly — concise, impactful text that conveys key messages in a visually appealing way.

## Relatable — Connecting on a Human Level

Ad reels that strike a chord with viewers on a relatable level forge stronger connections. Embracing a "lo-fi" aesthetic, human craft, familiar situations, and recognizable trends helps create an immediate sense of connection. By tapping into shared experiences and emotions, ad reels become relatable, engendering trust and empathy.

Whether it's depicting relatable everyday scenarios or leveraging trending topics, ad reels align with viewers' interests and passions. The relatability factor cultivates a sense of community, elevating brand loyalty and advocacy among target audiences.

## The Takeaway

Ad reels have unleashed a new era of digital marketing. Through their captivating nature, digestible format, and relatable themes, they leave a lasting impact. By embracing entertainment, digestibility, and relatability, brands can harness their full potential to drive engagement and conversions.`,
  },
  {
    slug: "dont-blindly-follow-google-recommendations",
    title: "Why Marketers Shouldn't Blindly Follow Google's Recommendations",
    date: "2023-01-26",
    author: "Mark Harnett",
    excerpt:
      "Google's automated recommendations are intended to help optimize your account. However, not all of Google's recommendations serve your interests.",
    content: `Google's automated recommendations for Google Ads accounts are intended to help optimize your account and increase your ROI. However, not all of Google's recommendations serve your interests. The fundamental principle: **Google is trying to make you more efficient so that you spend more money on their platform.** Marketers must prioritize their own interests through monitoring and skepticism.

## Upgrade Keywords to Broad Match — Use Caution

Broad match enables search term variations but risks conflating different user intents. Example: "firewall" — a teenager circumventing firewalls and an enterprise executive purchasing million-dollar solutions could trigger identical ads despite vastly different needs. Exact match targeting proves more effective for disambiguating contexts.

## Raise Your Budget — Sometimes

While increasing budgets can seem logical, alternatives exist like lowering cost-per-customer. Financial position and strategic goals should guide budget decisions, not Google's recommendations alone.

## Expand via Google Search Partners — Never

Non-Google websites can run Google Search ads as partners. Personal experience: lost $50,000 to worthless traffic from spammers using robots to click ads and submit forms. Avoid this feature entirely pending improvements.

## Display Expansion — Use Cautiously

Display ads reach browsing audiences rather than active searchers, converting less effectively. Similar bot-driven fraud plagues display networks. Recommend separate campaigns for tracking display traffic quality independently.

## Performance Max Campaigns — Maybe

This automation-heavy feature works well with proper instrumentation but risks optimizing for wrong metrics if poorly configured. Powerful but requires careful controls.`,
  },
  {
    slug: "6-tips-improving-facebook-ad-performance",
    title: "6 Tips for Improving Facebook Ad Performance Now",
    date: "2020-09-23",
    author: "Mark Harnett",
    excerpt:
      "Despite Facebook's PR challenges, the platform remains highly effective for advertising. Here are 6 concrete tips to improve your results.",
    content: `Despite Facebook's PR challenges and boycotts, the platform remains highly effective for advertising. Ad rates dropped 15-25% in March 2020 during the pandemic but recovered by April.

## 1. Watch for Facebook v. Instagram Performance Differences

One client's beverage product showed dramatically different results across platforms. While CPM rates were similar at approximately $2, Facebook ads generated triple the clicks compared to Instagram. Facebook favors click-through actions, while Instagram emphasizes scrolling and image discovery. Facebook excels at driving conversions when you need immediate actions.

## 2. Set the Right Objective

Facebook's machine-learning algorithms optimize for whatever metric you specify. Selecting the wrong goal creates counterproductive results. If your objective is selling products online, make sure you've got the Facebook conversion pixel set up. Targeting clickers instead of purchasers wastes budget on non-converting traffic.

## 3. Mobile, Mobile, Mobile

Approximately 80% of Facebook traffic is mobile. Poor mobile experiences waste significant ad spend. Invest in apps over websites when possible — one client's app eventually outperformed their website by 2-3x in lifetime customer value through better retention and engagement.

## 4. Mind Your Aspect Ratios

Different image sizes perform differently across platforms. Square images work on both, but testing with 4:5 aspect ratio vertical images typically performs better on Facebook. This vertical format takes up most of the screen on many different types of phones. Auto-cropping by the platform can damage ads with important text in margins.

## 5. Copy Post Engagement

User engagement — comments, likes, shares — significantly impacts ad performance and cost. Critical lesson: when replicating successful ads, select "copy engagement" to retain historical credibility. Failing to copy engagement from a successful ad loses its performance advantage.

## 6. Go Straight for the Sale

Pre-launch "coming soon" campaigns collecting emails before product availability are inefficient. Early leads forget about products before launch, and email-to-purchase conversion funnels are poor. You're better off spending the money when you launch and can actually sell the product.`,
  },
  {
    slug: "how-to-launch-grow-digital-marketing",
    title: "How to Launch and Grow Your Digital Marketing Program",
    date: "2020-06-24",
    author: "Mark Harnett",
    excerpt:
      "A comprehensive guide to establishing and scaling a digital marketing initiative to approximately $1 million monthly ad spend.",
    content: `A comprehensive guide outlining strategies for establishing and scaling a digital marketing initiative to approximately $1 million monthly ad spend.

## Start with the Duopoly

Begin with Google and Facebook/Instagram due to their huge amount of ad inventory and traffic, plus flexible, real-time campaign management capabilities.

## Clarity on Goals and Ad Types

Different ad formats serve distinct funnel purposes. Display ads or YouTube ads are not going to get you there for direct conversions, though they build awareness and audiences for retargeting.

## Realistic Budgeting

Target 100-200 conversions initially. Using benchmark data, a $10,000 budget might realistically yield 20 sales with a $500 customer acquisition cost — potentially acceptable if lifetime value substantially exceeds this figure.

## Measuring and Optimization

Campaigns require six weeks minimum before major adjustments. Test keywords, creatives, and messaging, then double spend on winners while reducing underperformers.

## Beyond the Duopoly

Once Google and Facebook capacity is exhausted, expand into podcasts, apps, and programmatic buying. Test at least one new channel every month.

## Team Building

Scaling requires specialists: dedicated data analysts, paid search and social experts, creative resources, and a strategic consultant overseeing execution and expansion planning.

*This is Part 2 of the series — Part 1 is "8 Things You Need to Win at Digital Marketing."*`,
  },
  {
    slug: "8-things-you-need-win-digital-marketing",
    title: "8 Things You Need to Win at Digital Marketing",
    date: "2020-05-27",
    author: "Mark Harnett",
    excerpt:
      "Whether you're a startup or a mature company that has relied on PR and events, digital has to be part of your marketing mix. Here's what you need.",
    content: `Now is a great time to launch a digital marketing program. Whether you're a startup, or a mature company that has previously relied on PR and in-person events to generate sales, it should be very clear that digital has to be part of your marketing mix.

## 1. Digital Marketing Mindset

Adopt a growth marketing mindset focused on continuous testing, measurement, and learning. Data-driven decision-making replaces subjective creative debates.

## 2. Known Unit Economics

Digital marketing's advantage includes calculating ROAS precisely. Many companies struggle because they lack clear unit economics understanding. Know whether acquiring a customer at $20, $40, or another price point is profitable.

## 3. Marketing-Owned Website with CMS

You need a marketing-controlled website connected to a CMS and Google Analytics. If engineering owns your site or it's a legacy system requiring developer updates, scaling becomes difficult.

## 4. Dominion Over SEO

SEO strategy must align with paid media efforts. Understanding messaging, target audiences, and keyword optimization across both organic and paid channels creates synergy.

## 5. Data Analyst

Don't spend on paid media without measurement capability. Data analysts are central to growth marketing success and program credibility.

## 6. Hands-On Strategist

For $1 million in media spend, hiring a full-time experienced strategist makes sense. For smaller budgets, a part-time consultant providing strategy and execution guidance is more efficient.

## 7. Design Resource

You likely don't need a dedicated designer initially, but need design support. Many tools enable non-designers to create ads using templates, stock images, and DIY graphics.

## 8. Ideas

Continuous testing requires steady idea generation. Recruit product people, designers, and creative thinkers to contribute. Even winning ads should face testing against alternatives.`,
  },
  {
    slug: "agency-percentage-media-spend-red-flags",
    title:
      "Is Your Digital Agency Paid as Percentage of Media Spend? Watch for These 5 Red Flags",
    date: "2018-12-19",
    author: "Mark Harnett",
    excerpt:
      "Do you pay your digital agency based on a percentage of the media budget they spend? If so, their incentives may be misaligned with yours.",
    content: `Do you pay your digital agency based on a percentage of the media budget they spend? If so, their incentives may be misaligned with yours.

## Red Flag #1: Blending Branded and Non-Branded Search Results

Agencies failing to separate these metrics lack transparency. Branded terms generate cost-effective conversions because consumers already know the company name. Non-branded terms face higher competition and lower conversion rates. When blended together, the average cost is low and misleading, masking poor non-branded performance.

## Red Flag #2: Overpaying for Branded Search Terms

Branded search ads often appear unnecessary. Without the paid ad, 95 times out of 100, the consumer would scroll down to find the organic result. Only about 5% of clicks represent incremental value. You would need to adjust your bids down to 5% of the typical CPA.

## Red Flag #3: Overpaying for Retargeting Customers

Retargeting ads attract users who would have converted anyway. You should only pay about 10% of the CPA compared to acquiring genuinely new customers.

## Red Flag #4: Poor Budget Allocation Across Campaigns

Agencies should continuously monitor performance and shift budgets from underperformers to high-performers. Many campaigns receive similar budgets despite vastly different results.

## Red Flag #5: Optimizing Toward Wrong Metrics

B2B companies often optimize for lead volume rather than sales-qualified leads. If that is the excuse you're hearing, you've got the wrong people.

## Bonus: Unmeasured Brand Awareness Spending

Brand awareness campaigns can cost tens, possibly hundreds, of thousands of dollars without measurement infrastructure. We advocate project- or retainer-based fees rather than charging a percentage of media spend.`,
  },
  {
    slug: "retargeting-ads-dont-overpay",
    title: "Retargeting Ads: Don't Overpay for Customers",
    date: "2018-03-20",
    author: "Mark Harnett",
    excerpt:
      "Retargeting is frequently cited for amazing ROI. However, advertisers may be overpaying for customers who would have converted anyway.",
    content: `Retargeting is frequently cited for amazing click-through rates, higher conversion rates, and better ROI by major marketing publications. However, there's a critical oversight: advertisers may be overpaying for customers coming from retargeting ads.

**You should only pay about 10% of the CPA for retargeted ads than what you'd be paying for a truly new customer.**

## What Is Retargeting?

Retargeting displays reminder ads to users who previously visited a website or added items to their shopping cart. A customer browses bikes, abandons their cart, then sees targeted ads across email, news sites, and social media.

## The Attribution Problem

Hypothetical scenario:
- 100 people visited a product page
- 90 saw retargeting ads
- 10 made purchases
- 8 would have bought anyway

You can't give the retargeting campaign all the credit for those 10 customers. Only 2 conversions resulted from the ads' influence. CPAs should reflect actual incremental impact.

## Solution: Holdout Testing

The gold standard involves splitting audiences — serving ads to one group while withholding them from a control group. This reveals true lift from retargeting efforts. Data shows lift ranges from 4% to 15% across various experiments, justifying the 10% CPA recommendation.`,
  },
  {
    slug: "speed-up-facebook-optimization-dynamic-creative",
    title: "Speed Up Facebook Ad Optimization With Dynamic Creative",
    date: "2018-01-25",
    author: "Mark Harnett",
    excerpt:
      "Facebook's Dynamic Creative feature is a welcome change for testing ad variations. One client found a headline with 300% higher conversion rate.",
    content: `It has been notoriously difficult to test ad creative on Facebook. That's because Facebook uses algorithms to pick winners and losers. Often, the losers do not get an even amount of traffic to give it a fair shot.

Advertisers found a workaround — uploading a large number of ads in bulk. Each ad consists of a different combination of headlines, images, and text. All ads are tracked in a spreadsheet to manually analyze which performed well. This solution is time-consuming and does not allow for rapid measurement.

## Dynamic Creative

Facebook's Dynamic Creative feature accepts up to 10 images/videos and five of each text asset (body text, title, description, call to action). Facebook automatically mixes up the components and creates a series of ads, serving them to one audience. Dynamic creative can be applied to conversion, traffic, and app install campaigns.

## Speed and Better Results

Rather than launching your spreadsheet to analyze creative performance on a nitty-gritty level, it's much easier to test ads at a faster pace. With Dynamic Creative, you get quick results, and you can discover the needle in the haystack of creative options.

Using Dynamic Creative, our client **Tinkergarten tested various elements and found a headline with a 300% higher conversion rate**. This amounted to **significant savings of thousands of dollars per week**. They were able to home in on a message that truly works for their audience.`,
  },
  {
    slug: "meta-incrementality-two-mcps",
    title:
      "Your Meta Conversion Number Is Inflated. Here's How to See By How Much.",
    date: "2026-08-01",
    author: "Mark Harnett",
    excerpt:
      "Meta's default attribution credits conversions that would have happened anyway. Meta's API exposes an incrementality number almost nobody reports, and now AI assistants can pull it automatically.",
    content: `**Short answer:** Yes. Meta's default 7-day-click, 1-day-view attribution credits conversions the ads didn't cause. Meta's API also exposes an incrementality breakdown, its modeled estimate of the conversions the ads did cause. Reported divided by incremental is your inflation factor.

In one B2B software account I manage, Meta credited a retargeting campaign with more than 100 leads. Its incrementality number for the same campaign was 20. So the reported number was more than 5 times the causal one. That campaign targets people already in the CRM, about the warmest audience there is, so it's probably close to the worst case.

## Why are Meta's reported conversions inflated?

Because the default window gives Meta credit for a purchase if the buyer clicked an ad in the last 7 days, or merely *saw* one in the last day. That's the 7-day-click + 1-day-view window behind the conversion number in any Meta ads report.

Think about who's inside that number:

- People who searched for your brand, clicked whatever was in front of them, and were going to buy regardless.
- Retargeted shoppers who were already mid-checkout when the ad "reached" them.
- Anyone who scrolled past an impression yesterday and converted today for unrelated reasons.

None of those conversions were *caused* by the ad. All of them are in the reported number. That isn't fraud. Attribution is credit assignment, and credit isn't causation.

## What is Meta's incrementality attribution?

It's Meta's modeled estimate of conversions that would **not** have happened without the ad. Meta's own API exposes it as an \`incrementality\` attribution breakdown. It comes out of the same measurement science behind their Conversion Lift program, and it's sitting in the same insights endpoint as the default number.

Almost nobody reports it. The incentives are obvious: the default number is bigger, and bigger numbers make everyone at the table feel better. Agencies get to report more conversions and Meta gets more budget. Meanwhile the gap between "attributed" and "caused" quietly compounds in your planning.

## How do you measure the inflation factor?

Divide reported conversions by incremental conversions for the same rows and dates. I published an open-source MCP server, [mcp-meta-ads-incrementality](https://github.com/mharnett/mcp-meta-ads-incrementality), that does it for you. When an AI assistant pulls Meta performance through it, the incrementality window leads. Ask for the standard windows in the same call and it computes the gap on every row:

- **inflation_factor:** reported conversions ÷ incremental conversions
- **overstatement_pct:** the share of the reported number the ads didn't cause

So instead of "the campaign drove 100 conversions," the report reads: "the campaign was credited with 100 conversions, of which roughly 40 were incremental. The reported number is 2.5× the causal one." Same API and same data. A very different budget conversation.

Two honest caveats. Meta's incrementality window is a modeled estimate, not a per-campaign randomized holdout. When the dollars are big enough, a proper Conversion Lift study is still the gold standard. And brand campaigns will always look worse under incrementality than non-brand, which is exactly the point: capturing existing demand is cheap and mostly non-incremental.

## Why run Meta's official MCP and the incrementality MCP?

Because they do different jobs. Meta recently released an official MCP server, the connector that lets AI assistants like Claude or ChatGPT work directly inside your ad account. It's good, and if you manage Meta ads with AI you should connect it. I still run my own next to it. They split along the line of *operate* vs. *evaluate*.

**Meta's official MCP** is the better operator. First-party OAuth (no access tokens to babysit), product catalog management, pixel and CAPI signal diagnostics, campaign creation with everything landing paused by default, plus governance controls for what AI agents may touch. It's the right tool for building and running the account.

**The incrementality MCP** is the evaluator. The official server reports the standard attributed number, the inflated one. Mine exists so that when the AI answers "what's working?", the causal number leads and the inflation is quantified next to it.

Run the account with Meta's tools. Judge the account with incrementality. The one thing you shouldn't do is let the platform that sells you the ads also define, unchallenged, the number that decides how much you spend on them.

## How do you check your own account?

Pull one month both ways and look at the inflation factor. The server is MIT-licensed and on npm (\`npm install -g mcp-meta-ads-incrementality\`). If your reports have only ever shown the default number, you'll know something about your account that most advertisers never check. Then you can decide which number deserves to drive next quarter's budget.

## FAQ

### How much does Meta overstate conversions?

It depends on the campaign. In one B2B software account I manage, Meta credited a retargeting campaign with more than 100 leads, and its incrementality number was 20. That's more than 5 times. Retargeting people already in the CRM is probably close to the worst case.

### What is the difference between attributed and incremental conversions?

Attributed conversions are the ones Meta's default 7-day-click, 1-day-view window gives the ads credit for. Incremental conversions are Meta's modeled estimate of the ones that would not have happened without the ad. Credit isn't causation, so the attributed number is the bigger one.

### Is Meta's incrementality number as good as a lift test?

No. It's a modeled estimate, not a randomized holdout for each campaign. When the dollars are big enough, a proper Conversion Lift study is still the gold standard. The modeled number comes from the same measurement science, and you can pull it next to the default one.`,
  },
  {
    slug: "object-oriented-task-management",
    title: "How to Write Tasks AI Agents Can't Get Wrong",
    date: "2026-09-29",
    author: "Mark Harnett",
    excerpt:
      "Before an agent touches a task, write a Definition of Done and a read-only check, and leave no open questions. I learned the idea in a 90s programming class.",
    content: `**Short answer:** Before an agent touches a task, write a Definition of Done (the outputs, specific and checkable) and a read-only Verification check, and leave no open questions (the inputs). Then "done" stops being the agent's opinion and becomes a query result.

Before I did this, a classifier I built to guess what my tasks meant got about 40% of 117 wrong. At one point my system logged a step as done 34 times. Nothing had changed once.

## Why do AI agents misread tasks?

Because they can't ask what you meant. A person can walk over and ask. An agent just guesses, and an agent guessing inside a live ad account makes for a very interesting Monday.

I kept having to correct them. I'd write "clean up the AI compliance keywords" and come back to find the agent had done something. Something reasonable, even. Just not what I wanted. Every imprecise task went off the rails.

So naturally I blamed the agent and built that classifier. It read "build a write layer for the ads API" as a request to go edit an ad account. Which, to be fair, is kind of what the words said.

That's when it clicked. The agent wasn't the problem. My tasks were.

[McKinsey's latest AI trust survey](https://www.mckinsey.com/capabilities/tech-and-ai/our-insights/tech-forward/state-of-ai-trust-in-2026-shifting-to-the-agentic-era) says the risk with agents is no longer AI saying the wrong thing, but doing it. Only about 30% of companies are any good at governing that. I'm pretty sure I was in the other 70%.

## What goes in a task an agent can't get wrong?

The outputs and the inputs, written down before the agent starts. Back in the 90s we all learned object oriented programming. The big idea: before you build anything, define what goes in and what comes out. I didn't think about it for 25 years. Then I started handing real work to AI agents.

So I went back to the 90s. Every task now has this before an agent touches it:

- **Definition of Done:** the outputs, specific and checkable
- **Verification:** a read-only check, and what it returns when the task is done
- **Open Questions:** the inputs I haven't given it yet. This has to be empty before the agent starts

## What does a finished task look like?

Here's a real one, for a keyword change:

- **Done:** keywords [list] ENABLED in ad group "AI Compliance", URL /ai-compliance
- **Check:** query those keywords
- **Pass:** all present, ENABLED, right URL

Not exciting. That's the point. The agent can run the check, and so can I.

## What doesn't this fix?

It doesn't fix everything. I still have a pile of well defined tasks waiting on me to approve something. But now it's painfully obvious which blockers are me.

If you're handing work to agents, write the Definition of Done first.

## FAQ

### What is a Definition of Done for an AI agent task?

It's the outputs the task has to produce, written specifically enough to check. In my keyword example, that's a list of keywords enabled in one named ad group with the right URL. Without it, done is whatever the agent thinks it is. Write it before the agent starts.

### How do I check that an AI agent actually finished a task?

Put a read-only check in the task before the agent starts, and say what it returns when the task is done. For a keyword change, query those keywords. It passes when every one is enabled on the right URL. The agent can run it, and so can I.

### How do I stop an AI agent from guessing when a task is unclear?

List the inputs you haven't given it yet as open questions, and don't start the agent until that list is empty. An agent can't ask what you meant. It just guesses. Every imprecise task I handed one went off the rails.`,
  },
];

// LinkedIn posts merged at build time (auto-generated by sync script)
// After running `npx tsx scripts/sync-linkedin-posts.ts`, the file
// src/lib/linkedin-posts.ts is created. Import it here when it exists.

let linkedinBlogPosts: BlogPost[] = [];
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require("./linkedin-posts");
  linkedinBlogPosts = (mod.linkedinPosts || []).map((p: any) => ({
    slug: p.slug,
    title: p.title,
    date: p.date,
    author: p.author,
    excerpt: p.excerpt,
    content: p.content,
  }));
} catch {
  // No LinkedIn posts synced yet — that's fine
}

export const allBlogPosts: BlogPost[] = [...blogPosts, ...linkedinBlogPosts].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
);

export function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
