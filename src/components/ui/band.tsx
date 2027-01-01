import { HandNote } from "@/components/ui/hand-note";

type HandNoteProps = {
  text: string;
  side?: "left" | "right";
};

// A full-width section inside the page column: a tinted strip with its title, then the
// content. Hand notes sit in the margin outside the column on wide screens.
export function Band({
  id,
  title,
  note,
  handNote,
  children,
}: {
  id?: string;
  title: string;
  note?: string;
  handNote?: HandNoteProps;
  children: React.ReactNode;
}) {
  const side = handNote?.side ?? "right";
  return (
    <section id={id} className="relative scroll-mt-16 border-b border-dashed border-line">
      {handNote ? (
        <span
          className={`pointer-events-none absolute top-3 hidden select-none xl:inline-flex ${
            side === "left" ? "right-full mr-5" : "left-full ml-5"
          }`}
        >
          <HandNote text={handNote.text} side={side} />
        </span>
      ) : null}
      <div className="flex items-center gap-4 border-b border-dashed border-line bg-surface px-5 sm:px-7 print:break-after-avoid print:border-0 print:bg-transparent print:px-0 print:pt-2">
        <h2 className="pt-3.5 pb-4 after:bottom-2.5! font-display text-[30px] leading-none tracking-tight print:p-0 print:text-[18px] print:tracking-normal">
          {title}
        </h2>
        {/* The dots thin out to the left. Their lower edge is the bench mini Sneh sits on. */}
        <span
          aria-hidden
          data-bench
          className={`halftone flex-1 self-stretch print:hidden ${note ? "[--end:transparent]" : "-mr-5 sm:-mr-7"}`}
        />
        {note ? (
          <span className="font-mono text-[12px] tracking-wider text-muted uppercase print:hidden">{note}</span>
        ) : null}
      </div>
      <div className="rise px-5 pt-6 pb-9 sm:px-7 sm:pt-7 sm:pb-11 print:mt-1.5 print:p-0 print:pb-2">{children}</div>
    </section>
  );
}
