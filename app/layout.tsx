import { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/app/api/uploadthing/core";
import { Toaster } from "@/components/ui/toaster";
import JsonLd from "@/components/seo/JsonLd";
import "./globals.css";

// All three families are variable fonts, so omitting `weight` loads a single
// variable file per family (3 files total) instead of one file per weight (16),
// which cuts the number of preloaded font requests competing with first paint.
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://rizmec.com",
  ),
  title: {
    default: "RIZMEC — Custom Software & Web Applications",
    template: "%s | RIZMEC",
  },
  description:
    "RIZMEC builds custom web applications, ERP and education platforms, REST APIs, and workflow automation for clients in Bangladesh, Australia, and Ireland.",
  keywords: [
    "RIZMEC",
    "custom web application development",
    "ERP and LMS development",
    "REST API development",
    "Next.js and React",
    "TypeScript and Node.js",
    "RAG and workflow automation",
    "n8n and Make workflows",
    "Linux VPS and Docker deployment",
    "software engineering Bangladesh",
  ],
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
    title: "RIZMEC — Custom Software & Web Applications",
    description:
      "RIZMEC builds custom web applications, ERP and education platforms, REST APIs, and workflow automation for clients in Bangladesh, Australia, and Ireland.",
    url: "https://rizmec.com",
    images: [
      {
        url: "/assets/images/rizmec-icon.png",
        width: 512,
        height: 512,
        alt: "RIZMEC — Custom Software & Web Applications",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RIZMEC — Custom Software & Web Applications",
    description:
      "Custom web applications, business platforms, REST APIs, and workflow automation built around real team workflows.",
    images: ["/assets/images/rizmec-icon.png"],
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
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} font-sans bg-background text-foreground min-h-screen selection:bg-white selection:text-black antialiased`}
      >
        <NextSSRPlugin routerConfig={extractRouterConfig(ourFileRouter)} />
        <ClerkProvider>
          {children}
          <Toaster />
        </ClerkProvider>
      </body>
    </html>
  );
}
