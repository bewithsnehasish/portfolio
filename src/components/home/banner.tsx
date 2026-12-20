import Image from "next/image";
import { AnimatedBanner } from "@/components/home/animated-banner";

// Wide banner behind the hero. The static halftone is the no-JS fallback;
// AnimatedBanner paints the drifting dot field on top.
export function Banner() {
  return (
    <div className="relative aspect-[1600/420] w-full overflow-hidden border-b border-dashed border-line bg-surface">
      <Image
        src="/hero/banner-light.png"
        alt=""
        aria-hidden
        fill
        priority
        sizes="(max-width: 860px) 100vw, 860px"
        className="object-cover dark:hidden"
      />
      <Image
        src="/hero/banner-dark.png"
        alt=""
        aria-hidden
        fill
        priority
        sizes="(max-width: 860px) 100vw, 860px"
        className="hidden object-cover dark:block"
      />
      <AnimatedBanner />
    </div>
  );
}
