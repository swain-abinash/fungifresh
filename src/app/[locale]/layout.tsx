import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const titles: Record<string, string> = {
    en: "ShroomBari Pvt. Ltd. | Buy Fresh Odisha Palachatu, Button & Oyster Mushrooms",
    hi: "श्रूमबाड़ी प्रा. लि. | ताज़ा ओडिशा पालाछतु, बटन और ऑयस्टर मशरूम",
    or: "ଶ୍ରୁମବାଡ଼ି ପ୍ରା. ଲି. | ତାଜା ଓଡ଼ିଶା ପାଳ ଛତୁ, ବଟନ୍ ଓ ଓଏଷ୍ଟର ଛତୁ",
  };
  const descriptions: Record<string, string> = {
    en: "Buy pesticide-free Odisha Palachatu, White & Cremini Button, Pearl & King Oyster, Shiitake, Milky, Lion's Mane & Sun-Dried Mushrooms direct from ShroomBari Pvt. Ltd., Dhaua, Odisha.",
    hi: "श्रूमबाड़ी प्रा. लि. से सीधे फार्म-ताज़ा ओडिशा पालाछतु, बटन, ऑयस्टर, शिटाके, मिल्की और सूखे मशरूम ऑर्डर करें।",
    or: "ଶ୍ରୁମବାଡ଼ି ପ୍ରା. ଲି. ରୁ ସିଧାସଳଖ ତାଜା ଓଡ଼ିଶା ପାଳ ଛତୁ, ବଟନ୍, ଢିଙ୍ଗିରି, ଶିଟାକେ ଏବଂ ଶୁଖିଲା ଛତୁ ଅର୍ଡର କରନ୍ତୁ।",
  };
  const keywordsByLocale: Record<string, string[]> = {
    en: [
      "ShroomBari",
      "Odisha Palachatu mushroom",
      "Paddy straw mushroom buy online",
      "Fresh white button mushroom Bhubaneswar",
      "Oyster mushroom supplier Odisha",
      "Dried mushrooms India",
    ],
    hi: [
      "श्रूमबाड़ी",
      "ताज़ा मशरूम ऑनलाइन",
      "ओडिशा पालाछतु मशरूम",
      "बटन मशरूम की कीमत",
      "ऑयस्टर मशरूम फार्म",
      "सूखा मशरूम पाउडर",
    ],
    or: [
      "ଶ୍ରୁମବାଡ଼ି",
      "ଓଡ଼ିଶା ପାଳ ଛତୁ",
      "ତାଜା ଛତୁ ଦର",
      "ଢିଙ୍ଗିରି ଛତୁ",
      "ବଟନ୍ ଛତୁ ଓଡ଼ିଶା",
      "ଶୁଖିଲା ପାଳ ଛତୁ",
    ],
  };

  return {
    title: titles[locale] ?? titles.en,
    description: descriptions[locale] ?? descriptions.en,
    keywords: keywordsByLocale[locale] ?? keywordsByLocale.en,
    alternates: {
      languages: {
        en: "/",
        hi: "/hi",
        or: "/or",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
