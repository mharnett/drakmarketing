"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { sendEvent, type AuditEvent } from "@/lib/audit-feedback";

// A link that sends one allow-listed GA4 event, with no params, on click.
// Internal paths use next/link; anything else is a plain <a>.
export function TrackedLink({
  event,
  href,
  ...rest
}: { event: Exclude<AuditEvent, "audit_feedback">; href: string } & Omit<
  ComponentProps<"a">,
  "href"
>) {
  const onClick = () => {
    sendEvent(event, {});
  };
  return href.startsWith("/") ? (
    <Link href={href} onClick={onClick} {...rest} />
  ) : (
    <a href={href} onClick={onClick} {...rest} />
  );
}
