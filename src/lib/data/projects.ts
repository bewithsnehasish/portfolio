// Project entries, featured first in the order shown on the home page.
// Covers live in public/projects; without one the card draws a typographic cover.

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  stack: string[];
  year: string;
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
      "The student chat platform for LPU, built with a small student team in collaboration with EDU Revolution and used by 40,000+ students. I'm credited as a developer on the product's credits page alongside Mayank Kumar Gupta.",
    stack: ["Next.js", "Real-time"],
    year: "2025",
    live: "https://lpulive.lpu.in/",
    cover: "/projects/lpu-live.webp",
    coverAlt: "LPU Live sign-in screen in a browser window",
    featured: true,
  },
  {
    slug: "gradglobe",
    title: "GradGlobe",
    tagline: "Study-abroad matching, with an AI agent",
    description:
      "A study-abroad platform that matches students to universities, courses and scholarships from 500+ partner universities. A plain-English AI agent turns a student's situation into eligible programmes.",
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
      "A platform for startups and enterprises built on Next.js. I focused on performance and on a markdown-to-text preview that lets recruiters format job descriptions live, with local persistence for saved jobs.",
    stack: ["Next.js", "React", "shadcn/ui", "Tailwind CSS"],
    year: "2024",
    live: "https://paddlelift.com/",
    cover: "/projects/paddlelift.webp",
    coverAlt: "PaddleLift website homepage",
    featured: true,
  },
  {
    slug: "hamara-basket-bazaar",
    title: "Hamara Basket Bazaar",
    tagline: "Quick-commerce grocery app, shipped on Android",
    description:
      "A grocery delivery app live on Google Play (4.2★): OTP login, a categorised catalogue, real-time delivery tracking, cart and checkout, and cash on delivery. Built through GetSetDeployed with a Capacitor mobile shell.",
    stack: ["TypeScript", "Capacitor", "Android"],
    year: "2026",
    live: "https://play.google.com/store/apps/details?id=com.getsetdeployed.com",
    repo: "https://github.com/bewithsnehasish/hamara-basket-bazaar.getsetdeployed",
    cover: "/projects/hamara-basket-bazaar-2.webp",
    coverAlt: "Hamara Basket Bazaar - food delivery app",
    featured: true,
  },
  {
    slug: "manavta-nursery",
    title: "Manavta Nursery",
    tagline: "Plant marketplace",
    description:
      "A marketplace for a plant nursery with React and RESTful APIs. Product browsing, local cart state and an admin-friendly catalogue, with caching and localStorage to keep reloads instant.",
    stack: ["React", "REST APIs", "Tailwind CSS", "shadcn/ui"],
    year: "2024",
    live: "https://manavtanursery.org/",
    cover: "/projects/manavta-nursery.webp",
    coverAlt: "Manavta Nursery marketplace homepage",
    featured: true,
  },

  // Archive
  {
    slug: "emerging-india",
    title: "Emerging India",
    tagline: "Website for an NGO",
    description:
      "A site for a non-profit, built with EJS and Supabase. I added lazy loading across the site, a carousel that transitions without delays, and an automatic certificate generator for members.",
    stack: ["HTML5", "EJS", "Tailwind CSS", "Supabase"],
    year: "2024",
    live: "https://emergingindia.org/",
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
