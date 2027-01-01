import type { Metadata, Viewport } from "next";
import { Caveat, Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/data/profile";
import { openGraphBase, twitterBase } from "@/lib/seo/metadata";
import { jsonLdScript, websiteJsonLd } from "@/lib/seo/structured-data";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ThemeScript } from "@/components/layout/theme-script";
import { SoundEffects } from "@/components/layout/sound-effects";
import { Cursor } from "@/components/layout/cursor";
import { SmoothScroll } from "@/components/layout/smooth-scroll";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "600"],
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s - ${site.name}`,
  },
  description: site.description,
  keywords: site.keywords,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  applicationName: site.name,
  category: "technology",
  verification: {
    google: "4Gia0JMF3J2GKUwyf8DQx5Q407gefOYk4jSVDN84Iqo",
  },
  openGraph: {
    ...openGraphBase,
    url: "/",
    title: site.title,
    description: site.description,
  },
  twitter: { ...twitterBase, title: site.title, description: site.description },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} ${caveat.variable} dark h-full antialiased`}
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SmoothScroll />
        <SoundEffects />
        <SiteHeader />
        <div className="dotted-margins flex flex-1 flex-col">
          <div className="mx-auto flex w-full max-w-[860px] flex-1 flex-col border-x border-dashed border-line bg-paper print:max-w-none print:border-0">
            <main id="top" className="flex-1">
              {children}
            </main>
          </div>
        </div>
        <SiteFooter />
        <Cursor />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd) }}
        />
      </body>
    </html>
  );
}
