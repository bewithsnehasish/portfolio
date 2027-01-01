import Image from "next/image";
import { ArrowUpRight } from "@/components/ui/icons";
import { Band } from "@/components/ui/band";
import { PixelIcon } from "@/components/pixels/pixel-icon";
import { PageHeader } from "@/components/ui/page-header";
import { TechLogo } from "@/components/ui/tech-logo";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "LPU Live",
  description:
    "How Snehasish Mandal and Mayank Kumar Gupta rebuilt LPU Live, the real-time campus chat app used by 40,000+ students and staff at Lovely Professional University.",
  path: "/projects/lpu-live",
});

const facts = [
  { label: "what", value: "Real-time chat for the whole university" },
  { label: "my part", value: "The complete frontend, and running it" },
  { label: "built with", value: "Mayank Kumar Gupta and EDU Revolution" },
  { label: "when", value: "August 2025 to March 2026" },
];

const layers = [
  { name: "Next.js", job: "the whole frontend", mine: "every screen" },
  { name: "Docker", job: "packs the app", mine: "same build everywhere" },
  { name: "Nginx", job: "stands at the door", mine: "takes every request" },
  { name: "Object storage", job: "keeps the files", mine: "self-hosted too" },
];

export default function LpuLivePage() {
  return (
    <>
      <PageHeader
        parent={{ href: "/projects", label: "projects" }}
        eyebrow="lpu live"
        title="LPU Live"
        icon={<PixelIcon name="chat" className="size-[72px] sm:size-24" />}
      >
        The campus chat app for Lovely Professional University, rebuilt by two students.
        Within a month of launch, 40,000+ students, teachers and staff were on it.
      </PageHeader>

      <Band title="inside" note="after you sign in" handNote={{ text: "my corner\nof campus" }}>
        <Image
          src="/projects/lpu-live-inside.webp"
          alt="LPU Live after signing in: university groups on the left and a welcome screen on the right"
          width={1720}
          height={955}
          sizes="(max-width: 860px) 100vw, 804px"
          loading="eager"
          className="rounded-md border border-line"
        />
        <p className="mt-3 text-[13px] leading-6 text-muted">
          University groups and personal chats, with one search across all of them.
        </p>
        <dl className="mt-6 grid gap-x-8 sm:grid-cols-2">
          {facts.map(({ label, value }) => (
            <div key={label} className="border-b border-dashed border-line py-3">
              <dt className="font-mono text-[12px] uppercase tracking-wider text-accent">{label}</dt>
              <dd className="mt-1 text-[14px] leading-6">{value}</dd>
            </div>
          ))}
        </dl>
        <a
          href="https://lpulive.lpu.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="button mt-6"
        >
          open lpu live <ArrowUpRight className="size-3.5" />
        </a>
      </Band>

      <Band title="why we built it">
        <div className="max-w-2xl space-y-3 text-[15px] leading-7 text-muted">
          <p>
            Every LPU student has wanted a better way to connect, work together and share
            updates as they happen. So my friend Mayank and I rebuilt the university&apos;s
            chat app: <span className="text-ink">by students, for students</span>.
          </p>
          <p>
            I made the whole frontend in Next.js. Then I deployed it and kept it running
            while the campus moved in.
          </p>
        </div>
      </Band>

      <Band title="the front door" note="sign-in screen" handNote={{ text: "flip the theme,\nit flips too" }}>
        <div className="overflow-hidden rounded-md border border-line">
          {(["light", "dark"] as const).map((theme) => (
            <Image
              key={theme}
              src={`/projects/lpu-live-${theme}.webp`}
              alt="LPU Live's sign-in screen"
              width={1720}
              height={1021}
              sizes="(max-width: 860px) 100vw, 804px"
              loading="lazy"
              className={theme === "dark" ? "hidden dark:block" : "dark:hidden"}
            />
          ))}
        </div>
      </Band>

      <Band title="under the hood" note="bare-metal linux" handNote={{ text: "no cloud here" }}>
        <p className="max-w-2xl text-[15px] leading-7 text-muted">
          I ran it on physical Linux servers, not a managed host, so every layer was ours to
          set up.
        </p>
        <ol className="mt-5 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
          {layers.map(({ name, job, mine }) => (
            <li
              key={name}
              className="group bg-paper p-4 transition-colors duration-300 hover:bg-surface"
            >
              <TechLogo name={name} className="mb-3 size-5" />
              <h3 className="font-display text-[22px] leading-none tracking-tight">{name}</h3>
              <p className="mt-2 text-[13px] leading-5 text-muted">{job}</p>
              <p className="mt-3 font-note text-[19px] leading-none text-accent">{mine}</p>
            </li>
          ))}
        </ol>
      </Band>
    </>
  );
}
