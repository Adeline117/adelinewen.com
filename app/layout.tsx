import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import Lamp from "@/components/Lamp";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  axes: ["opsz"], // optical size: display cuts tighten, text sizes open up
});

// Chinese serif behind Fraunces: Noto Serif SC cut to the ~480 hanzi the site
// uses (scripts/subset-cjk.py, ~150 KB). Not preloaded — the English page never
// renders a hanzi in the serif, so it never downloads this file.
const cjk = localFont({
  src: "./fonts/noto-serif-sc-subset.woff2",
  variable: "--font-cjk",
  weight: "300 600",
  preload: false,
  display: "swap",
});

// Chinese section headings: Zhuque Fangsong cut to the title hanzi
// (scripts/subset-zh-headings.py, a few KB). Fangsong stands in for the italic
// the English headings use; Chinese has no true italic.
const zhHead = localFont({
  src: "./fonts/zhuque-fangsong-headings.woff2",
  variable: "--font-zh-head",
  weight: "400",
  preload: false,
  display: "swap",
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://adelinewen.com"),
  title: "Adeline Wen",
  description:
    "Adeline Wen: research assistant at the UW CAIs Lab working on airdrop Sybil detection, and independent developer of arenafi.org, a crypto trader ranking.",
  keywords: [
    "Adeline Wen",
    "blockchain research",
    "decentralized AI",
    "decentralized computing",
    "airdrop Sybil detection",
    "HasciDB",
    "Arena",
    "arenafi.org",
    "crypto trader rankings",
    "University of Washington",
  ],
  authors: [{ name: "Adeline Wen" }],
  creator: "Adeline Wen",
  alternates: { canonical: "/", languages: { en: "/", zh: "/zh", "x-default": "/" } },
  openGraph: {
    title: "Adeline Wen",
    description:
      "UW CAIs Lab · independent developer of arenafi.org · blockchain and decentralized-AI research.",
    url: "https://adelinewen.com",
    siteName: "adelinewen.com",
    locale: "en_US",
    alternateLocale: "zh_CN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@adewen7",
    title: "Adeline Wen",
    description: "UW CAIs Lab · independent developer of arenafi.org · blockchain & decentralized-AI research.",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#110f0d",
};

// The site is dark only (body.dark is rendered on the server). This script just sets
// <html lang> for /zh before paint, and clears the old theme keys from earlier visits.
const noFlash = `try{localStorage.removeItem('theme');localStorage.removeItem('theme-pick');sessionStorage.removeItem('theme-pick');if(location.pathname.indexOf('/zh')===0)document.documentElement.lang='zh';}catch(e){}`;

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Adeline Wen",
  url: "https://adelinewen.com",
  jobTitle: "Undergraduate Research Assistant, UW CAIs Lab",
  description:
    "Economics undergraduate at the University of Washington, research assistant at the UW CAIs Lab working on airdrop Sybil detection (HasciDB), and independent developer of Arena (arenafi.org).",
  image: "https://adelinewen.com/photos/nbc/05.jpg",
  affiliation: { "@type": "CollegeOrUniversity", name: "University of Washington", url: "https://www.washington.edu/" },
  memberOf: { "@type": "ResearchOrganization", name: "UW CAIs Lab (Collective, AI, and Interactive Systems)", url: "https://sites.uw.edu/weicaics/" },
  homeLocation: { "@type": "Place", name: "Seattle, WA" },
  knowsAbout: ["Sybil detection", "Airdrops", "Blockchain", "Decentralized AI", "Crypto markets", "Economics"],
  worksFor: { "@type": "Organization", name: "Arena", url: "https://arenafi.org" },
  sameAs: [
    "https://github.com/Adeline117",
    "https://www.linkedin.com/in/adeline1107",
    "https://x.com/adewen7",
    "https://scholar.google.com/citations?user=X6EbkcYAAAAJ",
    "https://orcid.org/0009-0004-9390-1381",
    "https://dblp.org/pid/451/6170",
    "https://www.semanticscholar.org/author/2589185655",
    "https://arenafi.org",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${cjk.variable} ${zhHead.variable} ${mono.variable}`}>
      <body className="dark" suppressHydrationWarning>
        <Lamp />
        <script dangerouslySetInnerHTML={{ __html: noFlash }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }}
        />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
