import type { Metadata } from "next";
import { site } from "@/lib/data/profile";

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
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} - ${site.name}`,
      description,
      url: path,
      type: "website",
    },
    twitter: {
      title: `${title} - ${site.name}`,
      description,
    },
  };
}
