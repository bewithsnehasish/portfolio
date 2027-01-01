"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Prompt } from "@/components/layout/prompt";
import { Logo } from "@/components/pixels/logo";
import { PixelIcon, type IconName } from "@/components/pixels/pixel-icon";
import { Walker } from "@/components/pixels/walker";
import { SECTIONS, useSection } from "@/lib/sections";

const links: { href: string; name: IconName }[] = [
  { href: "/#experience", name: "experience" },
  { href: "/projects", name: "projects" },
  { href: "/uses", name: "uses" },
  { href: "/resume", name: "resume" },
  { href: "/#contact", name: "contact" },
];
const isLink = (name: string) => links.some((link) => link.name === name);

// Where the visitor is: the path for the prompt, and the link mini Sneh stands at. Not
// every section has a link, so he waits at the last one that was passed.
function useHere(pathname: string) {
  const section = useSection(pathname === "/");
  if (pathname === "/") {
    const passed = SECTIONS.slice(0, SECTIONS.indexOf(section) + 1).filter(isLink);
    return { path: section === "intro" ? "snehonweb.tech" : section, word: passed.at(-1) ?? "" };
  }
  const word = pathname.split("/")[1];
  return isLink(word) ? { path: pathname.slice(1), word } : { path: "404", word: "" };
}

// The way around the site. The prompt types where you are, or the link you point at,
// while mini Sneh runs there along the line. On phones the links sit behind one key near
// the thumb, in the browser's own popover: it handles Escape and taps outside.
export function SiteNav() {
  const pathname = usePathname();
  const here = useHere(pathname);
  const [pointed, setPointed] = useState("");
  const menu = useRef<HTMLDivElement>(null);
  const current = (name: string) =>
    here.path.split("/")[0] === name ? (pathname === "/" ? "location" : "page") : undefined;

  return (
    <>
      <Link href="/" aria-label="snehonweb.tech - home" className="group flex min-w-0 items-center gap-3.5">
        <Logo className="h-[34px] w-8 shrink-0 transition-transform duration-300 ease-out group-hover:-rotate-6" />
        <Prompt path={pointed || here.path} />
      </Link>

      <nav aria-label="Site" className="group/line relative mr-2 ml-auto hidden pt-[31px] md:block">
        <span aria-hidden className="rail inset-x-[-14px] top-[31px]" />
        <Walker word={pointed || here.word} />
        <ul className="flex gap-6 font-mono text-[13px] leading-none">
          {links.map(({ href, name }) => (
            <li key={name}>
              <Link
                href={href}
                data-word={name}
                aria-current={current(name)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(name)}
                onPointerLeave={() => setPointed("")}
                onFocus={(event) => event.currentTarget.matches(":focus-visible") && setPointed(name)}
                onBlur={() => setPointed("")}
                className="block pt-2.5 pb-2 text-muted transition-colors hover:text-accent aria-[current]:text-accent"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="md:hidden">
        <button type="button" popoverTarget="site-menu" className="key fixed bottom-5 left-5 z-40 px-4">
          menu
        </button>
        <div
          ref={menu}
          id="site-menu"
          popover="auto"
          className="top-auto right-auto bottom-[74px] left-5 m-0 rounded-2xl border border-line-strong bg-surface p-1.5 text-ink shadow-xl open:animate-[pop_0.25s_ease-out]"
        >
          <nav aria-label="Site menu">
            <ul className="font-mono text-[14px] leading-none">
              {links.map(({ href, name }) => (
                <li key={name}>
                  <Link
                    href={href}
                    aria-current={current(name)}
                    onClick={() => menu.current?.hidePopover()}
                    className="flex items-center gap-3 rounded-xl py-2.5 pr-5 pl-2.5 active:bg-accent-soft aria-[current]:text-accent"
                  >
                    <PixelIcon name={name} />
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}
