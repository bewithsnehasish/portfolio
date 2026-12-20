# Personal portfolio

My portfolio and resume, built with Next.js (App Router), React and Tailwind CSS v4.

Live at [snehonweb.tech](https://snehonweb.tech) (domain configurable).

## Stack

- Next.js 16 (App Router, Turbopack, Cache Components)
- React 19 + TypeScript
- Tailwind CSS v4
- Instrument Serif, Geist and Geist Mono via `next/font`
- No UI library, no analytics, one client component (the theme toggle)

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build (type-checks)
npm run lint
```

## Structure

```
portfolio/
├─ src/
│  ├─ app/                  routes only - one folder per URL
│  │  ├─ page.tsx           /
│  │  ├─ projects/          /projects
│  │  ├─ resume/            /resume
│  │  ├─ uses/              /uses
│  │  ├─ layout.tsx         header, footer, fonts, site metadata
│  │  ├─ globals.css        design tokens + base styles
│  │  ├─ manifest.ts        web app manifest
│  │  ├─ robots.ts          robots.txt
│  │  ├─ sitemap.ts         sitemap.xml
│  │  └─ icon.png           favicons (Next.js file conventions)
│  ├─ components/
│  │  ├─ layout/            header, footer, theme toggle + theme script
│  │  ├─ home/              banner, animated dot field, avatar, stack tabs, GitHub activity
│  │  └─ ui/                reusable pieces: band, project card, page header, icons, clock, copy email
│  └─ lib/
│     ├─ data/              ALL content: profile.ts, projects.ts, github.json
│     ├─ seo/               metadata helper + JSON-LD builders
│     └─ github.ts          build-time GitHub stats
├─ public/
│  ├─ brand/                Open Graph image + app icons
│  ├─ hero/                 avatar + static banner fallbacks
│  └─ projects/             project screenshots
├─ scripts/
│  └─ refresh-github.mjs    regenerates github.json (run by the Action)
└─ .github/workflows/
   └─ github-activity.yml   daily GitHub activity refresh
```

Next.js only treats files inside `src/app` as routes, so the SEO files (`sitemap`, `robots`, `manifest`) stay at the app root. Everything else is grouped by purpose, and `src/lib/data` is the single place to edit content.

## SEO

- Per-page metadata with canonicals and Open Graph/Twitter cards (`src/lib/page-metadata.ts`)
- JSON-LD structured data for Person, WebSite and ProfilePage
- `sitemap.xml`, `robots.txt` and a web manifest generated from the same data
- Semantic sections, one `h1` per page, descriptive alt text
- Static rendering, `next/image` optimisation and almost no client JavaScript

## Content to update

Everything personal lives in `src/lib/data/profile.ts` and `src/lib/data/projects.ts`.
The site URL comes from `NEXT_PUBLIC_SITE_URL` (see `.env.example`).

## Deploy

Deploy on Vercel, then point the domain at it:

1. Set `NEXT_PUBLIC_SITE_URL` to the final domain in the Vercel project settings.
2. Add the domain in Vercel, then follow the DNS records Vercel shows (usually an `A` record for the apex and a `CNAME` for `www`).
3. Submit `https://<domain>/sitemap.xml` in Google Search Console once it is live.

