# Personal portfolio

My portfolio and resume, built with Next.js (App Router), React and Tailwind CSS v4.

Live at [snehonweb.tech](https://snehonweb.tech) (domain configurable).

## Stack

- Next.js 16 (App Router, Turbopack, Cache Components)
- React 19 + TypeScript
- Tailwind CSS v4
- Instrument Serif, Geist and Geist Mono via `next/font`
- No UI library and no analytics; client components only where something moves or responds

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
│  │  ├─ layout/            header with its prompt, footer, section dots, theme and sound toggles
│  │  ├─ pixels/            the dotted wave, the footer journey, mini Sneh in the header, pixel icons
│  │  ├─ home/              talking avatar, mini Sneh, project showcase, stack tabs, GitHub activity
│  │  └─ ui/                reusable pieces: band, project card, page header, icons, clock, copy email
│  └─ lib/
│     ├─ data/              ALL content: profile.ts, projects.ts, github.json
│     ├─ pixels.ts, loop.ts drawing helpers and the loop behind every animation
│     ├─ journey.ts         the five places in the footer
│     └─ seo/               metadata helper + JSON-LD builders
├─ public/
│  ├─ brand/                Open Graph image + app icons
│  ├─ hero/                 avatar
│  ├─ logos/                company logos, and tech.svg with every tech mark
│  ├─ projects/             project screenshots
│  └─ snehasish-mandal-resume.pdf
├─ scripts/
│  └─ refresh-github.mjs    regenerates github.json (run by the Action)
└─ .github/workflows/
   └─ github-activity.yml   daily GitHub activity refresh
```

Next.js only treats files inside `src/app` as routes, so the SEO files (`sitemap`, `robots`, `manifest`) stay at the app root. Everything else is grouped by purpose, and `src/lib/data` is the single place to edit content.

## SEO

- Per-page metadata with canonicals and Open Graph/Twitter cards (`src/lib/seo/metadata.ts`)
- JSON-LD structured data for Person, WebSite and ProfilePage
- `sitemap.xml`, `robots.txt` and a web manifest generated from the same data
- Semantic sections, one `h1` per page, descriptive alt text
- Static rendering, `next/image` optimisation and almost no client JavaScript

## Content to update

Everything personal lives in `src/lib/data/profile.ts` and `src/lib/data/projects.ts`.
The site URL comes from `NEXT_PUBLIC_SITE_URL` (see `.env.example`).

The downloadable resume is a print of `/resume`. After changing those files, run `npm run dev`
and make it again from PowerShell:

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless --no-pdf-header-footer --print-to-pdf="$PWD\public\snehasish-mandal-resume.pdf" http://localhost:3000/resume
```

## Deploy

Hosted on AWS Amplify (Gen 3) from this repository.

1. Set `NEXT_PUBLIC_SITE_URL` in the Amplify console under Environment variables.
2. Connect the repo in Amplify for Git deploys, or deploy from the CLI with `aws amplifygen3 deploy`.
3. Add the domain under Domain management, then create the DNS records Amplify shows at your registrar.
4. Submit `https://snehonweb.tech/sitemap.xml` in Google Search Console once it is live.

GitHub activity data is refreshed by `.github/workflows/github-activity.yml`; the commit it makes also triggers a new Amplify build.

