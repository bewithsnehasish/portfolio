import type { Metadata } from "next";
import { site } from "@/lib/data/profile";

// A page's openGraph and twitter objects replace the layout's instead of merging,
// so both places build them from these shared parts.
const card = "/brand/og.png?v=2"; // raise v with every new picture: the networks remember the old one
export const openGraphBase = {
  type: "website",
  locale: "en_US",
  siteName: site.name,
  images: [
    {
      url: card,
      width: 1200,
      height: 630,
      alt: `${site.name}, ${site.role}`,
    },
  ],
} satisfies Metadata["openGraph"];

export const twitterBase = {
  card: "summary_large_image",
  site: `@${site.xHandle}`,
  creator: `@${site.xHandle}`,
  images: [card],
} satisfies Metadata["twitter"];

// Per-page metadata helper so canonicals and OG URLs stay correct on every route.
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = `${title} - ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...openGraphBase, title: fullTitle, description, url: path },
    twitter: { ...twitterBase, title: fullTitle, description },
  };
}
