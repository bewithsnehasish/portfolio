"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as KeyPress } from "react";
import { flushSync } from "react-dom";
import { site } from "@/lib/data/profile";
import { tellSneh } from "@/lib/sneh";
import { play } from "@/lib/sound";
import { wipe } from "@/lib/wipe";

const PAGES = ["projects", "resume", "uses"];
const QUIT = ["q!", "qa!", "wq!", "x!", "quit!"];
const UNSAVED = "E37: No write since last change (add ! to override)";
const READONLY = "E45: 'readonly' option is set (add ! to override)";

const REPLIES: Record<string, string> = {
  q: UNSAVED,
  qa: UNSAVED,
  quit: UNSAVED,
  w: READONLY,
  wq: READONLY,
  x: READONLY,
  hi: `hey! write to me at ${site.email}`,
  help: `try :q  :q!  :hi  :${PAGES.join("  :")}`,
};

const HINT_KEY = "vim-task"; // set once the visitor is done with the invitation

// The page shrinks to a bright line and then to nothing, like an old TV.
const TV_OFF: Keyframe[] = [
  { transform: "scale(1, 1)", filter: "brightness(1)" },
  { transform: "scale(1, 0.005)", filter: "brightness(14)", offset: 0.55 },
  { transform: "scale(0, 0.005)", filter: "brightness(20)" },
];

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="mx-0.5 inline-block rounded border border-b-2 border-current/40 px-1.5 font-mono">
      {children}
    </kbd>
  );
}

// A small game: quit this website the way you quit Vim. A bubble invites people
// once they start scrolling, ":" opens the command line, and :q! wins.
export function VimLine() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [invited, setInvited] = useState(false);
  const [reply, setReply] = useState({ text: "", count: 0 });
  const [seconds, setSeconds] = useState(0);
  const screen = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const startedAt = useRef(0);

  const start = () => {
    startedAt.current = performance.now();
    setReply({ text: "", count: 0 });
    setInvited(false);
    setOpen(true);
  };
  const dismiss = () => {
    localStorage.setItem(HINT_KEY, "done");
    setInvited(false);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key !== ":" || event.ctrlKey || event.metaKey || event.altKey) return;
      if (target.closest("input, textarea, select, dialog, [contenteditable]")) return;
      event.preventDefault();
      start();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Invite people once they scroll past the top, then step back after a while.
  // Small screens have no margin to spare, so there the footer link is enough.
  useEffect(() => {
    const roomy = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
    if (!roomy || localStorage.getItem(HINT_KEY)) return;
    let timer = 0;
    const onScroll = () => {
      if (window.scrollY < 500) return;
      window.removeEventListener("scroll", onScroll);
      setInvited(true);
      timer = window.setTimeout(() => setInvited(false), 15_000);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  const quit = () => {
    const took = Math.max(1, Math.round((performance.now() - startedAt.current) / 1000));
    localStorage.setItem(HINT_KEY, "done");
    play("off");
    wipe(
      () => {
        flushSync(() => {
          setSeconds(took);
          setOpen(false);
        });
        screen.current?.showModal();
      },
      TV_OFF,
      { duration: 650, easing: "ease-in", pseudoElement: "::view-transition-old(root)" },
      "off",
    );
  };
  const comeBack = () => {
    play("on");
    tellSneh("back");
    wipe(() => screen.current?.close(), TV_OFF, {
      duration: 500,
      easing: "ease-in",
      direction: "reverse",
      pseudoElement: "::view-transition-new(root)",
    });
  };

  const run = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const typed = input.current?.value ?? "";
    const command = typed.trim().replace(/^:/, "").toLowerCase();
    event.currentTarget.reset();
    if (!command) return;
    if (QUIT.includes(command)) return quit();
    if (PAGES.includes(command)) {
      setOpen(false);
      router.push(`/${command}`);
      return;
    }
    const text = Object.hasOwn(REPLIES, command)
      ? REPLIES[command]
      : `E492: Not an editor command: ${command.slice(0, 40)}`;
    play("refused");
    setReply({ text, count: reply.count + 1 });
  };

  const onAnyKey = (event: KeyPress) => {
    const real = event.key.length === 1 || event.key === "Enter";
    if (!real || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) comeBack(); // Enter may still be held down from :q!
  };

  return (
    <>
      <button
        type="button"
        onClick={start}
        className="font-mono text-[12px] text-muted transition-colors hover:text-ink"
      >
        task: quit this site <Key>:</Key>
      </button>

      {invited ? (
        <div className="fixed bottom-16 left-5 z-40 origin-bottom-left animate-[pop_0.4s_ease-out,bob_1.1s_ease-in-out_0.9s_3]">
          <button
            type="button"
            onClick={start}
            className="relative block rounded-2xl bg-ink px-4 pt-2 pb-3 text-left text-paper shadow-lg"
          >
            <span className="block font-note text-[23px] leading-tight">
              task: quit this website
            </span>
            <span className="mt-1 block font-mono text-[12px]">
              press <Key>:</Key> or click here
            </span>
            <span aria-hidden className="absolute -bottom-1 left-6 size-3 rotate-45 bg-ink" />
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss the task"
            className="absolute -top-2.5 -right-2.5 grid size-7 place-items-center rounded-full border border-line-strong bg-surface font-mono text-[13px] leading-none text-muted transition-colors hover:text-ink"
          >
            ×
          </button>
        </div>
      ) : null}

      <p role="status" className="sr-only">
        {open ? reply.text : ""}
      </p>
      {open ? (
        <div className="fixed inset-x-0 bottom-0 z-50 animate-[fade-up_0.2s_ease-out] border-t border-line-strong bg-surface font-mono text-[16px] text-ink sm:text-[13px]">
          {reply.text ? (
            <p
              key={reply.count}
              aria-hidden
              className="animate-[shake_0.3s_ease-out] border-b border-line px-3 py-2 text-[13px] text-accent"
            >
              {reply.text}
            </p>
          ) : null}
          <form onSubmit={run} className="flex items-center">
            <span aria-hidden className="bg-accent px-3 py-2.5 text-[12px] text-paper">
              COMMAND
            </span>
            <span aria-hidden className="pl-3">
              :
            </span>
            <input
              ref={input}
              autoFocus
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="go"
              aria-label="Vim command"
              placeholder={reply.text.includes("add !") ? "q!" : "q"}
              onInput={() => play("press")}
              onBlur={() => setOpen(false)}
              onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
              className="min-w-0 flex-1 bg-transparent py-2 caret-accent outline-none! placeholder:text-muted/50"
            />
            <span aria-hidden className="hidden pr-4 text-[12px] text-muted sm:block">
              task: quit this website <Key>enter</Key> to run <Key>esc</Key> to give up
            </span>
          </form>
        </div>
      ) : null}

      {/* What is left once the site is "closed". Always dark, like a terminal. */}
      <dialog
        ref={screen}
        aria-label="Task complete"
        data-lenis-prevent
        onClick={comeBack}
        onKeyDown={onAnyKey}
        onCancel={(event) => {
          event.preventDefault();
          comeBack();
        }}
        className="dark h-dvh max-h-none w-full max-w-none cursor-pointer place-items-center bg-paper p-6 text-ink open:grid"
      >
        <div>
          <p className="font-mono text-[13px] leading-6 text-muted">
            [sneh@arch ~]$ nvim portfolio
            <br />
            [sneh@arch ~]${" "}
            <span className="inline-block h-4 w-2 animate-[blink_1s_steps(1)_infinite] bg-ink align-[-3px]" />
          </p>
          <p className="mt-8 font-display text-[clamp(3rem,12vw,5.5rem)] leading-[0.9] tracking-tight">
            Task <span className="text-accent">complete.</span>
          </p>
          <p className="mt-4 font-note text-[24px] leading-tight">
            you quit vim in {seconds} second{seconds === 1 ? "" : "s"}. most people never leave.
          </p>
          <button
            type="button"
            autoFocus
            className="mt-8 cursor-pointer font-mono text-[12px] text-muted outline-none!"
          >
            <span className="pointer-coarse:hidden">press any key to come back</span>
            <span className="hidden pointer-coarse:inline">tap anywhere to come back</span>
          </button>
        </div>
      </dialog>
    </>
  );
}
