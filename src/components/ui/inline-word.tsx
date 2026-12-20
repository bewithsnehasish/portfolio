import { TechLogo, type TechName } from "@/components/ui/tech-logo";

// A word in the prose with its tech mark in front, like a favicon for a link.
export function InlineWord({
  href,
  tech,
  children,
}: {
  href?: string;
  tech: TechName;
  children: React.ReactNode;
}) {
  const body = (
    <span className="relative whitespace-nowrap">
      <span className="relative mr-1.5 inline-block size-5 align-[-3px] transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110">
        <TechLogo name={tech} className="size-full" />
      </span>
      {children}
    </span>
  );

  if (!href) return <span>{body}</span>;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group text-ink underline decoration-line-strong decoration-1 underline-offset-[3px] transition-colors hover:decoration-accent"
    >
      {body}
    </a>
  );
}
