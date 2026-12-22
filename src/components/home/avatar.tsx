"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/data/profile";
import { play } from "@/lib/sound";

const LINES = [
  "hey! i'm sneh.",
  "yep, that's my real face.",
  "poke me again, i dare you.",
  "ok, that tickles.",
  "there's an email button too, you know.",
];

// Headshot used in the hero. Square crop so callers only set the size.
// A bubble asks to be clicked, and it says something new every time.
export function Avatar({ className = "" }: { className?: string }) {
  const [pokes, setPokes] = useState(0);
  const [talking, setTalking] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!talking) return;
    const timer = setTimeout(() => setTalking(false), 2800);
    return () => clearTimeout(timer);
  }, [talking, pokes]);

  function poke() {
    setPokes(pokes + 1);
    setTalking(true);
    play("pop");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    button.current?.animate(
      { rotate: ["0deg", "-7deg", "6deg", "-4deg", "2deg", "0deg"] },
      { duration: 500, easing: "ease-out" },
    );
  }

  const line = pokes === 0 ? "click me" : LINES[(pokes - 1) % LINES.length];

  return (
    <div className="relative shrink-0">
      <button
        ref={button}
        type="button"
        onClick={poke}
        aria-label="Say hi to Sneh"
        className={`relative block overflow-hidden bg-surface transition-[rotate] duration-300 ease-out hover:-rotate-3 ${className}`}
      >
        <Image
          src="/hero/avatar.webp"
          alt={`Portrait of ${site.name}`}
          width={640}
          height={640}
          priority
          sizes="120px"
          className="size-full object-cover"
        />
      </button>
      <span role="status" className="sr-only">
        {talking ? line : ""}
      </span>
      {talking || pokes === 0 ? (
        <button
          key={pokes}
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={poke}
          className={`absolute bottom-full left-3 mb-3 origin-bottom-left rounded-2xl bg-ink px-3.5 py-1.5 font-note leading-tight whitespace-nowrap text-paper noscript:hidden ${
            talking
              ? "animate-[pop_0.3s_ease-out] text-[21px]"
              : "animate-[pop_0.4s_ease-out,bob_1.1s_ease-in-out_0.9s_3] text-[19px]"
          }`}
        >
          {line}
          <span className="absolute -bottom-1 left-5 size-3 rotate-45 bg-ink" />
        </button>
      ) : null}
    </div>
  );
}
