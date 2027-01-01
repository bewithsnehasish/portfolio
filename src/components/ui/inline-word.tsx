import { TechLogo, type TechName } from "@/components/ui/tech-logo";

// A word in the prose with its tech mark in front, like a favicon.
export function InlineWord({ tech, children }: { tech: TechName; children: React.ReactNode }) {
  return (
    <span className="group whitespace-nowrap text-ink">
      <span className="relative mr-1.5 inline-block size-5 align-[-3px] transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110">
        <TechLogo name={tech} className="size-full" />
      </span>
      {children}
    </span>
  );
}
