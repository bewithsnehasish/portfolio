import Link from "next/link";

// Intro block at the top of every subpage.
export function PageHeader({
  eyebrow,
  title,
  parent,
  children,
}: {
  eyebrow: string;
  parent?: { href: string; label: string };
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-dashed border-line px-5 py-10 sm:px-7 sm:py-14 print:px-0 print:pt-0 print:pb-2">
      <p className="font-mono text-[12px] uppercase tracking-wider text-muted print:hidden">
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
    </section>
  );
}
