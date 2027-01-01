"use client";

import { useState } from "react";
import { Check, Copy } from "@/components/ui/icons";
import { tellSneh } from "@/lib/sneh";
import { play } from "@/lib/sound";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      play("copied");
      tellSneh("copied");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <a href={`mailto:${email}`} className="truncate transition-colors hover:text-ink">
        {email}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Email copied" : "Copy email address"}
        className="relative shrink-0 text-muted transition-colors hover:text-ink"
      >
        {copied ? (
          <span
            aria-hidden
            className="absolute bottom-full left-1/2 mb-1.5 -ml-8 w-16 animate-[pop_0.3s_ease-out] rounded-full bg-ink pt-0.5 pb-1 text-center font-note text-[19px] leading-none text-paper"
          >
            copied!
          </span>
        ) : null}
        {copied ? <Check className="size-3.5 text-accent" /> : <Copy className="size-3.5" />}
      </button>
    </span>
  );
}
