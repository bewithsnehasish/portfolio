"use client";

import Link from "next/link";
import { useRef } from "react";

// The site's links on a phone, where they don't fit beside the name. The browser's
// own popover handles Escape, taps outside and telling screen readers it is open.
export function MobileMenu({ links }: { links: { href: string; label: string }[] }) {
  const menu = useRef<HTMLDivElement>(null);

  return (
    <div className="md:hidden">
      <button
        type="button"
        popoverTarget="site-menu"
        className="px-2 py-2.5 uppercase tracking-wider text-muted transition-colors hover:text-ink"
      >
        menu
      </button>
      <div
        ref={menu}
        id="site-menu"
        popover="auto"
        className="inset-x-0 top-14 bottom-auto w-full border-b border-line bg-paper px-5 py-3 text-ink shadow-lg open:animate-[fade-up_0.2s_ease-out] md:hidden"
      >
        <ul>
          {links.map((l) => (
            <li key={l.href} className="border-b border-dashed border-line last:border-0">
              <Link
                href={l.href}
                onClick={() => menu.current?.hidePopover()}
                className="block py-3 font-display text-[26px] leading-none tracking-tight normal-case"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
