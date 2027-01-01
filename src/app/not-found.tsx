import Link from "next/link";
import { Ribbon } from "@/components/pixels/ribbon";
import { HandNote } from "@/components/ui/hand-note";

export default function NotFound() {
  return (
    <section className="relative">
      <Ribbon unravel />
      <div className="pointer-events-none relative px-5 pt-[236px] pb-16 *:pointer-events-auto sm:px-7 sm:pt-[300px] sm:pb-24">
        <span className="absolute top-[150px] left-full ml-4 hidden xl:inline-flex">
          <HandNote text={"simple in,\nmessy out"} side="right" />
        </span>
        <p className="font-mono text-[12px] tracking-wider text-muted uppercase">error / 404</p>
        <h1 className="mt-3 font-display text-[clamp(2.6rem,9vw,5rem)] leading-[0.95] tracking-tight">
          This page <span className="italic">unravelled.</span>
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-7 text-muted">
          The link is broken or the page moved. The rest of the site is still in one piece.
        </p>
        <Link href="/" className="button mt-7">
          back home
        </Link>
      </div>
    </section>
  );
}
