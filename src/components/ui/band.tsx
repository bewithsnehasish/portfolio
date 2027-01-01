import { HandNote } from "@/components/ui/hand-note";

type HandNoteProps = {
  text: string;
  side?: "left" | "right";
};

// A full-width content band inside the page column, like a section of a zine.
// Hand notes sit in the margin outside the column on wide screens.
export function Band({
  id,
  title,
  note,
  surface = false,
  handNote,
  children,
}: {
  id?: string;
  title: string;
  note?: string;
  surface?: boolean;
  handNote?: HandNoteProps;
  children: React.ReactNode;
}) {
  const side = handNote?.side ?? "right";
  return (
    <section
      id={id}
      className={`relative scroll-mt-16 border-b border-dashed border-line ${surface ? "bg-surface" : ""}`}
    >
      {handNote ? (
        <span
          className={`pointer-events-none absolute top-9 hidden select-none xl:inline-flex ${
            side === "left" ? "right-full mr-5" : "left-full ml-5"
          }`}
        >
          <HandNote text={handNote.text} side={side} />
        </span>
      ) : null}
      <div className="rise px-5 py-8 sm:px-7 sm:py-10 print:px-0 print:py-2">
        <div className="flex items-baseline justify-between gap-4 print:break-after-avoid">
          <h2 className="font-display text-[30px] leading-none tracking-tight print:text-[18px] print:tracking-normal">
            {title}
          </h2>
          {/* Also the bench mini Sneh sits on. */}
          <span
            aria-hidden
            data-bench
            className="flex-1 border-b border-dashed border-line-strong print:hidden"
          />
          {note ? (
            <span className="font-mono text-[12px] uppercase tracking-wider text-muted print:hidden">
              {note}
            </span>
          ) : null}
        </div>
        <div className="mt-5 print:mt-1.5">{children}</div>
      </div>
    </section>
  );
}
