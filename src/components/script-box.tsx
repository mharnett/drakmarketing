"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { sendEvent } from "@/lib/audit-feedback";

// A short, scrolling box with the whole Script and a copy icon in its top-right corner.
export function ScriptBox({ source }: { source: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      sendEvent("audit_script_copy", {});
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative mt-3">
      <button
        type="button"
        onClick={copy}
        aria-label="Copy the script"
        title={copied ? "Copied" : "Copy the script"}
        className="absolute right-2 top-2 z-10 rounded-md border border-border bg-background p-1.5 text-muted-foreground transition-colors hover:text-foreground"
      >
        {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
      </button>
      <pre className="max-h-48 overflow-auto rounded-lg border border-border bg-background px-4 py-3 pr-12 font-mono text-xs leading-relaxed text-foreground">
        {source}
      </pre>
    </div>
  );
}
