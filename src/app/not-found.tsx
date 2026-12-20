import Link from "next/link";

export default function NotFound() {
  return (
    <section className="bg-dots">
      <div className="mx-auto flex w-full max-w-[960px] flex-col items-start px-6 py-24 sm:px-8 sm:py-32">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          error / 404
        </p>
        <h1 className="mt-4 font-display text-[clamp(3rem,9vw,6rem)] leading-[0.9] tracking-tight">
          This page wandered
          <br />
          <span className="italic">off the map.</span>
        </h1>
        <p className="mt-6 max-w-md text-[15px] leading-7 text-muted">
          The link is broken or the page moved. The rest of the site is still
          here, though.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 border border-ink bg-ink px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-paper transition-colors hover:border-accent hover:bg-accent"
        >
          back home
        </Link>
      </div>
    </section>
  );
}
