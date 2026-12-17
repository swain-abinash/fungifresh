import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  Fraunces,
  Noto_Sans_Devanagari,
  Noto_Sans_Oriya,
} from "next/font/google";
import "./globals.css";
import { CustomerPreferencesProvider } from "@/components/providers/CustomerPreferencesProvider";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-devanagari",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const odia = Noto_Sans_Oriya({
  subsets: ["oriya"],
  variable: "--font-odia",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ShroomBari Agro Pvt. Ltd. | Freshness for a Healthier Tomorrow",
    template: "%s | ShroomBari Agro Pvt. Ltd.",
  },
  description:
    "Farm-fresh organic mushrooms, dried gourmet mushrooms, and clean agro produce harvested daily by ShroomBari Agro Pvt. Ltd.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "ShroomBari Agro Pvt. Ltd.",
    title: "ShroomBari Agro Pvt. Ltd. | Freshness for a Healthier Tomorrow",
    description:
      "Morning-harvested Odisha Palachatu, Button, Oyster, Shiitake & Lion's Mane mushrooms delivered straight from our farms to your kitchen.",
    images: [
      {
        url: "/images/hero-farm.jpg",
        width: 1200,
        height: 630,
        alt: "ShroomBari Agro farm-to-table fresh mushrooms",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ShroomBari Agro Pvt. Ltd. | Freshness for a Healthier Tomorrow",
    description:
      "Morning-harvested organic mushrooms and agro produce from ShroomBari.",
    images: ["/images/hero-farm.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="forest"
      data-resolved-mode="light"
      className={`${jakarta.variable} ${fraunces.variable} ${devanagari.variable} ${odia.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[var(--ff-bg)] text-[var(--ff-text)] antialiased selection:bg-[var(--ff-primary)] selection:text-[var(--ff-primary-fg)]">
        <CustomerPreferencesProvider>{children}</CustomerPreferencesProvider>
      </body>
    </html>
  );
}
