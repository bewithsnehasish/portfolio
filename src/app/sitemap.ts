import type { MetadataRoute } from "next";
import { site } from "@/lib/data/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "", priority: 1 },
    { path: "/projects", priority: 0.8 },
    { path: "/projects/lpu-live", priority: 0.8 },
    { path: "/resume", priority: 0.7 },
    { path: "/uses", priority: 0.5 },
  ];
  return routes.map((r) => ({
    url: `${site.url}${r.path}`,
    changeFrequency: "monthly" as const,
    priority: r.priority,
  }));
}
