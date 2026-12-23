import type { Metadata } from "next";
import { Baloo_2, Caveat, Fraunces, Noto_Sans } from "next/font/google";
import "./globals.css";

const baloo2 = Baloo_2({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-baloo-2",
  display: "swap",
});
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-caveat",
  display: "swap",
});
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["700", "900"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});
const notoSans = Noto_Sans({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-noto-sans",
  display: "swap",
});
import { QueryProvider } from "@/providers/query-provider";
import { Analytics, AnalyticsNoScript } from "@/components/common/Analytics";
import { DeferredGigiChatWidget } from "@/providers/deferred-gigi-chat-widget";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://infano.care";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Infano Care | Modern Healthcare & Puberty Education Solutions",
    template: "%s | Infano Care",
  },
  description: "India's first dedicated platform empowering adolescent girls through puberty education, healthcare solutions, and supportive community networks.",
  keywords: [
    "Adolescent healthcare",
    "Puberty education India",
    "Menstrual hygiene",
    "Parenting teenage girls",
    "School health workshops",
    "Infano Care",
    "Gigi The Awkward Age Book"
  ],
  authors: [{ name: "Infano Care Team", url: "https://infano.care" }],
  creator: "Infano Care",
  publisher: "Infano Care",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://infano.care",
    siteName: "Infano Care",
    title: "Infano Care | Modern Healthcare & Puberty Education Solutions",
    description: "India's first dedicated platform empowering adolescent girls through puberty education, healthcare solutions, and supportive community networks.",
    images: [
      {
        url: "/og-images/landing-og.png",
        width: 1200,
        height: 630,
        alt: "Infano Care - Puberty Education & Adolescent Health Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Infano Care | Puberty Education & Adolescent Health Solutions",
    description: "Empowering girls and supporting parents through their adolescent journey.",
    images: ["/og-images/landing-og.png"],
    creator: "@Infanocare",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/icon.png",
  },
  verification: process.env.NODE_ENV === "production" ? {
    other: {
      "facebook-domain-verification": ["rvcuesxaaxj1ecb6sm92t6jzgd8i0p"],
    },
  } : undefined,
};


import { Toaster } from "react-hot-toast";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${baloo2.variable} ${caveat.variable} ${fraunces.variable} ${notoSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Analytics />
      </head>
      <body className="min-h-full flex flex-col bg-background" suppressHydrationWarning>
        <AnalyticsNoScript />
        <QueryProvider>
          <Toaster position="top-right" />
          {children}
          <DeferredGigiChatWidget />
        </QueryProvider>
      </body>
    </html>
  );
}
