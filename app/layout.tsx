import { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Instrument_Sans,
  JetBrains_Mono,
  Noto_Sans_Bengali,
} from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/app/api/uploadthing/core";
import { Toaster } from "@/components/ui/toaster";
import JsonLd from "@/components/seo/JsonLd";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://rizmec.com"),
  title: {
    default: "RIZMEC — Business software built around how you work",
    template: "%s | RIZMEC",
  },
  description:
    "RIZMEC designs and builds business platforms, ERPs and workflow automation for schools, service businesses and growing teams.",
  keywords: ["RIZMEC", "business software", "ERP systems", "workflow automation", "education technology", "custom software platforms"],
  authors: [{ name: "RIZMEC Engineering" }],
  creator: "RIZMEC",
  publisher: "RIZMEC",
  alternates: {
    canonical: "https://rizmec.com",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      {
        url: "/assets/images/rizmec-icon.png",
        type: "image/png",
        sizes: "512x512",
      },
    ],
    apple: "/assets/images/rizmec-icon.png",
    shortcut: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "RIZMEC",
    title: "RIZMEC — Business software built around how you work",
    description: "Business platforms, ERPs and workflow automation for schools, service businesses and growing teams.",
    url: "https://rizmec.com",
    images: [
      {
        url: "/assets/images/rizmec-social.png",
        width: 1200,
        height: 630,
        alt: "RIZMEC — business software built around how you work",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RIZMEC — Business software built around how you work",
    description: "Business platforms, ERPs and workflow automation for schools, service businesses and growing teams.",
    images: ["/assets/images/rizmec-social.png"],
    creator: "@rizmec",
    site: "@rizmec",
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || "",
  },
  category: "technology",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#09090b" />
        <JsonLd />
      </head>
      <body className={`${bricolage.variable} ${instrument.variable} ${notoBengali.variable} ${jetbrainsMono.variable} font-sans min-h-screen antialiased`}>
        <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
        <ClerkProvider>
          {children}
          <Toaster />
        </ClerkProvider>
      </body>
    </html>
  );
}
