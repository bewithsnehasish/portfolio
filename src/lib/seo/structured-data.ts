import { site } from "@/lib/data/profile";

// Shared JSON-LD builders. Keep every claim in here true and linkable.

export const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: site.aliases,
  url: site.url,
  jobTitle: site.role,
  email: `mailto:${site.email}`,
  description: site.description,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressRegion: "Telangana",
    addressCountry: "IN",
  },
  worksFor: {
    "@type": "Organization",
    name: site.company,
  },
  // Still studying there until 2027, so not "alumniOf" yet.
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "Lovely Professional University",
  },
  sameAs: [site.github, site.githubWork, site.linkedin, site.x],
  knowsAbout: [
    "TypeScript",
    "React",
    "Next.js",
    "C#",
    ".NET",
    "Node.js",
    "PostgreSQL",
    "Docker",
    "Linux",
  ],
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: site.url,
  description: site.description,
  inLanguage: "en",
  author: { "@type": "Person", name: site.name },
};

export function profilePageJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: site.url,
    name: site.title,
    mainEntity: personJsonLd,
  };
}

// Safe to inline: escape "<" so no string can close the script tag early.
export function jsonLdScript(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
