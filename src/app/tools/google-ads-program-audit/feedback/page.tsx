import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { FeedbackForm } from "./feedback-form";

export const metadata: Metadata = {
  title: "Program Audit Script feedback",
  description: "Tell me if the Google Ads Program Audit Script helped.",
  robots: { index: false, follow: false },
};

export default function ProgramAuditFeedbackPage() {
  return (
    <section className="mx-auto max-w-xl px-6 py-16 md:py-24">
      <Link
        href="/tools/google-ads-program-audit"
        className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Google Ads Program Audit
      </Link>
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        Did the Program Audit Script help?
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Two clicks tell me what to fix next. Please don&apos;t send account
        names, numbers or logs.
      </p>
      <Suspense fallback={null}>
        <FeedbackForm />
      </Suspense>
      <p className="mt-10 text-sm text-muted-foreground">
        Anything longer?{" "}
        <Link
          href="/contact"
          className="font-medium text-foreground underline underline-offset-2"
        >
          Get in touch
        </Link>
        .
      </p>
    </section>
  );
}
