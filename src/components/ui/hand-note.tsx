// Handwritten margin notes with a drawn arrow, like annotations on a page.
// Text sits above the arrow; the arrow is aligned to the content edge and
// mirrored per side so it always points at the thing it annotates.
// Purely decorative, so it is hidden from screen readers and from taps.

export function HandNote({
  text,
  side = "right",
  className = "",
}: {
  text: string;
  side?: "left" | "right";
  className?: string;
}) {
  const onLeft = side === "left";

  return (
    <span
      aria-hidden
      className={`hand-note pointer-events-none inline-flex w-36 select-none flex-col items-center justify-end gap-0.5 text-center font-note text-[22px] leading-[1.1] font-normal tracking-normal text-muted ${className}`}
    >
      <span className={`whitespace-pre-line ${onLeft ? "rotate-[-4deg]" : "rotate-[4deg]"}`}>
        {text}
      </span>
      <svg
        viewBox="0 0 72 52"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`h-[3.25rem] w-[4.5rem] shrink-0 ${
          onLeft ? "self-end" : "scale-x-[-1] self-start"
        }`}
      >
        <path pathLength={1} d="M12 4C8 22 24 41 59 38" />
        <path pathLength={1} d="M50 30C53 34 57 37 61 38C57 40 53 42 49 46" />
      </svg>
    </span>
  );
}
