import Link from "next/link";

// Intro block at the top of every subpage. The page's own icon stands on the dotted line
// that mini Sneh runs along in the header.
export function PageHeader({
  eyebrow,
  title,
  parent,
  icon,
  children,
}: {
  eyebrow: string;
  parent?: { href: string; label: string };
  title: string;
  icon: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="group relative flex items-end justify-between gap-6 px-5 pt-24 sm:px-7 sm:pt-28 print:border-b print:border-dashed print:border-line print:px-0 print:pt-0">
      <div className="min-w-0 pb-9 sm:pb-12 print:pb-2">
        <p className="font-mono text-[12px] tracking-wider text-muted uppercase print:hidden">
          <Link href="/" className="transition-colors hover:text-ink">
            home
          </Link>{" "}
          /{" "}
          {parent ? (
            <>
              <Link href={parent.href} className="transition-colors hover:text-ink">
                {parent.label}
              </Link>{" "}
              /{" "}
            </>
          ) : null}
          {eyebrow}
        </p>
        <h1 className="mt-3 font-display text-[clamp(2.6rem,7vw,4rem)] leading-[0.95] tracking-tight print:mt-0 print:text-[36px] print:tracking-normal">
          {title}
        </h1>
        {children ? (
          <p className="mt-4 max-w-xl text-[15px] leading-7 text-muted print:mt-0 print:text-[13px]">{children}</p>
        ) : null}
      </div>
      <span
        aria-hidden
        className="mb-0.5 shrink-0 origin-bottom transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:-rotate-3 max-[479px]:absolute max-[479px]:top-[84px] max-[479px]:right-5 print:hidden"
      >
        {icon}
      </span>
      <span aria-hidden className="rail rail-lit inset-x-0 bottom-0 print:hidden" />
    </section>
  );
}
