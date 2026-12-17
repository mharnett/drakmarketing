"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AUDIT_CHECKS,
  buildFeedbackEvent,
  scriptVersion,
  sendEvent,
} from "@/lib/audit-feedback";

// Buttons and checkboxes only: nothing typed by the visitor leaves the page.
export function FeedbackForm() {
  const searchParams = useSearchParams();
  const v = scriptVersion(searchParams.get("v"));
  const [useful, setUseful] = useState<boolean | null>(null);
  const [checks, setChecks] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <p className="mt-8 rounded-lg border border-border bg-muted/40 p-5 text-sm">
        Thanks. That helps me decide what to fix next.
      </p>
    );
  }

  const toggle = (id: string) =>
    setChecks((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const send = () => {
    if (useful === null) return;
    const e = buildFeedbackEvent({ useful, checks, v });
    sendEvent(e.name, e.params);
    setSent(true);
  };

  const choice = (on: boolean) =>
    `rounded-md border px-5 py-2.5 text-sm font-medium transition-colors ${
      on
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border hover:bg-muted"
    }`;

  return (
    <div className="mt-8">
      <div className="flex gap-3">
        <button
          type="button"
          aria-pressed={useful === true}
          onClick={() => setUseful(true)}
          className={choice(useful === true)}
        >
          Useful
        </button>
        <button
          type="button"
          aria-pressed={useful === false}
          onClick={() => setUseful(false)}
          className={choice(useful === false)}
        >
          Not useful
        </button>
      </div>

      <fieldset className="mt-8">
        <legend className="font-semibold">
          Which check read your account wrong?
        </legend>
        <p className="mt-1 text-sm text-muted-foreground">Optional.</p>
        <div className="mt-3 space-y-2">
          {AUDIT_CHECKS.map((c) => (
            <label key={c.id} className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={checks.includes(c.id)}
                onChange={() => toggle(c.id)}
              />
              <span>
                <span className="font-medium">{c.id}</span>{" "}
                <span className="text-muted-foreground">{c.title}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={send}
        disabled={useful === null}
        className="mt-8 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Send
      </button>
    </div>
  );
}
