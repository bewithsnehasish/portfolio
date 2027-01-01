// Project entries, featured first in the order shown on the home page.
// Covers live in public/projects; without one the card draws a typographic cover.
// Descriptions are shown whole, so keep them under 150 characters.

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  stack: string[];
  year: string;
  page?: string; // its own page on this site
  live?: string;
  repo?: string;
  cover?: string;
  coverAlt?: string;
  featured: boolean;
};

export const projects: Project[] = [
  {
    slug: "lpu-live",
    title: "LPU Live",
    tagline: "Real-time campus chat for Lovely Professional University",
    description:
      "The campus chat app, rebuilt with Mayank Kumar Gupta. I made the whole frontend, and 40,000+ students and staff used it within a month.",
    stack: ["Next.js", "Real-time"],
    year: "2025",
    page: "/projects/lpu-live",
    live: "https://lpulive.lpu.in/",
    cover: "/projects/lpu-live-card.webp",
    coverAlt: "LPU Live, real-time campus chat",
    featured: true,
  },
  {
    slug: "gradglobe",
    title: "GradGlobe",
    tagline: "Study-abroad matching, with an AI agent",
    description:
      "Matches students to universities, courses and scholarships. An AI agent turns a plain-English situation into programmes they are eligible for.",
    stack: ["Next.js", "TypeScript", "AI"],
    year: "2025",
    live: "https://gradglobe.org/",
    repo: "https://github.com/bewithsnehasish/GradGlobe",
    cover: "/projects/gradglobe.webp",
    coverAlt: "GradGlobe homepage",
    featured: true,
  },
  {
    slug: "paddlelift",
    title: "PaddleLift",
    tagline: "Solutions for startups",
    description:
      "A site and job board for startups. I worked on speed and built the live preview recruiters use to format their job descriptions.",
    stack: ["Next.js", "React", "shadcn/ui", "Tailwind CSS"],
    year: "2024",
    live: "https://paddlelift.com/",
    cover: "/projects/paddlelift-card.webp",
    coverAlt: "PaddleLift, with a job description turning from markdown into a formatted post",
    featured: true,
  },
  {
    slug: "hamara-basket-bazaar",
    title: "Hamara Basket Bazaar",
    tagline: "Android grocery app, built with GetSetDeployed",
    description:
      "Groceries on Google Play, with OTP login, live delivery tracking and cash on delivery. Rated 4.2★, with 1K+ downloads.",
    stack: ["React", "TypeScript", "Capacitor", "Android"],
    year: "2026",
    live: "https://play.google.com/store/apps/details?id=com.getsetdeployed.com",
    cover: "/projects/hamara-basket-bazaar-card.webp",
    coverAlt: "Hamara Basket Bazaar, a grocery delivery app on two phones",
    featured: true,
  },

  // Archive
  {
    slug: "manavta-nursery",
    title: "Manavta Nursery",
    tagline: "Plant marketplace, no longer online",
    description:
      "An online shop for a plant nursery, with browsing, a cart and an admin-friendly catalogue. Caching kept reloads instant.",
    stack: ["React", "REST APIs", "Tailwind CSS", "shadcn/ui"],
    year: "2024",
    cover: "/projects/manavta-nursery.webp",
    coverAlt: "Manavta Nursery marketplace homepage",
    featured: false,
  },
  {
    slug: "emerging-india",
    title: "Emerging India",
    tagline: "Website for an NGO",
    description:
      "A site for a non-profit. I added lazy loading, a smooth carousel and automatic certificates for its members.",
    stack: ["HTML5", "EJS", "Tailwind CSS", "Supabase"],
    year: "2024",
    repo: "https://github.com/bewithsnehasish/EMERGING_INDIA_WEBSITE",
    cover: "/projects/emerging-india.webp",
    coverAlt: "Emerging India NGO website homepage",
    featured: false,
  },
  {
    slug: "chatbot-ticketing",
    title: "ChatBot Ticketing",
    tagline: "Support tickets through a chat interface",
    description:
      "A ticketing system where users raise and track issues by talking to a chatbot instead of filling forms.",
    stack: ["TypeScript", "React", "Vite"],
    year: "2025",
    repo: "https://github.com/bewithsnehasish/ChatBot-Ticketing",
    featured: false,
  },
  {
    slug: "url-shortner",
    title: "URL Shortener",
    tagline: "Short links, done simply",
    description: "A small service that turns long URLs into short, shareable ones.",
    stack: ["TypeScript"],
    year: "2025",
    repo: "https://github.com/bewithsnehasish/url-shortner",
    featured: false,
  },
  {
    slug: "dotfiles-windows",
    title: "dotfiles-windows",
    tagline: "A fast, tiled Windows dev machine",
    description:
      "One script that sets up komorebi, whkd, masir, Neovim, PowerShell and Herdr. Safe to re-run, and documented like a real product.",
    stack: ["PowerShell", "komorebi", "Neovim"],
    year: "2026",
    repo: "https://github.com/bewithsnehasish/dotfiles-windows",
    featured: false,
  },
  {
    slug: "dotfiles-i3",
    title: "dotfiles-i3",
    tagline: "My Arch + i3 setup",
    description: "The i3 and i3rust configuration I use on Arch Linux, kept in one place.",
    stack: ["i3", "Shell", "Arch Linux"],
    year: "2025",
    repo: "https://github.com/bewithsnehasish/dotfiles-i3",
    featured: false,
  },
  {
    slug: "nvim-config",
    title: "nvim-config",
    tagline: "Neovim, configured with Lazy",
    description: "My Neovim configuration and the plugins I use daily, managed with lazy.nvim.",
    stack: ["Lua", "Neovim"],
    year: "2025",
    repo: "https://github.com/bewithsnehasish/nvim-config",
    featured: false,
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
export const archiveProjects = projects.filter((p) => !p.featured);
