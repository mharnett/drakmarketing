export interface FunProjectImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface FunProject {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  /** Optional path to a live app for this project (under /public) */
  appUrl?: string;
  /** Optional GitHub repo URL */
  repoUrl?: string;
  /** Hero image shown at the top of the post */
  heroImage?: FunProjectImage;
  /** Full markdown-like content (parsed by the [slug] page).
   * Use ![alt](src) syntax inline to render additional images. */
  content: string;
}

export const funProjects: FunProject[] = [
  {
    slug: "spark-grill",
    title: "Bletchley Park Would Have Been Proud",
    date: "2026-04-04",
    excerpt:
      "My Spark Grill's app vanished when the company went bankrupt. 2 hours with Claude Code later, I had reverse-engineered the entire BLE protocol and built an open-source replacement that runs from any phone browser.",
    appUrl: "/fun-projects/spark-grill/app.html",
    heroImage: {
      src: "/images/fun-projects/spark-grill-hero.jpg",
      alt: "Spark Grill with control dial",
      caption: "The $1,500 smart charcoal grill whose app disappeared.",
    },
    content: `My Spark Grill's app vanished from the Play Store when the company went bankrupt. $1,500 smart grill. Still works. Bluetooth still broadcasting. App? Gone forever.

So I asked Claude Code to reverse-engineer it.

## 10 minutes

Found the grill broadcasting over BLE, dumped its entire protocol. Every characteristic labeled by the firmware engineers — "Kettle Temperature," "Stoke Fan Speed," "Setpoint." The values were IEEE-754 32-bit floats streaming over GATT notifications.

## 30 minutes

Live dashboard streaming real-time temperatures from the grill to my browser over WebSocket. Python backend with bleak for BLE, FastAPI for the server, vanilla JavaScript for the UI.

## 60 minutes

Cracked the serial protocol. Sniffed the physical dial, caught the grill's proprietary framing — DA...DB delimiters, one's complement checksums, SLIP-style byte escaping. Classic codebreaking: known plaintext, frequency analysis, hypothesis testing against the checksum algorithm.

![The Bombe at Bletchley Park — the machine that cracked Enigma](/images/fun-projects/bombe-rebuild.jpg)
*The rebuilt Bombe at Bletchley Park. Same methodology, 80 years apart. (Photo: Wikimedia Commons)*

## 2 hours

Full replacement app. Runs from any phone browser via Web Bluetooth. No app store. No server. No company required.

![The replacement app running on my phone, connected to the grill over Bluetooth](/images/fun-projects/spark-grill-app.png)
*The replacement app, connected directly to the grill over Bluetooth.*

## The punchline

Every "smart" device you own is one bankruptcy away from becoming a brick. But the protocol it speaks is right there in the air, waiting to be read.

The Enigma machine took years. This took a Friday afternoon.

**Try it yourself:** if you own a Spark Grill, open the app above on your Android phone in Chrome, tap "Connect via Bluetooth," and select your grill from the list.`,
  },
  {
    slug: "skeggs-trail-options",
    title: "A Trail Survey Where Turnout Doesn't Win",
    date: "2026-12-04",
    excerpt:
      "Midpen is deciding whether a trail at Skeggs goes bike-only. A normal survey just counts who shows up. I built one where every group has to be able to live with the answer.",
    heroImage: {
      src: "/images/fun-projects/skeggs-map.jpg",
      alt: "3D trail map of El Corte de Madera Creek with the ballot's start panel",
      caption: "The map you see before the ballot. Orange trails are the ones in play.",
    },
    content: `Midpen (the Midpeninsula Regional Open Space District) is planning trail changes at El Corte de Madera Creek. Most people call it Skeggs.

One option on the table is a bike-only trail.

Full disclosure: I ride bikes there. So I'm not neutral, and I'm not pretending to be.

## The problem with a normal survey

Whoever turns out wins.

Bike riders are organized and online. Hikers and equestrians would see a lopsided result and (fairly) ignore it. So would Midpen staff.

A survey one side wins on turnout is pretty useless to the people who actually have to decide.

## What I built

A map of the trail options, then a short ballot. For each option: could live with it, couldn't, or don't know.

![A bike rider answers Could live with it on a hiking-only trail, and the ballot moves to the next option](/videos/fun-projects/skeggs-could-live-with-it.mp4)
*A bike rider rating a hiking-only option.*

Votes are counted per group: hikers, bike riders, equestrians. An option only counts as agreed if more than half of every group can live with it.

The math is borrowed from Polis, the tool vTaiwan used to find where opposing groups agree.

Nobody sees a group's numbers until that group has 20 ballots. Under that it's too few to say anything.

## Most of the work was copy

Every option needed one plain line on what it costs each group.

A bike-only trail closes to horses too, so equestrians get their own line instead of being lumped in with hikers. Hiking-only options had to keep a legal way back to the parking lot for bikes.

The ballot says how it's counted before you vote. The bike-rider stuff stays in the explorer, off the voting path.

## Where it stands

It's live at [skeggs-trail-options.vercel.app](https://skeggs-trail-options.vercel.app). I've sent it to Midpen's planning staff. No promises on their end.

If you hike or ride horses at Skeggs, I especially want your ballot.`,
  },
  {
    slug: "considered-ballot",
    title: "A Voter Guide That Starts With Your Values",
    date: "2026-12-04",
    excerpt:
      "Most voter guides tell you how to vote. This one asks six questions about what you value, then gives a recommendation for every contest on your ballot, with the best argument against it.",
    heroImage: {
      src: "/images/fun-projects/considered-ballot-questions.jpg",
      alt: "The first two value questions: housing, and taxes that come with a specific plan",
      caption: "Six questions. \"Not sure\" is a real answer.",
    },
    content: `The November 2026 California ballot had 14 statewide propositions, 8 statewide offices, county measures and local races.

Endorsement guides tell you what someone else thinks. I wanted my own answers, applied the same way to every contest.

## How it works

Six questions about what you value. The first is housing: build more homes even if neighborhoods change, or protect neighborhoods even if housing stays expensive.

Each choice is one plain line. No party labels.

"Not sure" is a real answer. It turns the contests it decides into close calls worth a second look.

Then it walks your whole ballot. For every contest you get a recommendation, the reason, and the best argument against it.

You can override any of them. It keeps your reason.

## The facts

Each contest has the neutral facts: what Yes does, the fiscal effect from the Legislative Analyst's Office, the case for and against, and who's paying for each side. Every fact has a source and a date.

At the end it prints a marked sample ballot laid out like the real one. (It can't be cast. It's a cheat sheet.)

There's also a prompt pack: your answers plus the facts, ready to paste into ChatGPT, Gemini or Claude if you want a second opinion that runs the same rules.

## Ground rules

Nothing you enter leaves your browser. And the same answers get the same recommendations, for everyone.

One person built it, so there's a feedback form for mistakes and anything that reads as slanted.

It started with California. Virginia is in there now too.

It's here: [The Considered Ballot](https://claude.ai/artifact/Fq2EjkmxT2crnfoA5aN6Fm). The election is over, but it's a decent template for the next one.`,
  },
  {
    slug: "movie-picks",
    title: "Two People, One TV",
    date: "2026-12-04",
    excerpt:
      "Picking something to watch took longer than it should. So I built a picker from our own Netflix and Prime history that only shows what we can stream, and lets us vote from our phones.",
    heroImage: {
      src: "/images/fun-projects/movie-picks-home.jpg",
      alt: "Movie picks home page with today's pick, the reason it was picked, and Play on Roku buttons",
      caption: "Today's pick, and why. (Second name blacked out.)",
    },
    content: `Picking something to watch took longer than it should.

Two people, different taste, four streaming services. The services recommend for one profile, not two.

So I built a picker from our own viewing history.

![Tapping Yes on a title the other person already liked turns it into a match](/videos/fun-projects/movie-picks-match.mp4)
*One yes, one new match.*

## The data

Netflix and Prime Video both let you download your history. Prime's export had 68 ratings, 13 of them films. That's the export, not a bug.

Finishing something counts as a small plus. Quitting halfway counts as a small minus. TV counts too.

From that it builds a taste profile for each of us and scores candidates against both.

## The filters

It only shows things on services we already pay for: Netflix, Prime Video, Apple TV and Paramount+.

Scores are IMDb and Rotten Tomatoes, pulled from OMDb. Their free tier is 1,000 lookups a day, so the first full run took two days.

## Voting

It runs on a Mac at home. Scan a QR code and your phone joins.

Each of us gives thumbs up or down, separately.

![Voting card: one title, how well it fits each of us, and Yes or No](/images/fun-projects/movie-picks-vote.jpg)
*One title at a time. Yes or No.*

A match is a title we both liked. Matches sort by whoever likes it less.

![Matches tab showing a title we both said yes to, with Play on Roku](/images/fun-projects/movie-picks-matches.jpg)
*Tonight's one match.*

## Roku

Then I wanted a "Play on Roku" button.

Roku has a local control API. Its search command opens a search screen with no results. So the button presses remote keys instead: Home twice, Left, Down six times, Select, type the title.

It works. I'm not proud of it.

The code is private for now. It's pretty specific to one couch.`,
  },
];

export function formatFunProjectDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Open Graph / Twitter images for a post: its hero image, or none. */
export function funProjectShareImages(
  project: FunProject,
): { url: string; alt: string }[] {
  return project.heroImage
    ? [{ url: project.heroImage.src, alt: project.heroImage.alt }]
    : [];
}

export interface MediaBlock {
  kind: "image" | "video";
  alt: string;
  src: string;
  caption?: string;
  /** Videos only: same path with .jpg, the first frame. */
  poster?: string;
}

/** A content block that is only `![alt](src)`, optionally followed by a `*caption*` line. */
export function parseMediaBlock(block: string): MediaBlock | null {
  const m = block.match(/^!\[([^\]]*)\]\(([^)]+)\)(?:\s*\n\*([^*]+)\*)?$/);
  if (!m) return null;
  const [, alt, src, caption] = m;
  const base = { alt, src, ...(caption ? { caption } : {}) };
  return /\.mp4$/i.test(src)
    ? { kind: "video", ...base, poster: src.replace(/\.mp4$/i, ".jpg") }
    : { kind: "image", ...base };
}
