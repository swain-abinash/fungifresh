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
    default: "ShroomBari Pvt. Ltd. | Fresh Odisha Palachatu, Button, Oyster & Gourmet Mushrooms",
    template: "%s | ShroomBari Pvt. Ltd.",
  },
  description:
    "Order farm-fresh Odisha Palachatu (Paddy Straw), White & Cremini Button, Pearl & King Oyster, Shiitake, Milky, Lion's Mane & Sun-Dried Mushrooms direct from ShroomBari Pvt. Ltd., Kalajhari Rd, Dhaua.",
  keywords: [
    "ShroomBari",
    "ShroomBari Pvt Ltd",
    "fresh mushrooms Odisha",
    "Odisha Palachatu mushroom",
    "paddy straw mushroom Bhubaneswar",
    "white button mushroom wholesale Odisha",
    "pearl oyster mushroom farm India",
    "cremini button mushroom",
    "forest shiitake mushroom India",
    "lions mane mushroom India",
    "milky white mushroom Calocybe indica",
    "sun dried mushroom powder",
    "mushroom farm Dhaua Kalajhari",
    "organic mushroom supplier HORECA",
    "ପାଳ ଛତୁ",
    "ତାଜା ଛତୁ ଓଡ଼ିଶା",
    "ताज़ा मशरूम",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "ShroomBari Pvt. Ltd.",
    title: "ShroomBari Pvt. Ltd. | Freshness for a Healthier Tomorrow",
    description:
      "Morning-harvested Odisha Palachatu, Button, Oyster, Shiitake & Lion's Mane mushrooms delivered straight from our farms to your kitchen.",
    images: [
      {
        url: "/images/hero-farm.jpg",
        width: 1200,
        height: 630,
        alt: "ShroomBari farm-to-table fresh mushrooms",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ShroomBari Pvt. Ltd. | Freshness for a Healthier Tomorrow",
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
