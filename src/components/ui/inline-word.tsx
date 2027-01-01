import { TechLogo } from "@/components/ui/tech-logo";

// A word in the prose with its tech mark in front, like a favicon.
export function InlineWord({ tech, children }: { tech: string; children: React.ReactNode }) {
  return (
    <span className="group whitespace-nowrap text-ink">
      <TechLogo
        name={tech}
        className="mr-1.5 inline-block size-[18px] align-[-3px] transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110"
      />
      {children}
    </span>
  );
}
