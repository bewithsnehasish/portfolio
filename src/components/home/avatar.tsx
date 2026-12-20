import Image from "next/image";
import { site } from "@/lib/data/profile";

// Headshot used in the hero. Square crop so callers only set the size.
export function Avatar({ className = "" }: { className?: string }) {
  return (
    <div className={`relative shrink-0 overflow-hidden bg-surface ${className}`}>
      <Image
        src="/hero/avatar.webp"
        alt={`Portrait of ${site.name}`}
        width={640}
        height={640}
        priority
        sizes="120px"
        className="size-full object-cover"
      />
    </div>
  );
}
