"use client";

import { useId, useState } from "react";
import { track } from "@/lib/analytics";
import newsletter from "@/data/newsletter.json";

/** "Get each new room by email" box. Posts straight to the Kit form (double opt-in, unsubscribe in every
 *  email). Stays hidden until a form ID is set in src/data/newsletter.json. The emails themselves link to
 *  this site only, never straight to Amazon. */
export function EmailSignup({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const inputId = useId();
  if (!newsletter.formId) return null;
  const action = `https://app.kit.com/forms/${newsletter.formId}/subscriptions`;

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    try {
      // no-cors: Kit does not send CORS headers; the request still lands and Kit emails the confirm link
      await fetch(action, { method: "POST", body: new FormData(form), mode: "no-cors" });
      setState("done");
      track("generate_lead", { method: "email_signup", page_path: window.location.pathname });
      form.reset();
    } catch {
      setState("error");
    }
  };

  return (
    <section id={compact ? undefined : "newsletter"} className={compact ? "" : "max-w-6xl 2xl:max-w-[1400px] mx-auto px-4 pb-12 scroll-mt-24"} aria-label="New rooms by email">
      <div className="rounded-2xl bg-surface-2 border border-line p-6 sm:p-8 grid gap-5 md:grid-cols-[1fr_1.1fr] md:items-center">
        <div>
          <p className="font-display text-2xl sm:text-3xl text-ink leading-tight">Get the free room planner + each new room by email</p>
          <p className="mt-2 text-sm text-ink-2 leading-relaxed">
            Sign up and confirm your email to download the printable room planner (a measuring sheet and palette card to
            fill in before you shop). After that: one short email when a new room goes live, with every piece and its
            link. Unsubscribe anytime.
          </p>
        </div>
        {state === "done" ? (
          <p role="status" className="text-ink font-semibold">
            Almost done: check your inbox and tap the button in our email to confirm and download the planner.
          </p>
        ) : (
          <form action={action} method="post" onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
            <label htmlFor={inputId} className="sr-only">Email address</label>
            <input
              id={inputId}
              type="email"
              name="email_address"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="flex-1 min-w-0 rounded-full border border-line bg-surface px-5 py-3 text-ink placeholder:text-muted focus:outline-none focus:border-muted"
            />
            <button
              type="submit"
              disabled={state === "sending"}
              className="px-6 py-3 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:bg-accent-hover transition-colors disabled:opacity-60"
            >
              {state === "sending" ? "Signing up..." : "Send me the planner"}
            </button>
          </form>
        )}
        {state === "error" && <p className="text-sm text-ink-2 md:col-start-2">That did not go through. Please try again.</p>}
        <p className="text-xs text-muted md:col-start-2">
          By signing up you agree to our <a href="/privacy/" className="underline underline-offset-2">privacy policy</a>.
        </p>
      </div>
    </section>
  );
}
