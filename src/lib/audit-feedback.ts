// GA4 events for /tools/google-ads-program-audit and its feedback page.
//
// Every event has a fixed name and fixed-value params: never free text,
// never anything the visitor typed, never account data. The site's gtag
// (src/app/layout.tsx, consent defaults in ga-consent.ts) does the sending;
// without it, sendEvent does nothing.

/** The audit's checks, numbered as in the skill and the Script, with plain titles. */
export const AUDIT_CHECKS: { id: string; title: string }[] = [
  { id: "2.1", title: "What the bidder is trained on" },
  { id: "2.2", title: "Whether sales outcomes reach the bidder" },
  { id: "2.3", title: "Whether sales-record imports are accepted" },
  { id: "2.4", title: "Auto-applied recommendations" },
  { id: "2.5", title: "Broad match with few negatives" },
  { id: "2.6", title: "Search Partners and Display expansion" },
  { id: "2.7", title: "Performance Max and AI Max" },
  { id: "2.8", title: "Location: presence or interest" },
  { id: "2.9", title: "Landing-page destinations" },
  { id: "2.10", title: "Budget" },
  { id: "3.1", title: "Offer" },
  { id: "3.2", title: "Message (ad copy)" },
  { id: "3.3", title: "Landing page" },
];

const CHECK_IDS = AUDIT_CHECKS.map((c) => c.id);

export const AUDIT_EVENTS = [
  "audit_feedback",
  "audit_script_link_click",
  "audit_contact_click",
  "audit_script_copy",
] as const;
export type AuditEvent = (typeof AUDIT_EVENTS)[number];

// A release number (1, 1.2, v1.2.3) or a date (2026-12-17). Anything else,
// including an account number someone pasted into the URL, is "unknown".
const VERSION = /^(v?\d{1,3}(\.\d{1,3}){0,2}|\d{4}-\d{2}-\d{2})$/;

export function scriptVersion(raw: string | null | undefined): string {
  return typeof raw === "string" && VERSION.test(raw) ? raw : "unknown";
}

export type FeedbackParams = {
  useful: "yes" | "no";
  wrong_checks: string;
  script_version: string;
};

export function buildFeedbackEvent(input: {
  useful: boolean;
  checks: readonly string[];
  v: string | null | undefined;
}): { name: "audit_feedback"; params: FeedbackParams } {
  const picked = new Set(input.checks);
  return {
    name: "audit_feedback",
    params: {
      useful: input.useful ? "yes" : "no",
      wrong_checks: CHECK_IDS.filter((id) => picked.has(id)).join(","),
      script_version: scriptVersion(input.v),
    },
  };
}

type GtagHost = { gtag?: (...args: unknown[]) => void } | undefined;

function defaultHost(): GtagHost {
  return typeof window === "undefined" ? undefined : (window as GtagHost);
}

/** Send one allow-listed event. Returns false, without throwing, when gtag isn't there. */
export function sendEvent(
  name: AuditEvent,
  params: FeedbackParams | Record<string, never>,
  host: GtagHost = defaultHost(),
): boolean {
  if (!(AUDIT_EVENTS as readonly string[]).includes(name)) return false;
  if (typeof host?.gtag !== "function") return false;
  try {
    host.gtag("event", name, params);
    return true;
  } catch {
    return false;
  }
}
